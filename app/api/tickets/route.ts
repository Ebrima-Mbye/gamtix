import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    let tickets
    if (status && status !== "all") {
      tickets = await sql`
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
        WHERE t.user_id = ${user.id}::uuid AND t.status = ${status}
        ORDER BY e.event_date ASC
      `
    } else {
      tickets = await sql`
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
        WHERE t.user_id = ${user.id}::uuid
        ORDER BY e.event_date ASC
      `
    }

    return NextResponse.json({ tickets })
  } catch (error) {
    console.error("Fetch tickets error:", error)
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 }
    )
  }
}
