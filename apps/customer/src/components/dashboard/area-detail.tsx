"use client"

import * as React from "react"
import { Mail, Phone, MessageCircle, X } from "lucide-react"
import { Button } from "@repo/ui/button"
import { Avatar, AvatarFallback } from "@repo/ui/avatar"
import { type BusinessArea } from "@/lib/business-areas"

interface Partner {
  id: string
  businessArea: string
  name: string
  email: string
  phone: string | null
  role: string | null
}

interface Project {
  id: string
  title: string
  status: string
  progress: number
}

interface AreaDetailProps {
  area: BusinessArea
  partner: Partner | null
  projects: Project[]
  onClose: () => void
}

export function AreaDetail({ area, partner, projects, onClose }: AreaDetailProps) {
  // Statistiken aus Projekten berechnen
  const stats = React.useMemo(() => {
    const active = projects.filter((p) => p.status === "active").length
    const completed = projects.filter((p) => p.status === "completed").length
    const pending = projects.filter((p) => p.status === "pending").length
    return { active, completed, pending }
  }, [projects])

  return (
    <div className="animate-fade-in">
      {/* Header with close button */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: area.color }}
            />
            <span className="text-sm text-muted-foreground uppercase tracking-wider">
              Bereich
            </span>
          </div>
          <h2
            className="text-3xl font-bold tracking-tight"
            style={{ color: area.color }}
          >
            {area.name}
          </h2>
          <p className="text-muted-foreground mt-1">{area.description}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Partner Card */}
      <div
        className="rounded-xl border p-5 transition-all duration-300"
        style={{
          borderColor: `${area.color}30`,
          backgroundColor: `${area.color}08`,
        }}
      >
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-4">
          Ihr persönlicher Partner
        </div>

        {partner ? (
          <>
            <div className="flex items-start gap-4">
              {/* Partner Avatar */}
              <Avatar className="w-16 h-16 border-2" style={{ borderColor: area.color }}>
                <AvatarFallback
                  className="text-lg font-semibold"
                  style={{ backgroundColor: `${area.color}20`, color: area.color }}
                >
                  {partner.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>

              {/* Partner Info */}
              <div className="flex-1">
                <h3 className="text-lg font-semibold">{partner.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">{partner.role}</p>

                <div className="space-y-2">
                  <a
                    href={`mailto:${partner.email}`}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    {partner.email}
                  </a>
                  {partner.phone && (
                    <a
                      href={`tel:${partner.phone}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      {partner.phone}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-5 pt-4 border-t" style={{ borderColor: `${area.color}20` }}>
              <Button
                className="flex-1"
                style={{ backgroundColor: area.color }}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Nachricht senden
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                style={{ borderColor: `${area.color}50`, color: area.color }}
              >
                <Phone className="w-4 h-4 mr-2" />
                Anrufen
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Avatar className="w-16 h-16 border-2 border-dashed mb-4" style={{ borderColor: `${area.color}50` }}>
              <AvatarFallback
                className="text-lg"
                style={{ backgroundColor: `${area.color}10`, color: `${area.color}80` }}
              >
                ?
              </AvatarFallback>
            </Avatar>
            <p className="text-muted-foreground">Noch kein Partner zugewiesen</p>
            <Button
              className="mt-4"
              variant="outline"
              style={{ borderColor: `${area.color}50`, color: area.color }}
            >
              Partner anfragen
            </Button>
          </div>
        )}
      </div>

      {/* Quick Stats for this area */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="bg-card rounded-lg border border-border p-3 text-center">
          <div className="text-2xl font-bold" style={{ color: area.color }}>{stats.active}</div>
          <div className="text-xs text-muted-foreground">Aktive Projekte</div>
        </div>
        <div className="bg-card rounded-lg border border-border p-3 text-center">
          <div className="text-2xl font-bold" style={{ color: area.color }}>{stats.completed}</div>
          <div className="text-xs text-muted-foreground">Abgeschlossen</div>
        </div>
        <div className="bg-card rounded-lg border border-border p-3 text-center">
          <div className="text-2xl font-bold" style={{ color: area.color }}>{stats.pending}</div>
          <div className="text-xs text-muted-foreground">Ausstehend</div>
        </div>
      </div>
    </div>
  )
}
