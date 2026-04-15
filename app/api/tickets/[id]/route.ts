import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const tickets = await sql`
      SELECT 
        t.id,
        t.ticket_number,
        t.ticket_id,
        t.status,
        t.qr_code_data,
        t.purchased_at,
        t.used_at,
        e.id as event_id,
        e.title as event_title,
        e.venue,
        e.location,
        e.event_date,
        e.image_url,
        tc.name as category_name,
        tc.price
      FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE t.id = ${id}::uuid AND t.user_id = ${user.id}::uuid
    `

    if (tickets.length === 0) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 })
    }

    return NextResponse.json({ ticket: tickets[0] })
  } catch (error) {
    console.error("Fetch ticket error:", error)
    return NextResponse.json(
      { error: "Failed to fetch ticket" },
      { status: 500 }
    )
  }
}
