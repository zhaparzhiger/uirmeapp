"use client"

import { useEffect, useState } from "react"
import { AdminSidebar } from "@/components/admin/sidebar"
import { StatsCards } from "@/components/admin/stats-cards"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

interface Stats {
  totalStudents: number
  totalSchools: number
  totalTeachers: number
  attendanceRate: number
}

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalSchools: 0,
    totalTeachers: 0,
    attendanceRate: 0,
  })
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    if (!loading && (!user || !["regional_admin", "district_admin", "school_admin"].includes(user.role))) {
      router.push("/login")
      return
    }

    if (user) {
      fetchStats()
    }
  }, [user, loading, router])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("[v0] Fetch stats error:", error)
    } finally {
      setStatsLoading(false)
    }
  }

  if (loading || !user) {
    return <div className="flex justify-center items-center min-h-screen">Загрузка...</div>
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar userRole={user.role} />

      <main className="flex-1 md:ml-64 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Панель администратора</h1>
            <p className="text-muted-foreground">
              Добро пожаловать, {user.firstName} {user.lastName}
            </p>
          </div>

          {statsLoading ? (
            <div className="flex justify-center p-8">Загрузка статистики...</div>
          ) : (
            <StatsCards stats={stats} />
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Последние действия</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span>Новый ученик зарегистрирован</span>
                  <span className="text-muted-foreground">2 мин назад</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Отчет по посещаемости создан</span>
                  <span className="text-muted-foreground">15 мин назад</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Новая группа добавлена</span>
                  <span className="text-muted-foreground">1 час назад</span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Быстрые действия</h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  Создать новую группу
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  Добавить пользователя
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  Сгенерировать отчет
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
