import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Токен не предоставлен" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || !["regional_admin", "district_admin", "school_admin"].includes(decoded.role)) {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Build filter based on user role
    let filter = {}
    if (decoded.role === "district_admin" && decoded.districtId) {
      filter = { districtId: new ObjectId(decoded.districtId) }
    } else if (decoded.role === "school_admin" && decoded.schoolId) {
      filter = { _id: new ObjectId(decoded.schoolId) }
    }

    const schools = await db.collection("schools").find(filter).toArray()

    return NextResponse.json({ schools })
  } catch (error) {
    console.error("[v0] Schools fetch error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Токен не предоставлен" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || !["regional_admin", "district_admin"].includes(decoded.role)) {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const { name, bin, address, city, district, region } = await request.json()

    if (!name || !bin || !address || !city || !district || !region) {
      return NextResponse.json({ error: "Все поля обязательны" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Check if school with this BIN already exists
    const existingSchool = await db.collection("schools").findOne({ bin })
    if (existingSchool) {
      return NextResponse.json({ error: "Школа с таким БИН уже существует" }, { status: 409 })
    }

    // Create school
    const newSchool = {
      name,
      bin,
      address,
      city,
      district,
      region,
      coordinates: { lat: 0, lng: 0 }, // TODO: Add geocoding
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("schools").insertOne(newSchool)

    return NextResponse.json({
      message: "Школа успешно создана",
      school: { ...newSchool, _id: result.insertedId },
    })
  } catch (error) {
    console.error("[v0] School creation error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
