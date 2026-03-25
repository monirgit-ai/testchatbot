import NextAuth from "next-auth"
import { createAuthConfig } from "@repo/auth"

export const { handlers, auth, signIn, signOut } = NextAuth(
  createAuthConfig("CUSTOMER")
)
