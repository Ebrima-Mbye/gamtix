import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { sql } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { randomBytes } from "crypto"

// Generate unique ticket number (e.g., GT-240615-ABC123)
function generateTicketNumber(): string {
  const date = new Date()
  const datePart = `${date.getFullYear().toString().slice(-2)}${(date.getMonth() + 1).toString().padStart(2, "0")}${date.getDate().toString().padStart(2, "0")}`
  const randomPart = randomBytes(3).toString("hex").toUpperCase()
  return `GT-${datePart}-${randomPart}`
}

// Generate ticket ID for QR codes (longer, more secure)
function generateTicketId(): string {
  return randomBytes(16).toString("hex").toUpperCase()
}

// Generate order reference
function generateOrderRef(): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = randomBytes(4).toString("hex").toUpperCase()
  return `ORD-${timestamp}-${random}`
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { eventId, items, paymentMethod } = body

    if (!eventId || !items || items.length === 0) {
      return NextResponse.json({ error: "Invalid order data" }, { status: 400 })
    }

    // Calculate total and validate quantities
    let totalAmount = 0
    const ticketsToCreate: Array<{
      categoryId: string
      quantity: number
      price: number
    }> = []

    for (const item of items) {
      // Verify category exists and has enough tickets
      const categoryResult = await sql`
        SELECT id, event_id, price, available_quantity 
        FROM ticket_categories 
        WHERE id = ${item.categoryId}::uuid AND event_id = ${eventId}::uuid
      `

      if (categoryResult.length === 0) {
        return NextResponse.json({ error: "Invalid ticket category" }, { status: 400 })
      }

      const category = categoryResult[0]

      if (category.available_quantity < item.quantity) {
        return NextResponse.json(
          { error: `Not enough tickets available for ${item.name}` },
          { status: 400 }
        )
      }

      totalAmount += parseFloat(category.price) * item.quantity
      ticketsToCreate.push({
        categoryId: item.categoryId,
        quantity: item.quantity,
        price: parseFloat(category.price),
      })
    }

    // Create order
    const orderRef = generateOrderRef()
    const orderResult = await sql`
      INSERT INTO orders (user_id, total_amount, payment_status, payment_method, transaction_ref)
      VALUES (${user.id}::uuid, ${totalAmount}, 'completed', ${paymentMethod}, ${orderRef})
      RETURNING id
    `
    const orderId = orderResult[0].id

    // Create tickets and order items
    const ticketIds: string[] = []

    for (const item of ticketsToCreate) {
      for (let i = 0; i < item.quantity; i++) {
        const ticketNumber = generateTicketNumber()
        const ticketId = generateTicketId()
        const qrCodeData = JSON.stringify({
          ticketId,
          eventId,
          userId: user.id,
          timestamp: Date.now(),
        })

        // Create ticket
        const ticketResult = await sql`
          INSERT INTO tickets (ticket_number, ticket_id, user_id, event_id, category_id, qr_code_data)
          VALUES (${ticketNumber}, ${ticketId}, ${user.id}::uuid, ${eventId}::uuid, ${item.categoryId}::uuid, ${qrCodeData})
          RETURNING id
        `

        ticketIds.push(ticketResult[0].id)

        // Create order item
        await sql`
          INSERT INTO order_items (order_id, ticket_id, price)
          VALUES (${orderId}::uuid, ${ticketResult[0].id}::uuid, ${item.price})
        `

        // Update available quantity
        await sql`
          UPDATE ticket_categories 
          SET available_quantity = available_quantity - 1 
          WHERE id = ${item.categoryId}::uuid
        `
      }
    }

    return NextResponse.json({
      success: true,
      orderId: orderRef,
      ticketCount: ticketIds.length,
    })
  } catch (error) {
    console.error("Order creation error:", error)
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("session_token")?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const orders = await sql`
      SELECT 
        o.id,
        o.transaction_ref,
        o.total_amount,
        o.payment_status,
        o.created_at,
        COUNT(oi.id) as ticket_count
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE o.user_id = ${user.id}::uuid
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Fetch orders error:", error)
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    )
  }
}
