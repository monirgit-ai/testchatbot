"use client"

import { Users, FolderKanban, Clock, CheckCircle2, AlertCircle } from "lucide-react"

interface Stats {
  customers: number
  projects: {
    total: number
    active: number
    pending: number
    completed: number
  }
}

interface StatsCardsProps {
  stats: Stats | null
  loading?: boolean
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  const cards = [
    {
      label: "Kunden",
      value: stats?.customers ?? 0,
      icon: Users,
      color: "#14b8a6",
      bgColor: "rgba(20, 184, 166, 0.1)",
    },
    {
      label: "Projekte gesamt",
      value: stats?.projects.total ?? 0,
      icon: FolderKanban,
      color: "#a78bfa",
      bgColor: "rgba(167, 139, 250, 0.1)",
    },
    {
      label: "Aktive Projekte",
      value: stats?.projects.active ?? 0,
      icon: Clock,
      color: "#3b82f6",
      bgColor: "rgba(59, 130, 246, 0.1)",
    },
    {
      label: "Ausstehend",
      value: stats?.projects.pending ?? 0,
      icon: AlertCircle,
      color: "#f59e0b",
      bgColor: "rgba(245, 158, 11, 0.1)",
    },
    {
      label: "Abgeschlossen",
      value: stats?.projects.completed ?? 0,
      icon: CheckCircle2,
      color: "#22c55e",
      bgColor: "rgba(34, 197, 94, 0.1)",
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-xl p-5 animate-pulse"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="h-4 w-20 bg-muted rounded skeleton" />
              <div className="h-10 w-10 bg-muted rounded-lg skeleton" />
            </div>
            <div className="h-8 w-16 bg-muted rounded skeleton" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className={`
              bg-card border border-border rounded-xl p-5
              opacity-0 animate-fade-in stagger-${index + 1}
              card-hover
            `}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground font-medium">
                {card.label}
              </span>
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: card.bgColor }}
              >
                <Icon className="w-5 h-5" style={{ color: card.color }} />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground tabular-nums">
              {card.value}
            </div>
          </div>
        )
      })}
    </div>
  )
}
