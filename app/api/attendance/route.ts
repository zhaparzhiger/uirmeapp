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
    if (!decoded) {
      return NextResponse.json({ error: "Недействительный токен" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const groupId = searchParams.get("groupId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const studentId = searchParams.get("studentId")

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Build filter based on user role and parameters
    const filter: any = {}

    if (decoded.role === "teacher") {
      filter.teacherId = new ObjectId(decoded.userId)
    } else if (decoded.role === "parent") {
      // Find student by parent ID
      const student = await db.collection("students").findOne({ parentId: new ObjectId(decoded.userId) })
      if (student) {
        filter.studentId = student._id
      }
    } else if (decoded.role === "school_admin" && decoded.schoolId) {
      // Filter by school
      const groups = await db
        .collection("groups")
        .find({ schoolId: new ObjectId(decoded.schoolId) })
        .toArray()
      const groupIds = groups.map((g) => g._id)
      filter.groupId = { $in: groupIds }
    }

    if (groupId) {
      filter.groupId = new ObjectId(groupId)
    }

    if (studentId) {
      filter.studentId = new ObjectId(studentId)
    }

    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      }
    }

    // Get attendance records with populated data
    const attendance = await db
      .collection("attendance")
      .aggregate([
        { $match: filter },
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
            from: "users",
            localField: "teacherId",
            foreignField: "_id",
            as: "teacher",
          },
        },
        { $unwind: "$student" },
        { $unwind: "$group" },
        { $unwind: "$teacher" },
        {
          $project: {
            date: 1,
            status: 1,
            absenceReason: 1,
            absenceFile: 1,
            location: 1,
            scannedAt: 1,
            student: {
              _id: 1,
              firstName: 1,
              lastName: 1,
            },
            group: {
              _id: 1,
              name: 1,
              type: 1,
            },
            teacher: {
              _id: 1,
              firstName: 1,
              lastName: 1,
            },
          },
        },
        { $sort: { date: -1 } },
      ])
      .toArray()

    return NextResponse.json({ attendance })
  } catch (error) {
    console.error("[v0] Attendance fetch error:", error)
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
    if (!decoded || decoded.role !== "teacher") {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 })
    }

    const { studentId, groupId, status, absenceReason, absenceFile } = await request.json()

    if (!studentId || !groupId || !status) {
      return NextResponse.json({ error: "Обязательные поля не заполнены" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Verify teacher has access to this group
    const group = await db.collection("groups").findOne({
      _id: new ObjectId(groupId),
      teacherId: new ObjectId(decoded.userId),
    })

    if (!group) {
      return NextResponse.json({ error: "Нет доступа к этой группе" }, { status: 403 })
    }

    // Check if attendance already recorded today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const existingAttendance = await db.collection("attendance").findOne({
      studentId: new ObjectId(studentId),
      groupId: new ObjectId(groupId),
      date: { $gte: today, $lt: tomorrow },
    })

    if (existingAttendance) {
      // Update existing record
      await db.collection("attendance").updateOne(
        { _id: existingAttendance._id },
        {
          $set: {
            status,
            absenceReason: status === "absent" ? absenceReason : null,
            absenceFile: status === "absent" ? absenceFile : null,
            updatedAt: new Date(),
          },
        },
      )
    } else {
      // Create new record
      const attendanceRecord = {
        studentId: new ObjectId(studentId),
        groupId: new ObjectId(groupId),
        teacherId: new ObjectId(decoded.userId),
        date: new Date(),
        status,
        absenceReason: status === "absent" ? absenceReason : null,
        absenceFile: status === "absent" ? absenceFile : null,
        createdAt: new Date(),
      }

      await db.collection("attendance").insertOne(attendanceRecord)
    }

    return NextResponse.json({ message: "Посещаемость успешно записана" })
  } catch (error) {
    console.error("[v0] Attendance record error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
