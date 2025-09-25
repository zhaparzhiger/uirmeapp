"use client"

import { useEffect } from "react"
import { QRScanner } from "@/components/qr/qr-scanner"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function TeacherDashboard() {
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
    <div className="min-h-screen bg-background grid-bg p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Кабинет тренера</h1>
          <p className="text-muted-foreground">
            Добро пожаловать, {user.firstName} {user.lastName}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <QRScanner />
          </div>

          <div className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Мои группы</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Футбол (старшая группа)</span>
                  <span className="text-sm text-muted-foreground">15 учеников</span>
                </div>
                <div className="flex justify-between">
                  <span>Футбол (младшая группа)</span>
                  <span className="text-sm text-muted-foreground">12 учеников</span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Сегодняшние занятия</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>14:00 - Футбол (старшая)</span>
                  <span className="text-green-500">12/15 присутствуют</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>16:00 - Футбол (младшая)</span>
                  <span className="text-muted-foreground">Ожидается</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
