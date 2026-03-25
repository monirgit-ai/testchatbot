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

    // Get all customers assigned to this partner
    const customerPartners = await db.customerPartner.findMany({
      where: { partnerId: partnerProfile.id },
      include: {
        customer: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            projects: {
              where: { partnerId: partnerProfile.id },
              select: {
                id: true,
                status: true,
              },
            },
          },
        },
      },
      orderBy: { assignedAt: "desc" },
    })

    const customers = customerPartners.map((cp: (typeof customerPartners)[number]) => ({
      id: cp.customer.id,
      userId: cp.customer.userId,
      name: cp.customer.user.name,
      email: cp.customer.user.email,
      companyName: cp.customer.companyName,
      phone: cp.customer.phone,
      address: cp.customer.address,
      assignedAt: cp.assignedAt,
      projectCount: cp.customer.projects.length,
      activeProjects: cp.customer.projects.filter((p: { status: string }) => p.status === "active").length,
    }))

    return NextResponse.json(customers)
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
