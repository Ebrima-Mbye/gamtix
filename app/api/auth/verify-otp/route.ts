import { NextRequest, NextResponse } from "next/server"
import { getSession, verifyOTP } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { code, type } = body

    if (!code || !type) {
      return NextResponse.json(
        { error: "Code and type are required" },
        { status: 400 }
      )
    }

    const isValid = await verifyOTP(session.user_id, code, type)

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid or expired code" },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("OTP verification error:", error)
    return NextResponse.json(
      { error: "Verification failed" },
      { status: 500 }
    )
  }
}
