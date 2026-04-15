import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { useMockData, mockEvents, mockTicketCategories } from "@/lib/mock-data";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock event
    if (useMockData()) {
      const event = mockEvents.find((e) => e.id === id);
      if (!event) {
        return NextResponse.json({ error: "Event not found" }, { status: 404 });
      }
      const categories = mockTicketCategories.filter(
        (tc) => tc.event_id === id,
      );
      return NextResponse.json({
        event,
        categories,
        ticketsSold: Math.floor(Math.random() * 100),
        revenue: Math.floor(Math.random() * 50000),
      });
    }

    // Get event
    const events = await sql`
      SELECT * FROM events 
      WHERE id = ${id}::uuid AND organizer_id = ${user.id}::uuid
    `;

    if (events.length === 0) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Get categories
    const categories = await sql`
      SELECT * FROM ticket_categories 
      WHERE event_id = ${id}::uuid
      ORDER BY price DESC
    `;

    // Get tickets sold count
    const ticketsResult = await sql`
      SELECT COUNT(*) as count FROM tickets WHERE event_id = ${id}::uuid
    `;
    const ticketsSold = parseInt(ticketsResult[0].count);

    // Get revenue
    const revenueResult = await sql`
      SELECT COALESCE(SUM(tc.price), 0) as total FROM tickets t
      JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE t.event_id = ${id}::uuid
    `;
    const revenue = parseFloat(revenueResult[0].total);

    return NextResponse.json({
      event: events[0],
      categories,
      ticketsSold,
      revenue,
    });
  } catch (error) {
    console.error("Fetch event error:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 },
    );
  }
}
