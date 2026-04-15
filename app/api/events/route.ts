import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { useMockData, mockEvents } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  try {
    // If using mock data, return mock events
    if (useMockData()) {
      const { searchParams } = new URL(request.url);
      const search = searchParams.get("search");
      const limit = parseInt(searchParams.get("limit") || "20");

      let events = mockEvents.filter((e) => e.is_published);

      if (search) {
        events = events.filter(
          (e) =>
            e.title.toLowerCase().includes(search.toLowerCase()) ||
            e.description?.toLowerCase().includes(search.toLowerCase()),
        );
      }

      events = events.slice(0, limit);

      return NextResponse.json({ events });
    }

    // Real database mode
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    let events;

    if (category && search) {
      events = await sql`
        SELECT e.*, u.full_name as organizer_name,
          (SELECT COUNT(*) FROM ticket_categories tc WHERE tc.event_id = e.id) as ticket_types_count,
          (SELECT MIN(tc.price) FROM ticket_categories tc WHERE tc.event_id = e.id) as min_price
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.status = 'published' 
          AND e.event_date >= CURRENT_DATE
          AND e.category = ${category}
          AND (e.title ILIKE ${"%" + search + "%"} OR e.description ILIKE ${"%" + search + "%"})
        ORDER BY e.event_date ASC
        LIMIT ${limit} OFFSET ${offset}
      `;
    } else if (category) {
      events = await sql`
        SELECT e.*, u.full_name as organizer_name,
          (SELECT COUNT(*) FROM ticket_categories tc WHERE tc.event_id = e.id) as ticket_types_count,
          (SELECT MIN(tc.price) FROM ticket_categories tc WHERE tc.event_id = e.id) as min_price
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.status = 'published' 
          AND e.event_date >= CURRENT_DATE
          AND e.category = ${category}
        ORDER BY e.event_date ASC
        LIMIT ${limit} OFFSET ${offset}
      `;
    } else if (search) {
      events = await sql`
        SELECT e.*, u.full_name as organizer_name,
          (SELECT COUNT(*) FROM ticket_categories tc WHERE tc.event_id = e.id) as ticket_types_count,
          (SELECT MIN(tc.price) FROM ticket_categories tc WHERE tc.event_id = e.id) as min_price
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.status = 'published' 
          AND e.event_date >= CURRENT_DATE
          AND (e.title ILIKE ${"%" + search + "%"} OR e.description ILIKE ${"%" + search + "%"})
        ORDER BY e.event_date ASC
        LIMIT ${limit} OFFSET ${offset}
      `;
    } else {
      events = await sql`
        SELECT e.*, u.full_name as organizer_name,
          (SELECT COUNT(*) FROM ticket_categories tc WHERE tc.event_id = e.id) as ticket_types_count,
          (SELECT MIN(tc.price) FROM ticket_categories tc WHERE tc.event_id = e.id) as min_price
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.status = 'published' AND e.event_date >= CURRENT_DATE
        ORDER BY e.event_date ASC
        LIMIT ${limit} OFFSET ${offset}
      `;
    }

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Events fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 },
    );
  }
}
