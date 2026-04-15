import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user || (user.role !== "organizer" && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { ticketCode, eventId } = body

    if (!ticketCode) {
      return NextResponse.json(
        { success: false, error: "Ticket code is required" },
        { status: 400 }
      )
    }

    // Try to find ticket by ticket_number or ticket_id
    let tickets
    
    // First try exact match on ticket_number
    tickets = await sql`
      SELECT 
        t.id,
        t.ticket_number,
        t.ticket_id,
        t.status,
        t.used_at,
        t.event_id,
        e.title as event_title,
        e.organizer_id,
        tc.name as category_name,
        u.name as holder_name
      FROM tickets t
      JOIN events e ON t.event_id = e.id
      JOIN ticket_categories tc ON t.category_id = tc.id
      JOIN users u ON t.user_id = u.id
      WHERE t.ticket_number = ${ticketCode}
    `

    // If not found, try ticket_id
    if (tickets.length === 0) {
      tickets = await sql`
        SELECT 
          t.id,
          t.ticket_number,
          t.ticket_id,
          t.status,
          t.used_at,
          t.event_id,
          e.title as event_title,
          e.organizer_id,
          tc.name as category_name,
          u.name as holder_name
        FROM tickets t
        JOIN events e ON t.event_id = e.id
        JOIN ticket_categories tc ON t.category_id = tc.id
        JOIN users u ON t.user_id = u.id
        WHERE t.ticket_id = ${ticketCode}
      `
    }

    if (tickets.length === 0) {
      return NextResponse.json({
        success: false,
        error: "Ticket not found. Please check the code and try again.",
      })
    }

    const ticket = tickets[0]

    // Check if organizer owns this event (unless admin)
    if (user.role !== "admin" && ticket.organizer_id !== user.id) {
      return NextResponse.json({
        success: false,
        error: "You don't have permission to verify tickets for this event.",
      })
    }

    // Check event filter if provided
    if (eventId && eventId !== "all" && ticket.event_id !== eventId) {
      return NextResponse.json({
        success: false,
        error: "This ticket is for a different event.",
        ticket: {
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          status: ticket.status,
          event_title: ticket.event_title,
          category_name: ticket.category_name,
          holder_name: ticket.holder_name,
        },
      })
    }

    // Check ticket status
    if (ticket.status === "used") {
      return NextResponse.json({
        success: false,
        error: "This ticket has already been used.",
        ticket: {
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          status: ticket.status,
          event_title: ticket.event_title,
          category_name: ticket.category_name,
          holder_name: ticket.holder_name,
          used_at: ticket.used_at,
        },
      })
    }

    if (ticket.status === "cancelled") {
      return NextResponse.json({
        success: false,
        error: "This ticket has been cancelled.",
        ticket: {
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          status: ticket.status,
          event_title: ticket.event_title,
          category_name: ticket.category_name,
          holder_name: ticket.holder_name,
        },
      })
    }

    if (ticket.status === "expired") {
      return NextResponse.json({
        success: false,
        error: "This ticket has expired.",
        ticket: {
          id: ticket.id,
          ticket_number: ticket.ticket_number,
          status: ticket.status,
          event_title: ticket.event_title,
          category_name: ticket.category_name,
          holder_name: ticket.holder_name,
        },
      })
    }

    // Mark ticket as used
    await sql`
      UPDATE tickets 
      SET status = 'used', used_at = NOW(), verified_by = ${user.id}::uuid
      WHERE id = ${ticket.id}::uuid
    `

    return NextResponse.json({
      success: true,
      message: "Ticket verified and marked as used",
      ticket: {
        id: ticket.id,
        ticket_number: ticket.ticket_number,
        status: "used",
        event_title: ticket.event_title,
        category_name: ticket.category_name,
        holder_name: ticket.holder_name,
      },
    })
  } catch (error) {
    console.error("Ticket verification error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to verify ticket" },
      { status: 500 }
    )
  }
}
