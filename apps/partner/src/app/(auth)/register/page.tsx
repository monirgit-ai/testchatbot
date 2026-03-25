import { RegisterForm } from "@/components/auth/register-form"
import { AuthCard } from "@repo/ui/auth-card"

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthCard
        title="Partner-Registrierung"
        description="Erstellen Sie Ihr Partner-Konto"
      >
        <RegisterForm />
      </AuthCard>
    </div>
  )
}
