import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { hashPassword, generateToken, generateQRCode } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, phone, role, schoolId } = await request.json()

    if (!email || !password || !firstName || !lastName || !role) {
      return NextResponse.json({ error: "Все обязательные поля должны быть заполнены" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ email: email.toLowerCase() })

    if (existingUser) {
      return NextResponse.json({ error: "Пользователь с таким email уже существует" }, { status: 409 })
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user object
    const newUser = {
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      role,
      schoolId: schoolId ? new ObjectId(schoolId) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Insert user
    const result = await db.collection("users").insertOne(newUser)

    // If user is a parent, create a student record with QR code
    if (role === "parent") {
      const qrCode = generateQRCode()
      const studentData = {
        firstName: firstName + " (ребенок)",
        lastName: lastName,
        parentId: result.insertedId,
        schoolId: schoolId ? new ObjectId(schoolId) : null,
        qrCode,
        qrCodeUpdatedAt: new Date(),
        groups: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      await db.collection("students").insertOne(studentData)
    }

    // Generate JWT token
    const token = generateToken({ ...newUser, _id: result.insertedId })

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser

    return NextResponse.json({
      message: "Регистрация успешна",
      token,
      user: { ...userWithoutPassword, _id: result.insertedId },
    })
  } catch (error) {
    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
