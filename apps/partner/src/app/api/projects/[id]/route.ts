import { auth } from "@/auth"
import { db } from "@repo/database"
import { NextResponse } from "next/server"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    const { id } = await params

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

    // Get project
    const project = await db.project.findFirst({
      where: {
        id,
        partnerId: partnerProfile.id,
      },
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
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    return NextResponse.json({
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
        phone: project.customer.phone,
      },
    })
  } catch (error) {
    console.error("Error fetching project:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
