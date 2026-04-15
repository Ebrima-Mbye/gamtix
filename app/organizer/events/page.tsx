"use client"

import Link from "next/link"
import Image from "next/image"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Empty } from "@/components/ui/empty"
import { Calendar, MapPin, Plus, Ticket, Users, Edit } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-GM", {
    style: "currency",
    currency: "GMD",
    minimumFractionDigits: 0,
  }).format(price)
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

export default function OrganizerEventsPage() {
  const { data, isLoading } = useSWR("/api/organizer/events", fetcher)
  const events = data?.events || []

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Events</h1>
          <p className="text-muted-foreground">Manage your events and track sales</p>
        </div>
        <Button asChild>
          <Link href="/organizer/events/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Event
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-10 w-10" />
        </div>
      ) : events.length === 0 ? (
        <Empty
          icon={<Calendar className="h-12 w-12" />}
          title="No events yet"
          description="Create your first event and start selling tickets"
          action={
            <Button asChild>
              <Link href="/organizer/events/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Event
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {events.map((event: {
            id: string
            title: string
            venue: string
            location: string
            event_date: string
            image_url: string
            is_published: boolean
            tickets_sold: number
            revenue: number
          }) => (
            <Card key={event.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-40 w-full sm:h-auto sm:w-48">
                    <Image
                      src={event.image_url || "/placeholder.svg"}
                      alt={event.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <h3 className="text-lg font-semibold text-foreground">
                          {event.title}
                        </h3>
                        {getEventStatus(event)}
                      </div>
                      <div className="mb-3 space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(event.event_date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>{event.venue}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex gap-6">
                        <div className="flex items-center gap-2">
                          <Ticket className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            <strong>{event.tickets_sold}</strong> sold
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            <strong>{formatPrice(parseFloat(event.revenue || "0"))}</strong> revenue
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/organizer/events/${event.id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Manage
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
