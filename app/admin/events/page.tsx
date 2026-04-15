"use client"

import Link from "next/link"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Empty } from "@/components/ui/empty"
import { Calendar, MapPin, User, Ticket, ExternalLink } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function getEventStatus(event: { is_published: boolean; event_date: string }) {
  const now = new Date()
  const eventDate = new Date(event.event_date)
  
  if (!event.is_published) {
    return <Badge variant="secondary">Draft</Badge>
  }
  if (eventDate < now) {
    return <Badge variant="outline">Past</Badge>
  }
  return <Badge className="bg-success text-success-foreground">Live</Badge>
}

export default function AdminEventsPage() {
  const { data, isLoading } = useSWR("/api/admin/events", fetcher)
  const events = data?.events || []

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Events</h1>
        <p className="text-muted-foreground">View all events on the platform</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-10 w-10" />
        </div>
      ) : events.length === 0 ? (
        <Empty
          icon={<Calendar className="h-12 w-12" />}
          title="No events"
          description="No events have been created yet"
        />
      ) : (
        <div className="space-y-4">
          {events.map((event: {
            id: string
            title: string
            venue: string
            event_date: string
            is_published: boolean
            organizer_name: string
            tickets_sold: number
          }) => (
            <Card key={event.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <h3 className="font-semibold">{event.title}</h3>
                    {getEventStatus(event)}
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(event.event_date)}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {event.venue}
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {event.organizer_name}
                    </div>
                    <div className="flex items-center gap-1">
                      <Ticket className="h-3.5 w-3.5" />
                      {event.tickets_sold} sold
                    </div>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/events/${event.id}`} target="_blank">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
