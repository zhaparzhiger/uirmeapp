"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { QrCode, RefreshCw, Download, Share } from "lucide-react"

export function QRGenerator() {
  const [qrCode, setQrCode] = useState("")
  const [studentName, setStudentName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const generateQR = async () => {
    setLoading(true)
    setError("")

    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/qr/generate", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        setQrCode(data.qrCode)
        setStudentName(data.studentName)
      } else {
        setError(data.error || "Ошибка генерации QR-кода")
      }
    } catch (error) {
      console.error("[v0] QR generation error:", error)
      setError("Ошибка генерации QR-кода")
    } finally {
      setLoading(false)
    }
  }

  const downloadQR = () => {
    if (!qrCode) return

    // Create QR code as data URL (simplified - in real app would use QR library)
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = 200
    canvas.height = 200
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, 200, 200)
    ctx.fillStyle = "#000000"
    ctx.font = "12px monospace"
    ctx.fillText("QR Code", 10, 20)
    ctx.fillText(qrCode.substring(0, 20) + "...", 10, 40)

    const link = document.createElement("a")
    link.download = `qr-code-${studentName}.png`
    link.href = canvas.toDataURL()
    link.click()
  }

  const shareQR = async () => {
    if (!qrCode) return

    if (navigator.share) {
      try {
        await navigator.share({
          title: `QR-код для ${studentName}`,
          text: qrCode,
        })
      } catch (error) {
        console.error("[v0] Share error:", error)
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(qrCode)
      alert("QR-код скопирован в буфер обмена")
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
            <QrCode className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>QR-код ученика</CardTitle>
          <CardDescription>Сгенерируйте или обновите QR-код для отметки посещаемости</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!qrCode ? (
            <Button onClick={generateQR} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Генерация...
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4 mr-2" />
                  Сгенерировать QR-код
                </>
              )}
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-6 text-center">
                <div className="w-32 h-32 bg-white border-2 border-dashed border-border rounded-lg mx-auto flex items-center justify-center mb-4">
                  <QrCode className="h-16 w-16 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">{studentName}</p>
                <p className="text-xs text-muted-foreground mt-1">QR-код для посещаемости</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={downloadQR}>
                  <Download className="h-4 w-4 mr-2" />
                  Скачать
                </Button>
                <Button variant="outline" onClick={shareQR}>
                  <Share className="h-4 w-4 mr-2" />
                  Поделиться
                </Button>
              </div>

              <Button onClick={generateQR} disabled={loading} variant="outline" className="w-full bg-transparent">
                <RefreshCw className="h-4 w-4 mr-2" />
                Обновить QR-код
              </Button>

              <div className="text-xs text-muted-foreground text-center">
                QR-код действителен 24 часа. Обновляется автоматически каждый месяц.
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
