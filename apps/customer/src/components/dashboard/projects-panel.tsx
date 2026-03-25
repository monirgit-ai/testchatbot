"use client"

import * as React from "react"
import { Clock, ArrowRight, CheckCircle2, Circle, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@repo/ui/card"
import { Badge } from "@repo/ui/badge"
import { cn } from "@repo/ui/lib/utils"
import { type BusinessAreaKey, getBusinessAreaByKey } from "@/lib/business-areas"

interface Project {
  id: string
  title: string
  description: string | null
  status: string
  progress: number
  dueDate: string | null
  area: string
  partnerName: string
  partnerRole: string | null
}

interface ProjectsPanelProps {
  projects: Project[]
  selectedArea: BusinessAreaKey | null
}

export function ProjectsPanel({ projects, selectedArea }: ProjectsPanelProps) {
  const filteredProjects = selectedArea
    ? projects.filter((p) => p.area === selectedArea)
    : projects

  const statusConfig: Record<string, {
    label: string
    icon: typeof Circle
    className: string
  }> = {
    active: {
      label: "Aktiv",
      icon: Circle,
      className: "bg-[var(--color-omnia)]/20 text-[var(--color-omnia)] border-[var(--color-omnia)]/30",
    },
    pending: {
      label: "Ausstehend",
      icon: Clock,
      className: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    },
    completed: {
      label: "Abgeschlossen",
      icon: CheckCircle2,
      className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    },
  }

  const selectedAreaData = selectedArea ? getBusinessAreaByKey(selectedArea) : null

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">
          {selectedAreaData ? (
            <>
              Projekte in{" "}
              <span style={{ color: selectedAreaData.color }}>
                {selectedAreaData.name}
              </span>
            </>
          ) : (
            "Alle Projekte"
          )}
        </h3>
        <span className="text-sm text-muted-foreground">
          {filteredProjects.length} {filteredProjects.length === 1 ? "Projekt" : "Projekte"}
        </span>
      </div>

      {/* Projects list */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project, index) => {
            const area = getBusinessAreaByKey(project.area as BusinessAreaKey)
            const status = statusConfig[project.status] || statusConfig.pending
            const StatusIcon = status.icon

            return (
              <Card
                key={project.id}
                className={cn(
                  "group cursor-pointer transition-all duration-300 hover:border-[var(--color-omnia)]/50 animate-fade-in",
                  project.status === "completed" && "opacity-60"
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2 h-8 rounded-full"
                        style={{ backgroundColor: area?.color }}
                      />
                      <div>
                        <h4 className="font-medium group-hover:text-[var(--color-omnia)] transition-colors">
                          {project.title}
                        </h4>
                        <p className="text-xs text-muted-foreground">{project.description}</p>
                      </div>
                    </div>
                    <Badge className={cn("text-xs border shrink-0", status.className)}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {status.label}
                    </Badge>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Fortschritt</span>
                      <span className="font-medium">{project.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${project.progress}%`,
                          backgroundColor: area?.color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/50">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>{project.dueDate ? formatDate(project.dueDate) : "Kein Datum"}</span>
                    </div>
                    <button className="text-xs text-[var(--color-omnia)] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      Details
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        ) : (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <AlertCircle className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {selectedArea ? "Keine Projekte in diesem Bereich" : "Keine Projekte vorhanden"}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}
