"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, FolderKanban, Settings } from "lucide-react"

const navItems = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Kunden",
    href: "/customers",
    icon: Users,
  },
  {
    label: "Projekte",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    label: "Einstellungen",
    href: "/settings",
    icon: Settings,
  },
]

export function Sidebar() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(href)
  }

  return (
    <aside className="w-[220px] h-full border-r border-border bg-card/50 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-border">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center shadow-lg group-hover:shadow-[#14b8a6]/25 transition-shadow">
            <span className="text-white font-bold text-sm">360</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground leading-tight">
              Partner
            </span>
            <span className="text-[10px] text-muted-foreground leading-tight">
              CRM Dashboard
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-200
                  ${
                    active
                      ? "bg-[#14b8a6]/10 text-[#14b8a6] sidebar-active"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }
                `}
              >
                <Icon
                  className={`w-[18px] h-[18px] ${
                    active ? "text-[#14b8a6]" : ""
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="px-3 py-2 rounded-lg bg-muted/30">
          <p className="text-[11px] text-muted-foreground">
            360° Business Platform
          </p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">
            Version 1.0.0
          </p>
        </div>
      </div>
    </aside>
  )
}
