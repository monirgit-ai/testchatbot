"use client"

import Link from "next/link"
import { Calendar, Building2, ArrowRight } from "lucide-react"

interface Project {
  id: string
  title: string
  description: string | null
  status: string
  progress: number
  dueDate: string | null
  customer: {
    id: string
    name: string | null
    companyName: string | null
  }
}

interface ProjectCardProps {
  project: Project
  index?: number
  showCustomer?: boolean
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

export function ProjectCard({ project, index = 0, showCustomer = true }: ProjectCardProps) {
  const formattedDueDate = project.dueDate
    ? new Date(project.dueDate).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null

  return (
    <Link
      href={`/projects/${project.id}`}
      className={`
        block bg-card border border-border rounded-xl p-5
        opacity-0 animate-fade-in stagger-${Math.min(index + 1, 6)}
        card-hover group
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground group-hover:text-[#14b8a6] transition-colors truncate">
            {project.title}
          </h3>
          {showCustomer && (
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
              <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">
                {project.customer.companyName || project.customer.name || "Kunde"}
              </span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 ml-3">
          <span className={`text-xs px-2.5 py-1 rounded-full ${getStatusClass(project.status)}`}>
            {getStatusLabel(project.status)}
          </span>
          <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-[#14b8a6] group-hover:translate-x-1 transition-all" />
        </div>
      </div>

      {project.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {project.description}
        </p>
      )}

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-sm mb-1.5">
          <span className="text-muted-foreground">Fortschritt</span>
          <span className="font-medium text-foreground">{project.progress}%</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-bar-fill"
            style={{
              width: `${project.progress}%`,
              backgroundColor: getProgressColor(project.status),
            }}
          />
        </div>
      </div>

      {formattedDueDate && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>Fällig: {formattedDueDate}</span>
        </div>
      )}
    </Link>
  )
}
