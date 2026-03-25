import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@repo/database"

export async function GET() {
  try {
    const session = await auth()

    console.log("Partners API - Session:", JSON.stringify(session, null, 2))

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 })
    }

    console.log("Partners API - Looking for userId:", session.user.id)

    // CustomerProfile mit zugewiesenen Partnern laden
    const customerProfile = await db.customerProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        partners: {
          include: {
            partner: {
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
        },
      },
    })

    console.log("Partners API - CustomerProfile:", customerProfile?.id, "Partners count:", customerProfile?.partners?.length)

    if (!customerProfile) {
      return NextResponse.json({ error: "Kundenprofil nicht gefunden" }, { status: 404 })
    }

    // Partner-Daten für Frontend formatieren
    const partners = customerProfile.partners.map((cp: (typeof customerProfile.partners)[number]) => ({
      id: cp.partner.id,
      businessArea: cp.partner.businessArea,
      name: cp.partner.user.name,
      email: cp.partner.user.email,
      phone: cp.partner.phone,
      role: cp.partner.role,
      assignedAt: cp.assignedAt,
    }))

    return NextResponse.json({ partners })
  } catch (error) {
    console.error("Partners GET error:", error)
    return NextResponse.json(
      { error: "Interner Serverfehler", details: String(error) },
      { status: 500 }
    )
  }
}
