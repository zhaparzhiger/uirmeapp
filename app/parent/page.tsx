"use client"

import { useEffect } from "react"
import { QRGenerator } from "@/components/qr/qr-generator"
import { StudentAttendance } from "@/components/attendance/student-attendance"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function ParentDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "parent")) {
      router.push("/login")
      return
    }
  }, [user, loading, router])

  if (loading || !user) {
    return <div className="flex justify-center items-center min-h-screen">Загрузка...</div>
  }

  return (
    <div className="min-h-screen bg-background grid-bg p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Личный кабинет родителя</h1>
          <p className="text-muted-foreground">
            Добро пожаловать, {user.firstName} {user.lastName}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold mb-4">QR-код ученика</h2>
            <QRGenerator />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Посещаемость</h2>
            <StudentAttendance />
          </div>
        </div>
      </div>
    </div>
  )
}
