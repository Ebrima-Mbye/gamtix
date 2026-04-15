import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { useMockData, mockEvents } from "@/lib/mock-data";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock analytics
    if (useMockData()) {
      const salesByEvent = mockEvents.slice(0, 10).map((e) => ({
        id: e.id,
        title: e.title,
        tickets_sold: Math.floor(Math.random() * 100),
        revenue: Math.floor(Math.random() * 50000),
      }));

      const recentSales = Array(10)
        .fill(null)
        .map((_, i) => ({
          id: `sale-${i}`,
          event_title: mockEvents[0]?.title,
          buyer_name: `Buyer ${i + 1}`,
          category_name: "Regular Entry",
          price: 500,
          purchased_at: new Date(Date.now() - i * 86400000),
        }));

      return NextResponse.json({
        salesByEvent,
        recentSales,
        totalRevenue: 125000,
        totalTickets: 250,
      });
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
    `;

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
    `;

    // Get totals
    const totalsResult = await sql`
      SELECT 
        COUNT(t.id) as total_tickets,
        COALESCE(SUM(tc.price), 0) as total_revenue
      FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE e.organizer_id = ${user.id}::uuid
    `;

    return NextResponse.json({
      salesByEvent,
      recentSales,
      totalRevenue: parseFloat(totalsResult[0].total_revenue),
      totalTickets: parseInt(totalsResult[0].total_tickets),
    });
  } catch (error) {
    console.error("Fetch analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}
