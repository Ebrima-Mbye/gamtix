import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  useMockData,
  mockTickets,
  mockEvents,
  mockTicketCategories,
} from "@/lib/mock-data";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock tickets
    if (useMockData()) {
      const userTickets = mockTickets.filter((t) => t.user_id === user.id);
      const ticketsWithDetails = userTickets.map((t) => {
        const event = mockEvents.find((e) => e.id === t.event_id);
        const category = mockTicketCategories.find(
          (tc) => tc.id === t.category_id,
        );
        return {
          ...t,
          event_id: event?.id,
          event_title: event?.title,
          venue: event?.venue,
          location: event?.location,
          event_date: event?.event_date,
          image_url: event?.image_url,
          category_name: category?.name,
          price: category?.price,
        };
      });
      return NextResponse.json({ tickets: ticketsWithDetails });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let tickets;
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
      `;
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
      `;
    }

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Fetch tickets error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}
