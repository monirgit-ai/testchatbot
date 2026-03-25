import { PrismaClient, UserRole } from "@prisma/client"
import { hash } from "bcryptjs"

const prisma = new PrismaClient()

const DEMO_PASSWORD = "demo1234"

interface PartnerUser {
  email: string
  name: string
  businessArea: string
  role: string
  phone: string
}

const partnerUsers: PartnerUser[] = [
  {
    email: "t.weber@360business.de",
    name: "Dr. Thomas Weber",
    businessArea: "consulting",
    role: "Senior Consultant",
    phone: "+49 123 456789",
  },
  {
    email: "l.schmidt@360business.de",
    name: "Lisa Schmidt",
    businessArea: "finance",
    role: "Finance Expert",
    phone: "+49 123 456790",
  },
  {
    email: "m.hoffmann@360business.de",
    name: "Markus Hoffmann",
    businessArea: "insurance",
    role: "Versicherungsmakler",
    phone: "+49 123 456791",
  },
  {
    email: "s.klein@360business.de",
    name: "Sarah Klein",
    businessArea: "marketing",
    role: "Marketing Director",
    phone: "+49 123 456792",
  },
  {
    email: "m.braun@360business.de",
    name: "Michael Braun",
    businessArea: "energy",
    role: "Energieberater",
    phone: "+49 123 456793",
  },
  {
    email: "j.vogel@360business.de",
    name: "Julia Vogel",
    businessArea: "design",
    role: "Creative Director",
    phone: "+49 123 456794",
  },
  {
    email: "f.richter@360business.de",
    name: "Felix Richter",
    businessArea: "webdesign",
    role: "Lead Developer",
    phone: "+49 123 456795",
  },
  {
    email: "a.mueller@360business.de",
    name: "Anna Müller",
    businessArea: "sales",
    role: "Sales Manager",
    phone: "+49 123 456796",
  },
  {
    email: "s.koch@360business.de",
    name: "Stefan Koch",
    businessArea: "systems",
    role: "System Architect",
    phone: "+49 123 456797",
  },
  {
    email: "d.bauer@360business.de",
    name: "David Bauer",
    businessArea: "hosting",
    role: "Cloud Specialist",
    phone: "+49 123 456798",
  },
  {
    email: "c.lehmann@360business.de",
    name: "Christina Lehmann",
    businessArea: "realestate",
    role: "Immobilienberaterin",
    phone: "+49 123 456799",
  },
  {
    email: "p.werner@360business.de",
    name: "Patrick Werner",
    businessArea: "copywriting",
    role: "Content Strategist",
    phone: "+49 123 456800",
  },
]

// 6 Bereiche, die dem Demo-Kunden zugewiesen werden
const demoCustomerAreas = ["energy", "marketing", "webdesign", "insurance", "sales", "hosting"]

interface DemoProject {
  title: string
  description: string
  businessArea: string
  status: string
  progress: number
  dueDate: Date
}

const demoProjects: DemoProject[] = [
  {
    title: "Stromtarif-Optimierung",
    description: "Analyse und Wechsel zu günstigerem Gewerbestrom",
    businessArea: "energy",
    status: "active",
    progress: 65,
    dueDate: new Date("2025-02-15"),
  },
  {
    title: "Social Media Kampagne Q1",
    description: "LinkedIn & Instagram Kampagne für Produktlaunch",
    businessArea: "marketing",
    status: "active",
    progress: 40,
    dueDate: new Date("2025-03-01"),
  },
  {
    title: "Website Relaunch",
    description: "Neue Unternehmenswebsite mit Shop-Integration",
    businessArea: "webdesign",
    status: "pending",
    progress: 15,
    dueDate: new Date("2025-04-30"),
  },
  {
    title: "Betriebshaftpflicht",
    description: "Neue Betriebshaftpflichtversicherung abgeschlossen",
    businessArea: "insurance",
    status: "completed",
    progress: 100,
    dueDate: new Date("2025-01-10"),
  },
  {
    title: "Lead-Generation Sales Funnel",
    description: "Aufbau automatisierter Lead-Qualifizierung",
    businessArea: "sales",
    status: "active",
    progress: 55,
    dueDate: new Date("2025-02-28"),
  },
  {
    title: "Cloud-Migration",
    description: "Migration der Server zu AWS",
    businessArea: "hosting",
    status: "pending",
    progress: 10,
    dueDate: new Date("2025-05-15"),
  },
]

