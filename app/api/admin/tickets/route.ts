import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  useMockData,
  mockTickets,
  mockEvents,
  mockUsers,
  mockTicketCategories,
} from "@/lib/mock-data";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock tickets
    if (useMockData()) {
      const ticketsWithDetails = mockTickets.map((t) => {
        const event = mockEvents.find((e) => e.id === t.event_id);
        const buyer = mockUsers.find((u) => u.id === t.user_id);
        const category = mockTicketCategories.find(
          (tc) => tc.id === t.category_id,
        );
        return {
          ...t,
          event_title: event?.title,
          buyer_name: buyer?.name,
          category_name: category?.name,
          price: category?.price,
        };
      });
      return NextResponse.json({ tickets: ticketsWithDetails });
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
    `;

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Fetch admin tickets error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}
