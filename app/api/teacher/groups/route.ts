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
    if (!decoded || decoded.role !== "teacher") {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Get teacher's groups with student count
    const groups = await db
      .collection("groups")
      .aggregate([
        { $match: { teacherId: new ObjectId(decoded.userId) } },
        {
          $lookup: {
            from: "students",
            localField: "_id",
            foreignField: "groups",
            as: "students",
          },
        },
        {
          $project: {
            name: 1,
            type: 1,
            description: 1,
            schedule: 1,
            studentCount: { $size: "$students" },
            createdAt: 1,
          },
        },
      ])
      .toArray()

    return NextResponse.json({ groups })
  } catch (error) {
    console.error("[v0] Teacher groups fetch error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