async function main() {
  console.log("Starte Seed...")

  const passwordHash = await hash(DEMO_PASSWORD, 12)

  // 1. Admin-User erstellen
  console.log("\n--- Erstelle Admin ---")
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@demo.de" },
    update: { name: "Demo Admin", passwordHash, role: "ADMIN" },
    create: {
      email: "admin@demo.de",
      name: "Demo Admin",
      passwordHash,
      role: "ADMIN",
    },
  })
  await prisma.adminProfile.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: { userId: adminUser.id },
  })
  console.log(`Erstellt: admin@demo.de`)

  // 2. Partner-User erstellen (12 Stück)
  console.log("\n--- Erstelle Partner ---")
  const partnerProfileIds: Record<string, string> = {}

  for (const partner of partnerUsers) {
    const user = await prisma.user.upsert({
      where: { email: partner.email },
      update: {
        name: partner.name,
        passwordHash,
        role: "PARTNER",
      },
      create: {
        email: partner.email,
        name: partner.name,
        passwordHash,
        role: "PARTNER",
      },
    })

    const profile = await prisma.partnerProfile.upsert({
      where: { userId: user.id },
      update: {
        businessArea: partner.businessArea,
        phone: partner.phone,
        role: partner.role,
      },
      create: {
        userId: user.id,
        businessArea: partner.businessArea,
        phone: partner.phone,
        role: partner.role,
      },
    })

    partnerProfileIds[partner.businessArea] = profile.id
    console.log(`Erstellt: ${partner.email} (${partner.businessArea})`)
  }

  // 3. Demo-Kunde erstellen
  console.log("\n--- Erstelle Demo-Kunde ---")
  const customerUser = await prisma.user.upsert({
    where: { email: "customer@demo.de" },
    update: {
      name: "Max Seniuk",
      passwordHash,
      role: "CUSTOMER",
    },
    create: {
      email: "customer@demo.de",
      name: "Max Seniuk",
      passwordHash,
      role: "CUSTOMER",
    },
  })

  const customerProfile = await prisma.customerProfile.upsert({
    where: { userId: customerUser.id },
    update: {
      companyName: "Demo GmbH",
      phone: "+49 171 1234567",
      address: "Musterstraße 123, 12345 Berlin",
    },
    create: {
      userId: customerUser.id,
      companyName: "Demo GmbH",
      phone: "+49 171 1234567",
      address: "Musterstraße 123, 12345 Berlin",
    },
  })
  console.log(`Erstellt: customer@demo.de (Demo GmbH)`)

  // 4. Partner-Zuweisungen für Demo-Kunde erstellen
  console.log("\n--- Weise Partner zu ---")
  for (const area of demoCustomerAreas) {
    const partnerId = partnerProfileIds[area]
    if (partnerId) {
      await prisma.customerPartner.upsert({
        where: {
          customerId_partnerId: {
            customerId: customerProfile.id,
            partnerId: partnerId,
          },
        },
        update: {},
        create: {
          customerId: customerProfile.id,
          partnerId: partnerId,
        },
      })
      console.log(`Zugewiesen: ${area}`)
    }
  }

  // 5. Projekte erstellen
  console.log("\n--- Erstelle Projekte ---")

  // Erst alle bestehenden Projekte des Demo-Kunden löschen
  await prisma.project.deleteMany({
    where: { customerId: customerProfile.id },
  })

  for (const project of demoProjects) {
    const partnerId = partnerProfileIds[project.businessArea]
    if (partnerId) {
      await prisma.project.create({
        data: {
          title: project.title,
          description: project.description,
          status: project.status,
          progress: project.progress,
          dueDate: project.dueDate,
          customerId: customerProfile.id,
          partnerId: partnerId,
        },
      })
      console.log(`Erstellt: ${project.title} (${project.businessArea})`)
    }
  }

  // 6. Zusammenfassung
  console.log("\n" + "=".repeat(50))
  console.log("SEED ABGESCHLOSSEN")
  console.log("=".repeat(50))
  console.log(`Passwort für alle: ${DEMO_PASSWORD}`)
  console.log("")
  console.log("Customer App (Port 3000):")
  console.log("  customer@demo.de - Demo GmbH (6 Bereiche, 6 Projekte)")
  console.log("")
  console.log("Partner App (Port 3001):")
  for (const p of partnerUsers) {
    console.log(`  ${p.email} - ${p.businessArea}`)
  }
  console.log("")
  console.log("Admin App (Port 3002):")
  console.log("  admin@demo.de")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
