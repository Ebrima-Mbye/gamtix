"use client"

import Link from "next/link"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { Calendar, Ticket, Clock, ArrowRight } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

export default function DashboardPage() {
  const { data: userData } = useSWR("/api/auth/me", fetcher)
  const { data: ticketsData, isLoading } = useSWR("/api/tickets", fetcher)

  const tickets = ticketsData?.tickets || []
  const validTickets = tickets.filter((t: { status: string }) => t.status === "valid")
  const usedTickets = tickets.filter((t: { status: string }) => t.status === "used")
  const upcomingTickets = validTickets.filter(
    (t: { event_date: string }) => new Date(t.event_date) > new Date()
  ).slice(0, 3)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {userData?.user?.name?.split(" ")[0] || "there"}!
        </h1>
        <p className="text-muted-foreground">Here&apos;s an overview of your tickets</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Ticket className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{validTickets.length}</p>
              <p className="text-sm text-muted-foreground">Active Tickets</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
              <Calendar className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{upcomingTickets.length}</p>
              <p className="text-sm text-muted-foreground">Upcoming Events</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Clock className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{usedTickets.length}</p>
              <p className="text-sm text-muted-foreground">Past Events</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Events */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Upcoming Events</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/tickets">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner className="h-8 w-8" />
            </div>
          ) : upcomingTickets.length === 0 ? (
            <div className="py-8 text-center">
              <Ticket className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-2 font-medium text-muted-foreground">No upcoming events</p>
              <p className="mb-4 text-sm text-muted-foreground">
                Browse events and book your next experience
              </p>
              <Button asChild>
                <Link href="/events">Browse Events</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingTickets.map((ticket: {
                id: string
                ticket_number: string
                event_title: string
                event_date: string
                venue: string
                category_name: string
              }) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-foreground">
                      {ticket.event_title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(ticket.event_date)} at {ticket.venue}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {ticket.category_name} - {ticket.ticket_number}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/tickets/${ticket.id}`}>View Ticket</Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
