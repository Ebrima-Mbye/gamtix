"use client"

import Link from "next/link"
import Image from "next/image"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Header } from "@/components/header"
import { Calendar, MapPin, Ticket, Users, Shield, Zap } from "lucide-react"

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

export default function HomePage() {
  const { data, isLoading } = useSWR("/api/events?featured=true&limit=4", fetcher)
  const events = data?.events || []

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4">
              The Gambia&apos;s Premier Ticketing Platform
            </Badge>
            <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight text-foreground md:text-6xl">
              Discover Amazing Events in The Gambia
            </h1>
            <p className="mb-8 text-pretty text-lg text-muted-foreground md:text-xl">
              From music festivals to sports matches, find and book tickets for the best events happening across the country.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Button asChild size="lg" className="text-base">
                <Link href="/events">Browse Events</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-base">
                <Link href="/register">Create Account</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-accent/5 blur-3xl" />
      </section>

      {/* Featured Events Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mb-12 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground md:text-3xl">Featured Events</h2>
              <p className="mt-2 text-muted-foreground">Don&apos;t miss out on these popular events</p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/events">View All</Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="h-8 w-8" />
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <Ticket className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium text-muted-foreground">No featured events yet</p>
              <p className="text-sm text-muted-foreground">Check back soon for exciting events!</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {events.map((event: {
                id: string
                title: string
                venue: string
                location: string
                event_date: string
                image_url: string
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
                    <Badge className="absolute left-3 top-3 bg-primary text-primary-foreground">Featured</Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-foreground">{event.title}</h3>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(event.event_date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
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
        </div>
      </section>

      {/* Features Section */}
      <section className="border-y bg-muted/30 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-foreground md:text-3xl">Why Choose GamTix?</h2>
            <p className="mt-2 text-muted-foreground">
              The trusted platform for event ticketing in The Gambia
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Zap className="h-7 w-7 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Instant Tickets</h3>
              <p className="text-muted-foreground">
                Get your tickets delivered instantly via SMS and email with QR codes for easy entry.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-7 w-7 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Secure & Verified</h3>
              <p className="text-muted-foreground">
                Every ticket is verified and secured with unique QR codes to prevent fraud.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-7 w-7 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">Local Support</h3>
              <p className="text-muted-foreground">
                Dedicated customer support team based in The Gambia, ready to help you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl rounded-2xl bg-primary p-8 text-center text-primary-foreground md:p-12">
            <h2 className="mb-4 text-2xl font-bold md:text-3xl">Are You an Event Organizer?</h2>
            <p className="mb-6 text-primary-foreground/90">
              Partner with GamTix to sell tickets for your events. Reach thousands of attendees and manage your events with ease.
            </p>
            <Button asChild size="lg" variant="secondary">
              <Link href="/register?role=organizer">Become an Organizer</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <Ticket className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold text-foreground">GamTix</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} GamTix. All rights reserved.
            </p>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <Link href="/about" className="hover:text-foreground">About</Link>
              <Link href="/contact" className="hover:text-foreground">Contact</Link>
              <Link href="/terms" className="hover:text-foreground">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
