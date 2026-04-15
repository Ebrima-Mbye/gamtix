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

    // If using mock data, return mock events
    if (useMockData()) {
      const eventsWithStats = mockEvents.map((e) => ({
        ...e,
        tickets_sold: Math.floor(Math.random() * 50),
        revenue: Math.floor(Math.random() * 50000),
      }));
      return NextResponse.json({ events: eventsWithStats });
    }

    const events = await sql`
      SELECT 
        e.*,
        COUNT(DISTINCT t.id) as tickets_sold,
        COALESCE(SUM(tc.price), 0) as revenue
      FROM events e
      LEFT JOIN tickets t ON t.event_id = e.id
      LEFT JOIN ticket_categories tc ON t.category_id = tc.id
      WHERE e.organizer_id = ${user.id}::uuid
      GROUP BY e.id
      ORDER BY e.event_date DESC
    `;

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Fetch organizer events error:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;
    const user = await getCurrentUser(token);

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      venue,
      location,
      eventDate,
      eventEndDate,
      imageUrl,
      categories,
    } = body;

    if (!title || !venue || !eventDate) {
      return NextResponse.json(
        { error: "Title, venue, and event date are required" },
        { status: 400 },
      );
    }

    // Create event
    const eventResult = await sql`
      INSERT INTO events (
        organizer_id, title, description, venue, location, 
        event_date, event_end_date, image_url, is_published
      )
      VALUES (
        ${user.id}::uuid, ${title}, ${description || null}, ${venue}, 
        ${location || null}, ${eventDate}, ${eventEndDate || null}, 
        ${imageUrl || null}, false
      )
      RETURNING id
    `;
    const eventId = eventResult[0].id;

    // Create ticket categories
    if (categories && categories.length > 0) {
      for (const category of categories) {
        await sql`
          INSERT INTO ticket_categories (
            event_id, name, description, price, total_quantity, available_quantity
          )
          VALUES (
            ${eventId}::uuid, ${category.name}, ${category.description || null},
            ${category.price}, ${category.quantity}, ${category.quantity}
          )
        `;
      }
    }

    return NextResponse.json({ eventId });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 },
    );
  }
}
