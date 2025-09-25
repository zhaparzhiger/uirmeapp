"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Calendar, FileText, MapPin } from "lucide-react"

interface AttendanceRecord {
  _id: string
  date: string
  status: "present" | "absent"
  absenceReason?: string
  absenceFile?: string
  location?: { lat: number; lng: number }
  scannedAt?: string
  student: {
    _id: string
    firstName: string
    lastName: string
  }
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

interface Group {
  _id: string
  name: string
  type: string
  studentCount: number
}

export function AttendanceJournal() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroup, setSelectedGroup] = useState("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [loading, setLoading] = useState(true)
  const [absenceReason, setAbsenceReason] = useState("")
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null)

  useEffect(() => {
    fetchGroups()
    fetchAttendance()
  }, [])

  useEffect(() => {
    if (selectedGroup !== "all" || startDate || endDate) {
      fetchAttendance()
    }
  }, [selectedGroup, startDate, endDate])

  const fetchGroups = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/teacher/groups", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setGroups(data.groups)
      }
    } catch (error) {
      console.error("[v0] Fetch groups error:", error)
    }
  }

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      const params = new URLSearchParams()

      if (selectedGroup !== "all") params.append("groupId", selectedGroup)
      if (startDate) params.append("startDate", startDate)
      if (endDate) params.append("endDate", endDate)

      const response = await fetch(`/api/attendance?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAttendance(data.attendance)
      }
    } catch (error) {
      console.error("[v0] Fetch attendance error:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateAttendance = async (recordId: string, status: "present" | "absent", reason?: string) => {
    try {
      const token = localStorage.getItem("token")
      const record = attendance.find((r) => r._id === recordId)
      if (!record) return

      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          studentId: record.student._id,
          groupId: record.group._id,
          status,
          absenceReason: reason,
        }),
      })

      if (response.ok) {
        fetchAttendance() // Refresh data
      }
    } catch (error) {
      console.error("[v0] Update attendance error:", error)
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Label htmlFor="group">Группа</Label>
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
            <SelectTrigger>
              <SelectValue placeholder="Все группы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все группы</SelectItem>
              {groups.map((group) => (
                <SelectItem key={group._id} value={group._id}>
                  {group.name} ({group.type})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="startDate">С даты</Label>
          <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="endDate">По дату</Label>
          <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-8">Загрузка...</div>
      ) : (
        <div className="space-y-4">
          {attendance.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Нет записей</h3>
                <p className="text-muted-foreground text-center">
                  Записи о посещаемости появятся после отметки учеников
                </p>
              </CardContent>
            </Card>
          ) : (
            attendance.map((record) => (
              <Card key={record._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {record.student.firstName} {record.student.lastName}
                      </CardTitle>
                      <CardDescription>
                        {record.group.name} • {formatDate(record.date)}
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
                          Геолокация: {record.location.lat.toFixed(4)}, {record.location.lng.toFixed(4)}
                        </span>
                      </div>
                    )}

                    {record.scannedAt && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Отсканировано: {formatDate(record.scannedAt)}</span>
                      </div>
                    )}

                    {record.absenceReason && (
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-1">Причина отсутствия:</p>
                        <p className="text-sm">{record.absenceReason}</p>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant={record.status === "present" ? "default" : "outline"}
                        onClick={() => updateAttendance(record._id, "present")}
                      >
                        Присутствовал
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant={record.status === "absent" ? "destructive" : "outline"}
                            onClick={() => setSelectedRecord(record)}
                          >
                            Отсутствовал
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Отметить отсутствие</DialogTitle>
                            <DialogDescription>
                              {record.student.firstName} {record.student.lastName} - {record.group.name}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="reason">Причина отсутствия</Label>
                              <Textarea
                                id="reason"
                                value={absenceReason}
                                onChange={(e) => setAbsenceReason(e.target.value)}
                                placeholder="Укажите причину отсутствия..."
                              />
                            </div>
                            <div className="flex justify-end space-x-2">
                              <Button
                                onClick={() => {
                                  updateAttendance(record._id, "absent", absenceReason)
                                  setAbsenceReason("")
                                }}
                              >
                                Сохранить
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}
