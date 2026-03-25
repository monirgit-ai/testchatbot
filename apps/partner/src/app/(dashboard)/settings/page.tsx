"use client"

import { useSession } from "next-auth/react"
import { Settings, User, Mail, Building2 } from "lucide-react"

export default function SettingsPage() {
  const { data: session } = useSession()

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="opacity-0 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Einstellungen</h1>
        <p className="text-muted-foreground mt-1">
          Verwalten Sie Ihr Partnerprofil
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-card border border-border rounded-xl p-6 opacity-0 animate-fade-in stagger-1">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-5 h-5 text-[#14b8a6]" />
          <h2 className="text-lg font-semibold text-foreground">Profil</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-6">
          <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-3xl">
              {session?.user?.name?.[0]?.toUpperCase() ||
                session?.user?.email?.[0]?.toUpperCase() ||
                "P"}
            </span>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground">
              {session?.user?.name || "Partner"}
            </h3>
            <p className="text-muted-foreground">{session?.user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Name</span>
            </div>
            <p className="text-foreground font-medium">
              {session?.user?.name || "Nicht angegeben"}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">E-Mail</span>
            </div>
            <p className="text-foreground font-medium">{session?.user?.email}</p>
          </div>

          <div className="p-4 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Rolle</span>
            </div>
            <p className="text-foreground font-medium">Partner</p>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-card border border-border rounded-xl p-6 opacity-0 animate-fade-in stagger-2">
        <p className="text-sm text-muted-foreground">
          Kontaktieren Sie den Administrator, um Änderungen an Ihrem Profil vorzunehmen.
        </p>
      </div>
    </div>
  )
}
