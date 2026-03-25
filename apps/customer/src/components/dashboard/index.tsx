"use client"

import * as React from "react"
import { OmniaPanel } from "./omnia-panel"
import { RadialNav } from "./radial-nav"
import { AreaDetail } from "./area-detail"
import { ProjectsPanel } from "./projects-panel"
import { type BusinessAreaKey, BUSINESS_AREAS, getBusinessAreaByKey } from "@/lib/business-areas"
import { Bell, Settings } from "lucide-react"
import { Button } from "@repo/ui/button"
import { Avatar, AvatarFallback } from "@repo/ui/avatar"
import { cn } from "@repo/ui/lib/utils"
import { useSession } from "next-auth/react"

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
  description: string | null
  status: string
  progress: number
  dueDate: string | null
  area: string
  partnerName: string
  partnerRole: string | null
}

export function Dashboard() {
  const { data: session } = useSession()
  const [selectedArea, setSelectedArea] = React.useState<BusinessAreaKey | null>(null)
  const [partners, setPartners] = React.useState<Partner[]>([])
  const [projects, setProjects] = React.useState<Project[]>([])
  const [loading, setLoading] = React.useState(true)

  // Daten aus API laden
  React.useEffect(() => {
    async function loadData() {
      try {
        const [partnersRes, projectsRes] = await Promise.all([
          fetch("/api/partners"),
          fetch("/api/projects"),
        ])

        if (partnersRes.ok) {
          const partnersData = await partnersRes.json()
          setPartners(partnersData.partners || [])
        }

        if (projectsRes.ok) {
          const projectsData = await projectsRes.json()
          setProjects(projectsData.projects || [])
        }
      } catch (error) {
        console.error("Fehler beim Laden der Daten:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Alle Bereiche anzeigen
  const allAreas = BUSINESS_AREAS

  // Partner nach Bereich
  const partnerByArea = React.useMemo(() => {
    const map: Record<string, Partner> = {}
    partners.forEach((p) => {
      map[p.businessArea] = p
    })
    return map
  }, [partners])

  const selectedAreaData = selectedArea ? getBusinessAreaByKey(selectedArea) : null
  const selectedPartner = selectedArea ? partnerByArea[selectedArea] : null

  // User-Info aus Session
  const userName = session?.user?.name || "Kunde"
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-omnia)] to-[#0077a3] flex items-center justify-center">
            <span className="text-white font-bold text-lg">360</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">360° Business</h1>
            <p className="text-xs text-muted-foreground">Ihr B2B-Marktplatz</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--color-area-marketing)]" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
          <div className="h-8 w-px bg-border mx-1" />
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9 border border-border">
              <AvatarFallback className="bg-secondary text-sm">{userInitials}</AvatarFallback>
            </Avatar>
            <div className="hidden sm:block">
              <p className="text-sm font-medium">{userName}</p>
              <p className="text-xs text-muted-foreground">Premium Kunde</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel - OMNIA Chat */}
        <aside className="w-[480px] min-w-[420px] max-w-[560px] p-4 border-r border-border">
          <OmniaPanel />
        </aside>

        {/* Right Panel - Dynamic Content (2/3) */}
        <section className="flex-1 flex flex-col p-6 overflow-hidden">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-muted-foreground">Lade Daten...</div>
            </div>
          ) : (
            <>
              {/* Top Area - Navigation & Area Detail */}
              <div
                className={cn(
                  "flex items-start gap-8 transition-all duration-500 ease-out",
                  selectedArea ? "justify-between" : "justify-center"
                )}
              >
                {/* Area Detail - Only shown when area selected */}
                <div
                  className={cn(
                    "transition-all duration-500 ease-out overflow-hidden",
                    selectedArea
                      ? "w-[400px] opacity-100 translate-x-0"
                      : "w-0 opacity-0 -translate-x-8"
                  )}
                >
                  {selectedAreaData && (
                    <AreaDetail
                      area={selectedAreaData}
                      partner={selectedPartner || null}
                      projects={projects.filter((p) => p.area === selectedArea)}
                      onClose={() => setSelectedArea(null)}
                    />
                  )}
                </div>

                {/* Radial Navigation */}
                <div
                  className={cn(
                    "transition-all duration-500 ease-out shrink-0",
                    selectedArea ? "scale-100" : "scale-100"
                  )}
                >
                  <RadialNav
                    areas={allAreas}
                    selectedArea={selectedArea}
                    onSelectArea={setSelectedArea}
                    compact={!!selectedArea}
                  />
                </div>
              </div>

              {/* Bottom Area - Projects List */}
              <div
                className={cn(
                  "flex-1 mt-6 overflow-hidden transition-all duration-500",
                  selectedArea ? "opacity-100" : "opacity-100"
                )}
              >
                <ProjectsPanel
                  projects={projects}
                  selectedArea={selectedArea}
                />
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
