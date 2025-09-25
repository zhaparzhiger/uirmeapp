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
    if (!decoded || !["regional_admin", "district_admin", "school_admin", "teacher"].includes(decoded.role)) {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const schoolId = searchParams.get("schoolId")
    const groupId = searchParams.get("groupId")

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Build filter based on user role and parameters
    const matchFilter: any = {}

    if (decoded.role === "teacher") {
      matchFilter.teacherId = new ObjectId(decoded.userId)
    } else if (decoded.role === "school_admin" && decoded.schoolId) {
      const groups = await db
        .collection("groups")
        .find({ schoolId: new ObjectId(decoded.schoolId) })
        .toArray()
      const groupIds = groups.map((g) => g._id)
      matchFilter.groupId = { $in: groupIds }
    }

    if (schoolId) {
      const groups = await db
        .collection("groups")
        .find({ schoolId: new ObjectId(schoolId) })
        .toArray()
      const groupIds = groups.map((g) => g._id)
      matchFilter.groupId = { $in: groupIds }
    }

    if (groupId) {
      matchFilter.groupId = new ObjectId(groupId)
    }

    if (startDate && endDate) {
      matchFilter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      }
    }

    // Generate comprehensive attendance report
    const reportData = await db
      .collection("attendance")
      .aggregate([
        { $match: matchFilter },
        {
          $lookup: {
            from: "students",
            localField: "studentId",
            foreignField: "_id",
            as: "student",
          },
        },
        {
          $lookup: {
            from: "groups",
            localField: "groupId",
            foreignField: "_id",
            as: "group",
          },
        },
        {
          $lookup: {
            from: "schools",
            localField: "group.schoolId",
            foreignField: "_id",
            as: "school",
          },
        },
        { $unwind: "$student" },
        { $unwind: "$group" },
        { $unwind: "$school" },
        {
          $group: {
            _id: {
              studentId: "$student._id",
              studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
              groupId: "$group._id",
              groupName: "$group.name",
              schoolName: "$school.name",
            },
            totalSessions: { $sum: 1 },
            presentSessions: {
              $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] },
            },
            absentSessions: {
              $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] },
            },
          },
        },
        {
          $project: {
            studentId: "$_id.studentId",
            studentName: "$_id.studentName",
            groupId: "$_id.groupId",
            groupName: "$_id.groupName",
            schoolName: "$_id.schoolName",
            totalSessions: 1,
            presentSessions: 1,
            absentSessions: 1,
            attendanceRate: {
              $round: [{ $multiply: [{ $divide: ["$presentSessions", "$totalSessions"] }, 100] }, 1],
            },
          },
        },
        { $sort: { attendanceRate: -1 } },
      ])
      .toArray()

    // Calculate summary statistics
    const summary = {
      totalStudents: reportData.length,
      averageAttendanceRate:
        reportData.length > 0
          ? Math.round(reportData.reduce((sum, item) => sum + item.attendanceRate, 0) / reportData.length)
          : 0,
      totalSessions: reportData.reduce((sum, item) => sum + item.totalSessions, 0),
      totalPresentSessions: reportData.reduce((sum, item) => sum + item.presentSessions, 0),
    }

    return NextResponse.json({
      summary,
      data: reportData,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[v0] Attendance report error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
