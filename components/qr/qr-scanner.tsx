"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Scan, MapPin, CheckCircle } from "lucide-react"

interface Group {
  _id: string
  name: string
  type: string
}

export function QRScanner() {
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroup, setSelectedGroup] = useState("")
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [locationError, setLocationError] = useState("")

  useEffect(() => {
    fetchGroups()
    getCurrentLocation()
  }, [])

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

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Геолокация не поддерживается")
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocationError("")
      },
      (error) => {
        setLocationError("Не удалось получить геолокацию")
        console.error("[v0] Geolocation error:", error)
      },
    )
  }

  const startScanning = () => {
    if (!selectedGroup) {
      setError("Выберите группу")
      return
    }

    if (!location) {
      setError("Геолокация обязательна для сканирования")
      return
    }

    setScanning(true)
    setError("")
    setSuccess("")

    // Simulate QR code scanning (in real app would use camera)
    // For demo purposes, we'll show a prompt
    const qrCode = prompt("Введите данные QR-кода (для демо):")

    if (qrCode) {
      scanQRCode(qrCode)
    } else {
      setScanning(false)
    }
  }

  const scanQRCode = async (qrCode: string) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/qr/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          qrCode,
          groupId: selectedGroup,
          location,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(`Посещаемость отмечена для ${data.student.name}`)
      } else {
        setError(data.error || "Ошибка сканирования")
      }
    } catch (error) {
      console.error("[v0] QR scan error:", error)
      setError("Ошибка сканирования QR-кода")
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Scan className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>Сканер QR-кодов</CardTitle>
          <CardDescription>Отметьте посещаемость учеников</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Выберите группу</label>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите группу" />
              </SelectTrigger>
              <SelectContent>
                {groups.map((group) => (
                  <SelectItem key={group._id} value={group._id}>
                    {group.name} ({group.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2 text-sm">
            <MapPin className="h-4 w-4" />
            <span>
              {location
                ? `Геолокация: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
                : locationError || "Получение геолокации..."}
            </span>
          </div>

          {locationError && (
            <Button onClick={getCurrentLocation} variant="outline" size="sm" className="w-full bg-transparent">
              <MapPin className="h-4 w-4 mr-2" />
              Получить геолокацию
            </Button>
          )}

          <Button onClick={startScanning} disabled={scanning || !location || !selectedGroup} className="w-full">
            {scanning ? (
              <>
                <Scan className="h-4 w-4 mr-2 animate-pulse" />
                Сканирование...
              </>
            ) : (
              <>
                <Scan className="h-4 w-4 mr-2" />
                Начать сканирование
              </>
            )}
          </Button>

          <div className="text-xs text-muted-foreground text-center">
            Для сканирования QR-кода необходимо разрешение на использование геолокации
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
