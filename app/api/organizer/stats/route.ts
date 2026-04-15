import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { useMockData, mockStats } from "@/lib/mock-data";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock stats
    if (useMockData()) {
      return NextResponse.json(mockStats.organizer);
    }

    // Get total events
    const eventsResult = await sql`
      SELECT COUNT(*) as count FROM events WHERE organizer_id = ${user.id}::uuid
    `;
    const totalEvents = parseInt(eventsResult[0].count);

    // Get active events (published and upcoming)
    const activeEventsResult = await sql`
      SELECT COUNT(*) as count FROM events 
      WHERE organizer_id = ${user.id}::uuid 
      AND is_published = true 
      AND event_date > NOW()
    `;
    const activeEvents = parseInt(activeEventsResult[0].count);

    // Get total tickets sold
    const ticketsResult = await sql`
      SELECT COUNT(*) as count FROM tickets t
      JOIN events e ON t.event_id = e.id
      WHERE e.organizer_id = ${user.id}::uuid
    `;
    const totalTicketsSold = parseInt(ticketsResult[0].count);

    // Get total revenue
    const revenueResult = await sql`
      SELECT COALESCE(SUM(tc.price), 0) as total FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE e.organizer_id = ${user.id}::uuid
    `;
    const totalRevenue = parseFloat(revenueResult[0].total);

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
      LIMIT 5
    `;

    return NextResponse.json({
      totalEvents,
      activeEvents,
      totalTicketsSold,
      totalRevenue,
      recentSales,
    });
  } catch (error) {
    console.error("Fetch organizer stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 },
    );
  }
}
