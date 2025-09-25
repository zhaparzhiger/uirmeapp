"use client"

import { useEffect } from "react"
import { AdminSidebar } from "@/components/admin/sidebar"
import { AttendanceAnalytics } from "@/components/reports/attendance-analytics"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function AdminReportsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || !["regional_admin", "district_admin", "school_admin"].includes(user.role))) {
      router.push("/login")
      return
    }
  }, [user, loading, router])

  if (loading || !user) {
    return <div className="flex justify-center items-center min-h-screen">Загрузка...</div>
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar userRole={user.role} />

      <main className="flex-1 md:ml-64 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Отчеты и аналитика</h1>
            <p className="text-muted-foreground">Анализ посещаемости и статистика по школам</p>
          </div>

          <AttendanceAnalytics />
        </div>
      </main>
    </div>
  )
}
