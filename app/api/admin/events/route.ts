import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { useMockData, mockEvents } from "@/lib/mock-data";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If using mock data, return mock events
    if (useMockData()) {
      const eventsWithStats = mockEvents.map((e) => ({
        ...e,
        organizer_name: "Event Organizer",
        tickets_sold: Math.floor(Math.random() * 100),
      }));
      return NextResponse.json({ events: eventsWithStats });
    }

    const events = await sql`
      SELECT 
        e.*,
        u.name as organizer_name,
        COUNT(t.id) as tickets_sold
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      LEFT JOIN tickets t ON t.event_id = e.id
      GROUP BY e.id, u.name
      ORDER BY e.created_at DESC
    `;

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Fetch admin events error:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 },
    );
  }
}
