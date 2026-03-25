"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"

interface Project {
  id: string
  title: string
  description: string | null
  status: string
  progress: number
  dueDate: string | null
  createdAt: string
  updatedAt: string
  customer: {
    id: string
    name: string | null
    email: string
    companyName: string | null
    phone: string | null
  }
}

function getStatusClass(status: string) {
  switch (status) {
    case "active":
      return "status-active"
    case "pending":
      return "status-pending"
    case "completed":
      return "status-completed"
    default:
      return "status-pending"
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "active":
      return "Aktiv"
    case "pending":
      return "Ausstehend"
    case "completed":
      return "Abgeschlossen"
    default:
      return status
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "active":
      return Clock
    case "pending":
      return AlertCircle
    case "completed":
      return CheckCircle2
    default:
      return Clock
  }
}

function getProgressColor(status: string) {
  switch (status) {
    case "active":
      return "#3b82f6"
    case "pending":
      return "#f59e0b"
    case "completed":
      return "#22c55e"
    default:
      return "#3b82f6"
  }
}

export default function ProjectDetailPage() {
  const params = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProject() {
      try {
        const res = await fetch(`/api/projects/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setProject(data)
        }
      } catch (error) {
        console.error("Error fetching project:", error)
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchProject()
    }
  }, [params.id])

  const formattedDueDate = project?.dueDate
    ? new Date(project.dueDate).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null

  const formattedCreatedDate = project?.createdAt
    ? new Date(project.createdAt).toLocaleDateString("de-DE", {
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
          <div className="h-8 w-64 bg-muted rounded skeleton mb-4" />
          <div className="h-4 w-full bg-muted rounded skeleton" />
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="space-y-6">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Projektliste
        </Link>
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <p className="text-muted-foreground">Projekt nicht gefunden</p>
        </div>
      </div>
    )
  }

  const StatusIcon = getStatusIcon(project.status)

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors opacity-0 animate-fade-in"
      >
        <ArrowLeft className="w-4 h-4" />
        Zurück zur Projektliste
      </Link>

      {/* Project Header */}
      <div className="bg-card border border-border rounded-xl p-6 opacity-0 animate-fade-in stagger-1">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{project.title}</h1>
            <Link
              href={`/customers/${project.customer.id}`}
              className="text-muted-foreground hover:text-[#14b8a6] flex items-center gap-2 mt-2 transition-colors"
            >
              <Building2 className="w-4 h-4" />
              {project.customer.companyName || project.customer.name || "Kunde"}
            </Link>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusClass(project.status)}`}>
            <StatusIcon className="w-4 h-4 inline mr-1.5" />
            {getStatusLabel(project.status)}
          </span>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Fortschritt</span>
            <span className="font-semibold text-foreground">{project.progress}%</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${project.progress}%`,
                backgroundColor: getProgressColor(project.status),
              }}
            />
          </div>
        </div>

        {/* Description */}
        {project.description && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Beschreibung</h3>
            <p className="text-foreground">{project.description}</p>
          </div>
        )}

        {/* Meta Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-6 border-t border-border">
          {formattedDueDate && (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fälligkeitsdatum</p>
                <p className="text-sm text-foreground">{formattedDueDate}</p>
              </div>
            </div>
          )}

          {formattedCreatedDate && (
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Erstellt am</p>
                <p className="text-sm text-foreground">{formattedCreatedDate}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Info */}
      <div className="bg-card border border-border rounded-xl p-6 opacity-0 animate-fade-in stagger-2">
        <h2 className="text-lg font-semibold text-foreground mb-4">Kunde</h2>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">
              {project.customer.name?.[0]?.toUpperCase() ||
                project.customer.email[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <Link
              href={`/customers/${project.customer.id}`}
              className="font-semibold text-foreground hover:text-[#14b8a6] transition-colors"
            >
              {project.customer.name || "Unbekannt"}
            </Link>
            {project.customer.companyName && (
              <p className="text-sm text-muted-foreground">
                {project.customer.companyName}
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="w-4 h-4" />
              {project.customer.email}
            </div>
            {project.customer.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" />
                {project.customer.phone}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
