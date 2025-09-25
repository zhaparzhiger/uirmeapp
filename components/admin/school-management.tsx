"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, MapPin } from "lucide-react"
import SchoolIcon from "lucide-react"

interface SchoolData {
  _id: string
  name: string
  bin: string
  address: string
  city: string
  district: string
  region: string
}

export function SchoolManagement() {
  const [schools, setSchools] = useState<SchoolData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    bin: "",
    address: "",
    city: "",
    district: "",
    region: "",
  })

  useEffect(() => {
    fetchSchools()
  }, [])

  const fetchSchools = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/schools", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setSchools(data.schools)
      } else {
        setError("Ошибка загрузки школ")
      }
    } catch (error) {
      console.error("[v0] Fetch schools error:", error)
      setError("Ошибка загрузки школ")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/schools", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        setSchools([...schools, data.school])
        setIsDialogOpen(false)
        setFormData({
          name: "",
          bin: "",
          address: "",
          city: "",
          district: "",
          region: "",
        })
      } else {
        setError(data.error || "Ошибка создания школы")
      }
    } catch (error) {
      console.error("[v0] Create school error:", error)
      setError("Ошибка создания школы")
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8">Загрузка...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Управление школами</h2>
          <p className="text-muted-foreground">Добавляйте и управляйте школами в системе</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Добавить школу
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Добавить новую школу</DialogTitle>
              <DialogDescription>Заполните информацию о школе</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Название школы*</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Школа №1"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bin">БИН*</Label>
                <Input
                  id="bin"
                  value={formData.bin}
                  onChange={(e) => setFormData({ ...formData, bin: e.target.value })}
                  placeholder="123456789012"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Адрес*</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="ул. Школьная, 1"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Город*</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Павлодар"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">Район*</Label>
                  <Input
                    id="district"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="Центральный"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="region">Область*</Label>
                <Input
                  id="region"
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  placeholder="Павлодарская область"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Отмена
                </Button>
                <Button type="submit">Создать</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {schools.map((school) => (
          <Card key={school._id}>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <SchoolIcon className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">{school.name}</CardTitle>
              </div>
              <CardDescription>БИН: {school.bin}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{school.address}</span>
                </div>
                <div className="text-muted-foreground">
                  {school.city}, {school.district}
                </div>
                <div className="text-muted-foreground">{school.region}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {schools.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <SchoolIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Нет школ</h3>
            <p className="text-muted-foreground text-center mb-4">Добавьте первую школу для начала работы</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Добавить школу
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
