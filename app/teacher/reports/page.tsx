"use client"

import { useEffect } from "react"
import { AttendanceAnalytics } from "@/components/reports/attendance-analytics"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function TeacherReportsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "teacher")) {
      router.push("/login")
      return
    }
  }, [user, loading, router])

  if (loading || !user) {
    return <div className="flex justify-center items-center min-h-screen">Загрузка...</div>
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Отчеты по группам</h1>
          <p className="text-muted-foreground">Аналитика посещаемости ваших групп</p>
        </div>

        <AttendanceAnalytics />
      </div>
    </div>
  )
}
