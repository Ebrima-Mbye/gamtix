"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Empty } from "@/components/ui/empty"
import { Header } from "@/components/header"
import { Calendar, MapPin, Search, Ticket } from "lucide-react"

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

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const { data, isLoading } = useSWR("/api/events", fetcher)
  const events = data?.events || []

  const filteredEvents = events.filter((event: { title: string; venue: string; location: string }) =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.location?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Upcoming Events</h1>
          <p className="mt-2 text-muted-foreground">
            Find and book tickets for the best events in The Gambia
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Events Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="h-10 w-10" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <Empty
            icon={<Ticket className="h-12 w-12" />}
            title={searchQuery ? "No events found" : "No upcoming events"}
            description={
              searchQuery
                ? "Try adjusting your search terms"
                : "Check back soon for exciting new events!"
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredEvents.map((event: {
              id: string
              title: string
              venue: string
              location: string
              event_date: string
              image_url: string
              is_featured: boolean
              min_price: number
            }) => (
              <Card key={event.id} className="group overflow-hidden transition-shadow hover:shadow-lg">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={event.image_url || "/placeholder.svg"}
                    alt={event.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {event.is_featured && (
                    <Badge className="absolute left-3 top-3 bg-primary text-primary-foreground">
                      Featured
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <h2 className="mb-2 line-clamp-2 text-lg font-semibold text-foreground">
                    {event.title}
                  </h2>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0" />
                      <span>{formatDate(event.event_date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span className="line-clamp-1">{event.venue}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t p-4">
                  <span className="font-semibold text-primary">
                    {event.min_price ? `From ${formatPrice(event.min_price)}` : "Free"}
                  </span>
                  <Button asChild size="sm">
                    <Link href={`/events/${event.id}`}>Get Tickets</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
