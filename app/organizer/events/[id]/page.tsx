"use client"

import { use } from "react"
import Link from "next/link"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { ArrowLeft, Calendar, MapPin, Ticket, Users, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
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

export default function ManageEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data, isLoading, mutate } = useSWR(`/api/organizer/events/${id}`, fetcher)

  const event = data?.event
  const categories = data?.categories || []
  const ticketsSold = data?.ticketsSold || 0
  const revenue = data?.revenue || 0

  const togglePublish = async () => {
    try {
      const response = await fetch(`/api/organizer/events/${id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publish: !event.is_published }),
      })

      if (!response.ok) {
        throw new Error("Failed to update event")
      }

      toast.success(event.is_published ? "Event unpublished" : "Event published!")
      mutate()
    } catch {
      toast.error("Failed to update event")
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-10 w-10" />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="text-center">
        <Calendar className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="mb-2 text-2xl font-bold text-foreground">Event Not Found</h1>
        <p className="mb-6 text-muted-foreground">
          This event doesn&apos;t exist or you don&apos;t have access to it.
        </p>
        <Button asChild>
          <Link href="/organizer/events">Back to Events</Link>
        </Button>
      </div>
    )
  }

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link href="/organizer/events">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Events
        </Link>
      </Button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{event.title}</h1>
            {event.is_published ? (
              <Badge className="bg-success text-success-foreground">Live</Badge>
            ) : (
              <Badge variant="secondary">Draft</Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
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
        <div className="flex gap-2">
          <Button variant="outline" onClick={togglePublish}>
            {event.is_published ? (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                Unpublish
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Publish
              </>
            )}
          </Button>
          <Button asChild variant="outline">
            <Link href={`/events/${event.id}`} target="_blank">
              View Public Page
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Ticket className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{ticketsSold}</p>
              <p className="text-sm text-muted-foreground">Tickets Sold</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
              <Users className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPrice(revenue)}</p>
              <p className="text-sm text-muted-foreground">Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{categories.length}</p>
              <p className="text-sm text-muted-foreground">Ticket Types</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ticket Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Ticket Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categories.map((category: {
              id: string
              name: string
              description: string
              price: number
              total_quantity: number
              available_quantity: number
            }) => {
              const sold = category.total_quantity - category.available_quantity
              const percentage = Math.round((sold / category.total_quantity) * 100)
              
              return (
                <div key={category.id} className="rounded-lg border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold">{category.name}</h3>
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(parseFloat(category.price.toString()))}
                    </span>
                  </div>
                  <p className="mb-3 text-sm text-muted-foreground">{category.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span>
                      {sold} / {category.total_quantity} sold
                    </span>
                    <span className="font-medium">{percentage}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
