"use client"

import { useEffect, useState } from "react"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { ProjectCard } from "@/components/dashboard/project-card"
import { ArrowRight, TrendingUp } from "lucide-react"
import Link from "next/link"

interface Stats {
  customers: number
  projects: {
    total: number
    active: number
    pending: number
    completed: number
  }
}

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

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, projectsRes] = await Promise.all([
          fetch("/api/stats"),
          fetch("/api/projects"),
        ])

        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setStats(statsData)
        }

        if (projectsRes.ok) {
          const projectsData = await projectsRes.json()
          setProjects(projectsData)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const activeProjects = projects.filter((p) => p.status === "active").slice(0, 4)

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="opacity-0 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Übersicht Ihrer Kunden und Projekte
        </p>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} loading={loading} />

      {/* Active Projects Section */}
      <div className="opacity-0 animate-fade-in stagger-3">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#14b8a6]" />
            <h2 className="text-lg font-semibold text-foreground">
              Aktive Projekte
            </h2>
          </div>
          <Link
            href="/projects"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-[#14b8a6] transition-colors"
          >
            Alle ansehen
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-5 animate-pulse"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="h-5 w-40 bg-muted rounded skeleton" />
                  <div className="h-6 w-20 bg-muted rounded-full skeleton" />
                </div>
                <div className="h-4 w-full bg-muted rounded skeleton mb-4" />
                <div className="h-2 w-full bg-muted rounded skeleton" />
              </div>
            ))}
          </div>
        ) : activeProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-8 text-center">
            <div className="text-muted-foreground">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Keine aktiven Projekte</p>
              <p className="text-sm mt-1">
                Wenn Sie Projekte mit Kunden starten, erscheinen sie hier.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
