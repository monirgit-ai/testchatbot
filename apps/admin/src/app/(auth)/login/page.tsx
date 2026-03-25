import { LoginForm } from "@/components/auth/login-form"
import { AuthCard } from "@repo/ui/auth-card"

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthCard
        title="Admin-Login"
        description="Melden Sie sich beim Admin-Dashboard an"
      >
        <LoginForm />
      </AuthCard>
    </div>
  )
}
