import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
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

    const { format, startDate, endDate, schoolId, groupId } = await request.json()

    if (!format || !["excel", "pdf"].includes(format)) {
      return NextResponse.json({ error: "Неверный формат экспорта" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("uirme_attendance")

    // Build filter (same as in attendance report)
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

    // Get detailed attendance data for export
    const exportData = await db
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
        { $unwind: "$school" },
        { $unwind: "$teacher" },
        {
          $project: {
            date: { $dateToString: { format: "%d.%m.%Y %H:%M", date: "$date" } },
            studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
            groupName: "$group.name",
            groupType: "$group.type",
            schoolName: "$school.name",
            teacherName: { $concat: ["$teacher.firstName", " ", "$teacher.lastName"] },
            status: { $cond: [{ $eq: ["$status", "present"] }, "Присутствовал", "Отсутствовал"] },
            absenceReason: { $ifNull: ["$absenceReason", ""] },
            location: {
              $cond: [
                { $ne: ["$location", null] },
                { $concat: [{ $toString: "$location.lat" }, ", ", { $toString: "$location.lng" }] },
                "",
              ],
            },
          },
        },
        { $sort: { date: -1 } },
      ])
      .toArray()

    if (format === "excel") {
      // Generate CSV format (simplified Excel)
      const headers = [
        "Дата",
        "Ученик",
        "Группа",
        "Тип",
        "Школа",
        "Тренер",
        "Статус",
        "Причина отсутствия",
        "Геолокация",
      ]

      const csvContent = [
        headers.join(","),
        ...exportData.map((row) =>
          [
            row.date,
            row.studentName,
            row.groupName,
            row.groupType,
            row.schoolName,
            row.teacherName,
            row.status,
            row.absenceReason,
            row.location,
          ]
            .map((field) => `"${field}"`)
            .join(","),
        ),
      ].join("\n")

      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="attendance-report-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      })
    } else if (format === "pdf") {
      // Generate simple HTML for PDF (in real app would use PDF library)
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Отчет по посещаемости</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            h1 { color: #333; }
          </style>
        </head>
        <body>
          <h1>Отчет по посещаемости</h1>
          <p>Сгенерирован: ${new Date().toLocaleDateString("ru-RU")}</p>
          <table>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Ученик</th>
                <th>Группа</th>
                <th>Школа</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              ${exportData
                .map(
                  (row) => `
                <tr>
                  <td>${row.date}</td>
                  <td>${row.studentName}</td>
                  <td>${row.groupName}</td>
                  <td>${row.schoolName}</td>
                  <td>${row.status}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
        </body>
        </html>
      `

      return new NextResponse(htmlContent, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Disposition": `attachment; filename="attendance-report-${new Date().toISOString().split("T")[0]}.html"`,
        },
      })
    }

    return NextResponse.json({ error: "Неподдерживаемый формат" }, { status: 400 })
  } catch (error) {
    console.error("[v0] Export error:", error)
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 })
  }
}
