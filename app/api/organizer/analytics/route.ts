import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get sales by event
    const salesByEvent = await sql`
      SELECT 
        e.id,
        e.title,
        COUNT(t.id) as tickets_sold,
        COALESCE(SUM(tc.price), 0) as revenue
      FROM events e
      LEFT JOIN tickets t ON t.event_id = e.id
      LEFT JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE e.organizer_id = ${user.id}::uuid
      GROUP BY e.id
      ORDER BY revenue DESC
      LIMIT 10
    `

    // Get recent sales
    const recentSales = await sql`
      SELECT 
        t.id,
        e.title as event_title,
        u.name as buyer_name,
        tc.name as category_name,
        tc.price,
        t.purchased_at
      FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN users u ON t.user_id = u.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE e.organizer_id = ${user.id}::uuid
      ORDER BY t.purchased_at DESC
      LIMIT 10
    `

    // Get totals
    const totalsResult = await sql`
      SELECT 
        COUNT(t.id) as total_tickets,
        COALESCE(SUM(tc.price), 0) as total_revenue
      FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE e.organizer_id = ${user.id}::uuid
    `

    return NextResponse.json({
      salesByEvent,
      recentSales,
      totalRevenue: parseFloat(totalsResult[0].total_revenue),
      totalTickets: parseInt(totalsResult[0].total_tickets),
    })
  } catch (error) {
    console.error("Fetch analytics error:", error)
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    )
  }
}
