import bcrypt from "bcryptjs"
import * as jwt from "jsonwebtoken"
import { randomBytes } from "crypto"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(user: any): string {
  const payload = {
    userId: user._id,
    email: user.email,
    role: user.role,
    schoolId: user.schoolId,
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    throw new Error("Invalid token")
  }
}

export function generateQRCode(): string {
  // Generate a unique QR code identifier using crypto.randomBytes
  const randomId = randomBytes(16).toString("hex")
  const timestamp = Date.now()

  // Create a unique QR code string combining random ID and timestamp
  return `QR_${randomId}_${timestamp}`
}
