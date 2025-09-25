"use client"

import { useEffect } from "react"
import { AdminSidebar } from "@/components/admin/sidebar"
import { SchoolManagement } from "@/components/admin/school-management"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

export default function AdminSchoolsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || !["regional_admin", "district_admin"].includes(user.role))) {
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
        <div className="max-w-7xl mx-auto">
          <SchoolManagement />
        </div>
      </main>
    </div>
  )
}
