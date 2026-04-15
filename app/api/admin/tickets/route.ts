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

    const tickets = await sql`
      SELECT 
        t.id,
        t.ticket_number,
        t.status,
        t.purchased_at,
        e.title as event_title,
        u.name as buyer_name,
        tc.name as category_name,
        tc.price
      FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN users u ON t.user_id = u.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      ORDER BY t.purchased_at DESC
      LIMIT 100
    `

    return NextResponse.json({ tickets })
  } catch (error) {
    console.error("Fetch admin tickets error:", error)
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 }
    )
  }
}
