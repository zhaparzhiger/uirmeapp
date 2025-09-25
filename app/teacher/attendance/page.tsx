"use client"

import { useEffect } from "react"
import { AttendanceJournal } from "@/components/attendance/attendance-journal"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function TeacherAttendancePage() {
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
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Журнал посещаемости</h1>
          <p className="text-muted-foreground">Управляйте посещаемостью ваших групп</p>
        </div>

        <AttendanceJournal />
      </div>
    </div>
  )
}
