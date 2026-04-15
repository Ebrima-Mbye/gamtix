import { NextRequest, NextResponse } from "next/server"
import { createUser, findUserByEmail, findUserByPhone, createOTP, createSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, phone, password, fullName, role } = body

    // Validation
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    if (!fullName || fullName.trim().length < 2) {
      return NextResponse.json(
        { error: "Full name is required" },
        { status: 400 }
      )
    }

    if (!email && !phone) {
      return NextResponse.json(
        { error: "Email or phone is required" },
        { status: 400 }
      )
    }

    // Check if user exists
    if (email) {
      const existingUser = await findUserByEmail(email)
      if (existingUser) {
        return NextResponse.json(
          { error: "Email already registered" },
          { status: 400 }
        )
      }
    }

    if (phone) {
      const existingUser = await findUserByPhone(phone)
      if (existingUser) {
        return NextResponse.json(
          { error: "Phone number already registered" },
          { status: 400 }
        )
      }
    }

    // Create user
    const user = await createUser({
      email: email || undefined,
      phone: phone || undefined,
      password,
      fullName: fullName.trim(),
      role: role || "attendee",
    })

    // Generate OTP for verification
    const otpType = email ? "email" : "phone"
    const otp = await createOTP(user.id, otpType)

    // In production, send OTP via email/SMS
    // For now, we log it (simulated)
    console.log(`[OTP] Verification code for ${email || phone}: ${otp}`)

    // Create session
    await createSession(user.id)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        fullName: user.full_name,
        role: user.role,
      },
      requiresVerification: true,
      otp: process.env.NODE_ENV === "development" ? otp : undefined, // Only expose in dev
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    )
  }
}
