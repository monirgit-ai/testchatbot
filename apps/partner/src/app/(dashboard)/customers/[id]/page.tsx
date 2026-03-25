"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { ProjectCard } from "@/components/dashboard/project-card"
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FolderKanban,
} from "lucide-react"
import { Button } from "@repo/ui/button"

interface Project {
  id: string
  title: string
  description: string | null
  status: string
  progress: number
  dueDate: string | null
  createdAt: string
}

interface Customer {
  id: string
  name: string | null
  email: string
  companyName: string | null
  phone: string | null
  address: string | null
  assignedAt: string
  projects: Project[]
}

export default function CustomerDetailPage() {
  const params = useParams()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCustomer() {
      try {
        const res = await fetch(`/api/customers/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setCustomer(data)
        }
      } catch (error) {
        console.error("Error fetching customer:", error)
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchCustomer()
    }
  }, [params.id])

  const formattedAssignedDate = customer?.assignedAt
    ? new Date(customer.assignedAt).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-muted rounded skeleton" />
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 bg-muted rounded-xl skeleton" />
            <div className="flex-1">
              <div className="h-6 w-48 bg-muted rounded skeleton mb-2" />
              <div className="h-4 w-32 bg-muted rounded skeleton" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="space-y-6">
        <Link
          href="/customers"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Kundenliste
        </Link>
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <p className="text-muted-foreground">Kunde nicht gefunden</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/customers"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors opacity-0 animate-fade-in"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zur Kundenliste
      </Link>

      {/* Customer Header */}
      <div className="bg-card border border-border rounded-xl p-6 opacity-0 animate-fade-in stagger-1">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-2xl">
              {customer.name?.[0]?.toUpperCase() || customer.email[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">
              {customer.name || "Unbekannt"}
            </h1>
            {customer.companyName && (
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Building2 className="w-4 h-4" />
                {customer.companyName}
              </p>
            )}
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
              <Mail className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">E-Mail</p>
              <p className="text-sm text-foreground">{customer.email}</p>
            </div>
          </div>

          {customer.phone && (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <Phone className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Telefon</p>
                <p className="text-sm text-foreground">{customer.phone}</p>
              </div>
            </div>
          )}

          {customer.address && (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Adresse</p>
                <p className="text-sm text-foreground">{customer.address}</p>
              </div>
            </div>
          )}

          {formattedAssignedDate && (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Zugewiesen seit</p>
                <p className="text-sm text-foreground">{formattedAssignedDate}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Projects Section */}
      <div className="opacity-0 animate-fade-in stagger-2">
        <div className="flex items-center gap-2 mb-4">
          <FolderKanban className="w-5 h-5 text-[#14b8a6]" />
          <h2 className="text-lg font-semibold text-foreground">
            Projekte ({customer.projects.length})
          </h2>
        </div>

        {customer.projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customer.projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={{
                  ...project,
                  customer: {
                    id: customer.id,
                    name: customer.name,
                    companyName: customer.companyName,
                  },
                }}
                index={index}
                showCustomer={false}
              />
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-8 text-center">
            <div className="text-muted-foreground">
              <FolderKanban className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Keine Projekte</p>
              <p className="text-sm mt-1">
                Mit diesem Kunden wurden noch keine Projekte gestartet.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
