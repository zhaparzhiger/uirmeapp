"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Download, FileText, TrendingUp, Users, Calendar } from "lucide-react"

interface ReportData {
  summary: {
    totalStudents: number
    averageAttendanceRate: number
    totalSessions: number
    totalPresentSessions: number
  }
  data: Array<{
    studentId: string
    studentName: string
    groupName: string
    schoolName: string
    totalSessions: number
    presentSessions: number
    absentSessions: number
    attendanceRate: number
  }>
  generatedAt: string
}

export function AttendanceAnalytics() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    schoolId: "",
    groupId: "",
  })

  useEffect(() => {
    generateReport()
  }, [])

  const generateReport = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const params = new URLSearchParams()

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })

      const response = await fetch(`/api/reports/attendance?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setReportData(data)
      }
    } catch (error) {
      console.error("[v0] Generate report error:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (format: "excel" | "pdf") => {
    setExporting(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/reports/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          format,
          ...filters,
        }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `attendance-report.${format === "excel" ? "csv" : "html"}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("[v0] Export error:", error)
    } finally {
      setExporting(false)
    }
  }

  // Prepare chart data
  const chartData = reportData?.data.slice(0, 10).map((item) => ({
    name: item.studentName.split(" ")[0], // First name only for chart
    rate: item.attendanceRate,
  }))

  const pieData = [
    {
      name: "Присутствовали",
      value: reportData?.summary.totalPresentSessions || 0,
      color: "#22c55e",
    },
    {
      name: "Отсутствовали",
      value: (reportData?.summary.totalSessions || 0) - (reportData?.summary.totalPresentSessions || 0),
      color: "#ef4444",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Фильтры отчета</CardTitle>
          <CardDescription>Настройте параметры для генерации отчета</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <Label htmlFor="startDate">С даты</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="endDate">По дату</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 flex items-end space-x-2">
              <Button onClick={generateReport} disabled={loading} className="flex-1">
                {loading ? "Генерация..." : "Сгенерировать отчет"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {reportData && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Всего учеников</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportData.summary.totalStudents}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Средняя посещаемость</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportData.summary.averageAttendanceRate}%</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Всего занятий</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportData.summary.totalSessions}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Посещено</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">{reportData.summary.totalPresentSessions}</div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Топ-10 учеников по посещаемости</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}%`, "Посещаемость"]} />
                    <Bar dataKey="rate" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Общая статистика</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Export Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>Экспорт отчета</CardTitle>
              <CardDescription>Скачайте отчет в удобном формате</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4">
                <Button onClick={() => exportReport("excel")} disabled={exporting} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Скачать Excel
                </Button>
                <Button onClick={() => exportReport("pdf")} disabled={exporting} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Скачать PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Data Table */}
          <Card>
            <CardHeader>
              <CardTitle>Детальные данные</CardTitle>
              <CardDescription>Подробная информация по каждому ученику</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData.data.map((item) => (
                  <div key={item.studentId} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{item.studentName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {item.groupName} • {item.schoolName}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={item.attendanceRate >= 80 ? "default" : "destructive"}>
                        {item.attendanceRate}%
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.presentSessions}/{item.totalSessions} занятий
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
