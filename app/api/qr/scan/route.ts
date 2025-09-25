import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { validateQRCodeData } from "@/lib/qr-utils"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Токен не предоставлен" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "teacher") {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const { qrCode, groupId, location } = await request.json()

    if (!qrCode || !groupId || !location) {
      return NextResponse.json({ error: "QR-код, группа и геолокация обязательны" }, { status: 400 })
    }

    // Validate QR code
    const validation = validateQRCodeData(qrCode)
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Find student
    const student = await db.collection("students").findOne({ _id: new ObjectId(validation.studentId) })

    if (!student) {
      return NextResponse.json({ error: "Ученик не найден" }, { status: 404 })
    }

    // Check if student is in this group
    const group = await db.collection("groups").findOne({ _id: new ObjectId(groupId) })

    if (!group) {
      return NextResponse.json({ error: "Группа не найдена" }, { status: 404 })
    }

    // Verify teacher has access to this group
    if (group.teacherId.toString() !== decoded.userId) {
      return NextResponse.json({ error: "Нет доступа к этой группе" }, { status: 403 })
    }

    // Check if attendance already recorded today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const existingAttendance = await db.collection("attendance").findOne({
      studentId: new ObjectId(validation.studentId),
      groupId: new ObjectId(groupId),
      date: { $gte: today, $lt: tomorrow },
    })

    if (existingAttendance) {
      return NextResponse.json({ error: "Посещаемость уже отмечена сегодня" }, { status: 409 })
    }

    // Record attendance
    const attendanceRecord = {
      studentId: new ObjectId(validation.studentId),
      groupId: new ObjectId(groupId),
      teacherId: new ObjectId(decoded.userId),
      date: new Date(),
      status: "present",
      location: {
        lat: location.lat,
        lng: location.lng,
      },
      scannedAt: new Date(),
      createdAt: new Date(),
    }

    await db.collection("attendance").insertOne(attendanceRecord)

    return NextResponse.json({
      message: "Посещаемость успешно отмечена",
      student: {
        name: `${student.firstName} ${student.lastName}`,
        id: student._id,
      },
    })
  } catch (error) {
    console.error("[v0] QR scan error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
