import { LoginForm } from "@/components/auth/login-form"
import { AuthCard } from "@repo/ui/auth-card"

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthCard
        title="Partner-Login"
        description="Melden Sie sich bei Ihrem Partner-Dashboard an"
      >
        <LoginForm />
      </AuthCard>
    </div>
  )
}
