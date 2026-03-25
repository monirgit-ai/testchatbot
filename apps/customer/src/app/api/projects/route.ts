import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@repo/database"

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 })
    }

    // CustomerProfile finden
    const customerProfile = await db.customerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!customerProfile) {
      return NextResponse.json({ error: "Kundenprofil nicht gefunden" }, { status: 404 })
    }

    // Projekte laden mit Partner-Info
    const projects = await db.project.findMany({
      where: { customerId: customerProfile.id },
      include: {
        partner: {
          select: {
            businessArea: true,
            role: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    })

    // Für Frontend formatieren
    const formattedProjects = projects.map((p: (typeof projects)[number]) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      status: p.status,
      progress: p.progress,
      dueDate: p.dueDate?.toISOString().split("T")[0] || null,
      area: p.partner.businessArea,
      partnerName: p.partner.user.name,
      partnerRole: p.partner.role,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }))

    return NextResponse.json({ projects: formattedProjects })
  } catch (error) {
    console.error("Projects GET error:", error)
    return NextResponse.json(
      { error: "Interner Serverfehler", details: String(error) },
      { status: 500 }
    )
  }
}
