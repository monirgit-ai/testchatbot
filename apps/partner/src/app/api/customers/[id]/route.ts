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

    // Verify this customer is assigned to this partner
    const customerPartner = await db.customerPartner.findFirst({
      where: {
        customerId: id,
        partnerId: partnerProfile.id,
      },
    })

    if (!customerPartner) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    // Get customer with projects
    const customer = await db.customerProfile.findUnique({
      where: { id },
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
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json({
      id: customer.id,
      userId: customer.userId,
      name: customer.user.name,
      email: customer.user.email,
      companyName: customer.companyName,
      phone: customer.phone,
      address: customer.address,
      assignedAt: customerPartner.assignedAt,
      projects: customer.projects,
    })
  } catch (error) {
    console.error("Error fetching customer:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
