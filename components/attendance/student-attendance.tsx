"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, FileText } from "lucide-react"

interface AttendanceRecord {
  _id: string
  date: string
  status: "present" | "absent"
  absenceReason?: string
  location?: { lat: number; lng: number }
  scannedAt?: string
  group: {
    _id: string
    name: string
    type: string
  }
  teacher: {
    _id: string
    firstName: string
    lastName: string
  }
}

export function StudentAttendance() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalSessions: 0,
    presentSessions: 0,
    attendanceRate: 0,
  })

  useEffect(() => {
    fetchAttendance()
  }, [])

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/attendance", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAttendance(data.attendance)

        // Calculate stats
        const total = data.attendance.length
        const present = data.attendance.filter((r: AttendanceRecord) => r.status === "present").length
        const rate = total > 0 ? Math.round((present / total) * 100) : 0

        setStats({
          totalSessions: total,
          presentSessions: present,
          attendanceRate: rate,
        })
      }
    } catch (error) {
      console.error("[v0] Fetch attendance error:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return <div className="flex justify-center p-8">Загрузка...</div>
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Всего занятий</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSessions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Посещено</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.presentSessions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Посещаемость</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.attendanceRate}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Records */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">История посещений</h3>

        {attendance.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Нет записей</h3>
              <p className="text-muted-foreground text-center">История посещений появится после первых занятий</p>
            </CardContent>
          </Card>
        ) : (
          attendance.map((record) => (
            <Card key={record._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{record.group.name}</CardTitle>
                    <CardDescription>
                      {record.teacher.firstName} {record.teacher.lastName} • {formatDate(record.date)}
                    </CardDescription>
                  </div>
                  <Badge variant={record.status === "present" ? "default" : "destructive"}>
                    {record.status === "present" ? "Присутствовал" : "Отсутствовал"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {record.location && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>
                        Место: {record.location.lat.toFixed(4)}, {record.location.lng.toFixed(4)}
                      </span>
                    </div>
                  )}

                  {record.scannedAt && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Отмечено: {formatDate(record.scannedAt)}</span>
                    </div>
                  )}

                  {record.absenceReason && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-medium mb-1">Причина отсутствия:</p>
                      <p className="text-sm">{record.absenceReason}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
