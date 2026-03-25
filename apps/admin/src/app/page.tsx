import { auth, signOut } from "@/auth"
import { Button } from "@repo/ui/button"
import { redirect } from "next/navigation"

export default async function Home() {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-24">
      <h1 className="text-4xl font-bold">Admin Dashboard</h1>
      <p className="text-muted-foreground">
        Willkommen, {session.user.name || session.user.email}!
      </p>
      <form
        action={async () => {
          "use server"
          await signOut({ redirectTo: "/login" })
        }}
      >
        <Button type="submit" variant="outline">
          Abmelden
        </Button>
      </form>
    </main>
  )
}
