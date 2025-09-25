import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { generateQRCodeData } from "@/lib/qr-utils"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Токен не предоставлен" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== "parent") {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Find student by parent ID
    const student = await db.collection("students").findOne({ parentId: new ObjectId(decoded.userId) })

    if (!student) {
      return NextResponse.json({ error: "Ученик не найден" }, { status: 404 })
    }

    // Generate new QR code data
    const timestamp = Date.now()
    const qrCodeData = generateQRCodeData(student._id.toString(), timestamp)

    // Update student's QR code
    await db.collection("students").updateOne(
      { _id: student._id },
      {
        $set: {
          qrCode: qrCodeData,
          qrCodeUpdatedAt: new Date(),
          updatedAt: new Date(),
        },
      },
    )

    return NextResponse.json({
      message: "QR-код успешно обновлен",
      qrCode: qrCodeData,
      studentName: `${student.firstName} ${student.lastName}`,
    })
  } catch (error) {
    console.error("[v0] QR generation error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
