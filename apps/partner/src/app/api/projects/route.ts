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

    // Get all projects for this partner
    const projects = await db.project.findMany({
      where: { partnerId: partnerProfile.id },
      include: {
        customer: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    const formattedProjects = projects.map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      status: project.status,
      progress: project.progress,
      dueDate: project.dueDate,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      customer: {
        id: project.customer.id,
        name: project.customer.user.name,
        email: project.customer.user.email,
        companyName: project.customer.companyName,
      },
    }))

    return NextResponse.json(formattedProjects)
  } catch (error) {
    console.error("Error fetching projects:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
