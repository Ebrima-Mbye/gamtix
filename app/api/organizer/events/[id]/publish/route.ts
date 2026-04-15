import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { publish } = body

    // Verify ownership
    const events = await sql`
      SELECT id FROM events 
      WHERE id = ${id}::uuid AND organizer_id = ${user.id}::uuid
    `

    if (events.length === 0) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    await sql`
      UPDATE events 
      SET is_published = ${publish}, updated_at = NOW()
      WHERE id = ${id}::uuid
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Publish event error:", error)
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    )
  }
}
