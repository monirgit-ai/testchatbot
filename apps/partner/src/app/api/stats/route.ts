import { auth } from "@/auth"
import { db } from "@repo/database"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get partner profile
    const partnerProfile = await db.partnerProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!partnerProfile) {
      return NextResponse.json({ error: "Partner profile not found" }, { status: 404 })
    }

    // Get customer count
    const customerCount = await db.customerPartner.count({
      where: { partnerId: partnerProfile.id },
    })

    // Get project counts by status
    const projects = await db.project.findMany({
      where: { partnerId: partnerProfile.id },
      select: { status: true },
    })

    const totalProjects = projects.length
    const activeProjects = projects.filter((p) => p.status === "active").length
    const pendingProjects = projects.filter((p) => p.status === "pending").length
    const completedProjects = projects.filter((p) => p.status === "completed").length

    return NextResponse.json({
      customers: customerCount,
      projects: {
        total: totalProjects,
        active: activeProjects,
        pending: pendingProjects,
        completed: completedProjects,
      },
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
