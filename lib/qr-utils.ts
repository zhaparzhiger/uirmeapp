export function generateQRCodeData(studentId: string, timestamp: number): string {
  // Create a secure QR code data string
  const data = {
    studentId,
    timestamp,
    hash: btoa(`${studentId}-${timestamp}-${process.env.QR_SECRET || "default-secret"}`),
  }
  return JSON.stringify(data)
}

export function validateQRCodeData(qrData: string): { valid: boolean; studentId?: string; error?: string } {
  try {
    const data = JSON.parse(qrData)

    if (!data.studentId || !data.timestamp || !data.hash) {
      return { valid: false, error: "Неверный формат QR-кода" }
    }

    // Check if QR code is not too old (24 hours)
    const now = Date.now()
    const qrAge = now - data.timestamp
    const maxAge = 24 * 60 * 60 * 1000 // 24 hours

    if (qrAge > maxAge) {
      return { valid: false, error: "QR-код устарел" }
    }

    // Validate hash
    const expectedHash = btoa(`${data.studentId}-${data.timestamp}-${process.env.QR_SECRET || "default-secret"}`)
    if (data.hash !== expectedHash) {
      return { valid: false, error: "Недействительный QR-код" }
    }

    return { valid: true, studentId: data.studentId }
  } catch (error) {
    return { valid: false, error: "Ошибка чтения QR-кода" }
  }
}
