import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const events = await sql`
      SELECT 
        e.*,
        u.name as organizer_name,
        COUNT(t.id) as tickets_sold
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      LEFT JOIN tickets t ON t.event_id = e.id
      GROUP BY e.id, u.name
      ORDER BY e.created_at DESC
    `

    return NextResponse.json({ events })
  } catch (error) {
    console.error("Fetch admin events error:", error)
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    )
  }
}
