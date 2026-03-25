"use client"

import { useEffect, useState } from "react"
import { ProjectCard } from "@/components/dashboard/project-card"
import { FolderKanban, Search, Filter } from "lucide-react"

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

type StatusFilter = "all" | "active" | "pending" | "completed"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch("/api/projects")
        if (res.ok) {
          const data = await res.json()
          setProjects(data)
        }
      } catch (error) {
        console.error("Error fetching projects:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const filteredProjects = projects.filter((project) => {
    // Status filter
    if (statusFilter !== "all" && project.status !== statusFilter) {
      return false
    }

    // Search filter
    const query = searchQuery.toLowerCase()
    return (
      project.title.toLowerCase().includes(query) ||
      project.description?.toLowerCase().includes(query) ||
      project.customer.name?.toLowerCase().includes(query) ||
      project.customer.companyName?.toLowerCase().includes(query)
    )
  })

  const statusCounts = {
    all: projects.length,
    active: projects.filter((p) => p.status === "active").length,
    pending: projects.filter((p) => p.status === "pending").length,
    completed: projects.filter((p) => p.status === "completed").length,
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="opacity-0 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Projekte</h1>
        <p className="text-muted-foreground mt-1">
          {projects.length} {projects.length === 1 ? "Projekt" : "Projekte"} insgesamt
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 opacity-0 animate-fade-in stagger-1">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Projekte suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#14b8a6]/50 focus:border-[#14b8a6]/50 transition-all"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <div className="flex rounded-lg border border-border overflow-hidden">
            {(["all", "active", "pending", "completed"] as StatusFilter[]).map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`
                    px-3 py-2 text-sm font-medium transition-colors
                    ${
                      statusFilter === status
                        ? "bg-[#14b8a6] text-white"
                        : "bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }
                  `}
                >
                  {status === "all" && `Alle (${statusCounts.all})`}
                  {status === "active" && `Aktiv (${statusCounts.active})`}
                  {status === "pending" && `Ausstehend (${statusCounts.pending})`}
                  {status === "completed" && `Abgeschlossen (${statusCounts.completed})`}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Project Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-5 animate-pulse"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="h-5 w-40 bg-muted rounded skeleton" />
                <div className="h-6 w-20 bg-muted rounded-full skeleton" />
              </div>
              <div className="h-4 w-full bg-muted rounded skeleton mb-4" />
              <div className="h-2 w-full bg-muted rounded skeleton mb-3" />
              <div className="h-4 w-32 bg-muted rounded skeleton" />
            </div>
          ))}
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      ) : projects.length > 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center opacity-0 animate-fade-in">
          <div className="text-muted-foreground">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Keine Ergebnisse</p>
            <p className="text-sm mt-1">
              Kein Projekt entspricht Ihren Filterkriterien.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl p-8 text-center opacity-0 animate-fade-in">
          <div className="text-muted-foreground">
            <FolderKanban className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Keine Projekte</p>
            <p className="text-sm mt-1">
              Sobald Projekte erstellt werden, erscheinen sie hier.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
