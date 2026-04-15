"use client"

import useSWR from "swr"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Empty } from "@/components/ui/empty"
import { Ticket, User, Calendar } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-GM", {
    style: "currency",
    currency: "GMD",
    minimumFractionDigits: 0,
  }).format(price)
}

function getStatusBadge(status: string) {
  switch (status) {
    case "valid":
      return <Badge className="bg-success text-success-foreground">Valid</Badge>
    case "used":
      return <Badge variant="secondary">Used</Badge>
    case "cancelled":
      return <Badge variant="destructive">Cancelled</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default function AdminTicketsPage() {
  const { data, isLoading } = useSWR("/api/admin/tickets", fetcher)
  const tickets = data?.tickets || []

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Tickets</h1>
        <p className="text-muted-foreground">View all tickets on the platform</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-10 w-10" />
        </div>
      ) : tickets.length === 0 ? (
        <Empty
          icon={<Ticket className="h-12 w-12" />}
          title="No tickets"
          description="No tickets have been purchased yet"
        />
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket: {
            id: string
            ticket_number: string
            status: string
            event_title: string
            buyer_name: string
            category_name: string
            price: number
            purchased_at: string
          }) => (
            <Card key={ticket.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold">{ticket.ticket_number}</span>
                    {getStatusBadge(ticket.status)}
                  </div>
                  <p className="font-medium">{ticket.event_title}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {ticket.buyer_name}
                    </div>
                    <span>{ticket.category_name}</span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(ticket.purchased_at)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-primary">
                    {formatPrice(parseFloat(ticket.price.toString()))}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
