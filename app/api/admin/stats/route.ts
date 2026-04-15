import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { useMockData, mockStats } from "@/lib/mock-data";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock stats
    if (useMockData()) {
      return NextResponse.json(mockStats.admin);
    }

    // Get user counts
    const usersResult = await sql`SELECT COUNT(*) as count FROM users`;
    const totalUsers = parseInt(usersResult[0].count);

    const organizersResult =
      await sql`SELECT COUNT(*) as count FROM users WHERE role = 'organizer'`;
    const totalOrganizers = parseInt(organizersResult[0].count);

    // Get event count
    const eventsResult = await sql`SELECT COUNT(*) as count FROM events`;
    const totalEvents = parseInt(eventsResult[0].count);

    // Get ticket count and revenue
    const ticketsResult = await sql`
      SELECT 
        COUNT(*) as count,
        COALESCE(SUM(tc.price), 0) as revenue
      FROM tickets t
      JOIN ticket_categories tc ON t.category_id = tc.id
    `;
    const totalTickets = parseInt(ticketsResult[0].count);
    const totalRevenue = parseFloat(ticketsResult[0].revenue);

    // Get recent activity
    const recentTickets = await sql`
      SELECT 
        t.id,
        'ticket_sold' as type,
        CONCAT(u.name, ' purchased a ticket for ', e.title) as description,
        t.purchased_at as timestamp
      FROM tickets t
      JOIN users u ON t.user_id = u.id
      JOIN events e ON t.event_id = e.id
      ORDER BY t.purchased_at DESC
      LIMIT 5
    `;

    const recentUsers = await sql`
      SELECT 
        id,
        'user_registered' as type,
        CONCAT(name, ' registered as ', role) as description,
        created_at as timestamp
      FROM users
      ORDER BY created_at DESC
      LIMIT 5
    `;

    const recentActivity = [...recentTickets, ...recentUsers]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      )
      .slice(0, 10);

    return NextResponse.json({
      totalUsers,
      totalOrganizers,
      totalEvents,
      totalTickets,
      totalRevenue,
      recentActivity,
    });
  } catch (error) {
    console.error("Fetch admin stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 },
    );
  }
}
