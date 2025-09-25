import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"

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
    let schoolFilter = {}
    if (decoded.role === "school_admin" && decoded.schoolId) {
      schoolFilter = { schoolId: decoded.schoolId }
    }

    // Get statistics
    const [totalStudents, totalSchools, totalTeachers, attendanceData] = await Promise.all([
      db.collection("students").countDocuments(schoolFilter),
      decoded.role === "school_admin" ? 1 : db.collection("schools").countDocuments(),
      db.collection("users").countDocuments({ role: "teacher", ...schoolFilter }),
      db
        .collection("attendance")
        .aggregate([
          {
            $group: {
              _id: null,
              totalRecords: { $sum: 1 },
              presentRecords: {
                $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] },
              },
            },
          },
        ])
        .toArray(),
    ])

    const attendanceRate =
      attendanceData.length > 0
        ? Math.round((attendanceData[0].presentRecords / attendanceData[0].totalRecords) * 100)
        : 0

    return NextResponse.json({
      totalStudents,
      totalSchools,
      totalTeachers,
      attendanceRate,
    })
  } catch (error) {
    console.error("[v0] Stats error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
