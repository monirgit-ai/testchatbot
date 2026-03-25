import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { db } from "@repo/database"
import type { UserRole } from "@repo/database"
import { verifyPassword } from "./password"

declare module "next-auth" {
  interface User {
    role: UserRole
  }
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      role: UserRole
    }
  }
}

export function createAuthConfig(allowedRole: UserRole): NextAuthConfig {
  return {
    providers: [
      Credentials({
        name: "credentials",
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
          if (!credentials?.email || !credentials?.password) {
            return null
          }

          const user = await db.user.findUnique({
            where: { email: credentials.email as string },
          })

          if (!user) {
            return null
          }

          const isValid = await verifyPassword(
            credentials.password as string,
            user.passwordHash
          )

          if (!isValid) {
            return null
          }

          if (user.role !== allowedRole) {
            throw new Error(`ACCESS_DENIED:${allowedRole}`)
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        },
      }),
    ],
    pages: {
      signIn: "/login",
      error: "/login",
    },
    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          (token as { role?: UserRole }).role = user.role
        }
        return token
      },
      async session({ session, token }) {
        if (session.user) {
          session.user.id = token.sub!
          session.user.role = (token as { role?: UserRole }).role as UserRole
        }
        return session
      },
      authorized({ auth, request: { nextUrl } }) {
        const isLoggedIn = !!auth?.user
        const hasCorrectRole = auth?.user?.role === allowedRole
        const isOnLogin = nextUrl.pathname.startsWith("/login")
        const isOnRegister = nextUrl.pathname.startsWith("/register")
        const isAuthApi = nextUrl.pathname.startsWith("/api/auth")

        // Auth API immer erlauben
        if (isAuthApi) {
          return true
        }

        if (isOnLogin || isOnRegister) {
          // Eingeloggt mit korrekter Rolle → zur Startseite
          if (isLoggedIn && hasCorrectRole) {
            return Response.redirect(new URL("/", nextUrl))
          }
          // Eingeloggt aber falsche Rolle → auf Login bleiben (um sich mit anderem Account anzumelden)
          return true
        }

        // Geschützte Seiten: User muss eingeloggt sein UND die richtige Rolle haben
        return isLoggedIn && hasCorrectRole
      },
    },
    session: {
      strategy: "jwt",
    },
  }
}
