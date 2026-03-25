import { RegisterForm } from "@/components/auth/register-form"
import { AuthCard } from "@repo/ui/auth-card"

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <AuthCard
        title="Admin-Registrierung"
        description="Erstellen Sie ein Admin-Konto"
      >
        <RegisterForm />
      </AuthCard>
    </div>
  )
}
