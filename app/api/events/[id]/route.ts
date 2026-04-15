import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { useMockData, mockEvents, mockTicketCategories } from "@/lib/mock-data";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // If using mock data, return mock event
    if (useMockData()) {
      const event = mockEvents.find((e) => e.id === id);
      if (!event) {
        return NextResponse.json({ error: "Event not found" }, { status: 404 });
      }
      const ticketCategories = mockTicketCategories.filter(
        (tc) => tc.event_id === id,
      );
      return NextResponse.json({
        event: { ...event, organizer_name: "Event Organizer" },
        ticketCategories,
      });
    }

    const events = await sql`
      SELECT e.*, u.full_name as organizer_name
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      WHERE e.id = ${id}
    `;

    if (events.length === 0) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const event = events[0];

    // Get ticket categories with availability
    const ticketCategories = await sql`
      SELECT 
        tc.*,
        tc.quantity - COALESCE(
          (SELECT COUNT(*) FROM tickets t 
           JOIN order_items oi ON t.order_item_id = oi.id
           JOIN orders o ON oi.order_id = o.id
           WHERE oi.ticket_category_id = tc.id AND o.status = 'completed'),
          0
        ) as available
      FROM ticket_categories tc
      WHERE tc.event_id = ${id}
      ORDER BY tc.price DESC
    `;

    return NextResponse.json({
      event,
      ticketCategories,
    });
  } catch (error) {
    console.error("Event fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 },
    );
  }
}
