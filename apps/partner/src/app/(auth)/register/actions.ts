"use server"

import { db } from "@repo/database"
import { hashPassword } from "@repo/auth"

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!name || !email || !password) {
    return { error: "Alle Felder sind erforderlich" }
  }

  if (password.length < 8) {
    return { error: "Passwort muss mindestens 8 Zeichen lang sein" }
  }

  const existingUser = await db.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return { error: "Diese E-Mail-Adresse ist bereits registriert" }
  }

  const passwordHash = await hashPassword(password)

  await db.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "PARTNER",
      partnerProfile: {
        create: {
          businessArea: "",
        },
      },
    },
  })

  return { success: true }
}
