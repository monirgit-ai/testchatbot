"use client"

import Link from "next/link"
import { Building2, Mail, Phone, FolderKanban, ArrowRight } from "lucide-react"

interface Customer {
  id: string
  name: string | null
  email: string
  companyName: string | null
  phone: string | null
  projectCount: number
  activeProjects: number
}

interface CustomerCardProps {
  customer: Customer
  index?: number
}

export function CustomerCard({ customer, index = 0 }: CustomerCardProps) {
  return (
    <Link
      href={`/customers/${customer.id}`}
      className={`
        block bg-card border border-border rounded-xl p-5
        opacity-0 animate-fade-in stagger-${Math.min(index + 1, 6)}
        card-hover group
      `}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-lg bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {customer.name?.[0]?.toUpperCase() || customer.email[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-[#14b8a6] transition-colors">
              {customer.name || "Unbekannt"}
            </h3>
            {customer.companyName && (
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {customer.companyName}
              </p>
            )}
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-[#14b8a6] group-hover:translate-x-1 transition-all" />
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Mail className="w-4 h-4" />
          <span className="truncate">{customer.email}</span>
        </div>
        {customer.phone && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Phone className="w-4 h-4" />
            <span>{customer.phone}</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <FolderKanban className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {customer.projectCount} {customer.projectCount === 1 ? "Projekt" : "Projekte"}
          </span>
        </div>
        {customer.activeProjects > 0 && (
          <span className="text-xs px-2 py-1 rounded-full status-active">
            {customer.activeProjects} aktiv
          </span>
        )}
      </div>
    </Link>
  )
}
