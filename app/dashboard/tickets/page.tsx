"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Spinner } from "@/components/ui/spinner"
import { Empty } from "@/components/ui/empty"
import { Calendar, MapPin, Ticket } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatTime(dateString: string) {
  return new Date(dateString).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

type TicketType = {
  id: string
  ticket_number: string
  ticket_id: string
  status: string
  event_id: string
  event_title: string
  event_date: string
  venue: string
  location: string
  image_url: string
  category_name: string
  price: number
  purchased_at: string
}

function getStatusBadge(status: string, eventDate: string) {
  const isPast = new Date(eventDate) < new Date()
  
  if (status === "used") {
    return <Badge variant="secondary">Used</Badge>
  }
  if (status === "cancelled") {
    return <Badge variant="destructive">Cancelled</Badge>
  }
  if (isPast) {
    return <Badge variant="secondary">Expired</Badge>
  }
  return <Badge className="bg-success text-success-foreground">Valid</Badge>
}

export default function TicketsPage() {
  const [activeTab, setActiveTab] = useState("all")
  const { data, isLoading } = useSWR("/api/tickets", fetcher)
  const tickets: TicketType[] = data?.tickets || []

  const now = new Date()
  const upcomingTickets = tickets.filter(
    (t) => t.status === "valid" && new Date(t.event_date) > now
  )
  const pastTickets = tickets.filter(
    (t) => t.status === "used" || new Date(t.event_date) < now
  )

  const getFilteredTickets = () => {
    switch (activeTab) {
      case "upcoming":
        return upcomingTickets
      case "past":
        return pastTickets
      default:
        return tickets
    }
  }

  const filteredTickets = getFilteredTickets()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">My Tickets</h1>
        <p className="text-muted-foreground">View and manage your event tickets</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All ({tickets.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcomingTickets.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({pastTickets.length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-10 w-10" />
            </div>
          ) : filteredTickets.length === 0 ? (
            <Empty
              icon={<Ticket className="h-12 w-12" />}
              title="No tickets found"
              description={
                activeTab === "upcoming"
                  ? "You don't have any upcoming events"
                  : activeTab === "past"
                  ? "You haven't attended any events yet"
                  : "You haven't purchased any tickets yet"
              }
              action={
                <Button asChild>
                  <Link href="/events">Browse Events</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredTickets.map((ticket) => (
                <Card key={ticket.id} className="overflow-hidden">
                  <div className="flex">
                    <div className="relative hidden h-auto w-24 shrink-0 sm:block">
                      <Image
                        src={ticket.image_url || "/placeholder.svg"}
                        alt={ticket.event_title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <CardContent className="flex-1 p-4">
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 font-semibold text-foreground">
                          {ticket.event_title}
                        </h3>
                        {getStatusBadge(ticket.status, ticket.event_date)}
                      </div>
                      <div className="mb-3 space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>
                            {formatDate(ticket.event_date)} at {formatTime(ticket.event_date)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="line-clamp-1">{ticket.venue}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground">{ticket.category_name}</p>
                          <p className="font-mono text-xs">{ticket.ticket_number}</p>
                        </div>
                        <Button asChild size="sm">
                          <Link href={`/dashboard/tickets/${ticket.id}`}>View</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
