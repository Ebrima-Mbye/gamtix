"use client"

import { useState, use } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Header } from "@/components/header"
import { Calendar, Clock, MapPin, Minus, Plus, Ticket, ArrowLeft, Share2 } from "lucide-react"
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

function formatTime(dateString: string) {
  return new Date(dateString).toLocaleTimeString("en-GB", {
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

type TicketCategory = {
  id: string
  name: string
  description: string
  price: number
  available_quantity: number
}

type CartItem = {
  categoryId: string
  quantity: number
  price: number
  name: string
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data, isLoading } = useSWR(`/api/events/${id}`, fetcher)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  const event = data?.event
  const categories: TicketCategory[] = data?.categories || []

  const updateCart = (category: TicketCategory, delta: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.categoryId === category.id)
      if (existing) {
        const newQuantity = Math.max(0, Math.min(category.available_quantity, existing.quantity + delta))
        if (newQuantity === 0) {
          return prev.filter((item) => item.categoryId !== category.id)
        }
        return prev.map((item) =>
          item.categoryId === category.id ? { ...item, quantity: newQuantity } : item
        )
      } else if (delta > 0) {
        return [...prev, { categoryId: category.id, quantity: 1, price: category.price, name: category.name }]
      }
      return prev
    })
  }

  const getQuantity = (categoryId: string) => {
    return cart.find((item) => item.categoryId === categoryId)?.quantity || 0
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalAmount = cart.reduce((sum, item) => sum + item.quantity * item.price, 0)

  const handleCheckout = async () => {
    if (totalItems === 0) {
      toast.error("Please select at least one ticket")
      return
    }

    setIsCheckingOut(true)

    // Store cart in sessionStorage for checkout
    sessionStorage.setItem(
      "checkout_cart",
      JSON.stringify({
        eventId: id,
        eventTitle: event?.title,
        items: cart,
        totalAmount,
      })
    )

    router.push("/checkout")
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: event?.title,
        text: `Check out ${event?.title} on GamTix!`,
        url: window.location.href,
      })
    } else {
      await navigator.clipboard.writeText(window.location.href)
      toast.success("Link copied to clipboard!")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Spinner className="h-10 w-10" />
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <Ticket className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
          <h1 className="mb-2 text-2xl font-bold text-foreground">Event Not Found</h1>
          <p className="mb-6 text-muted-foreground">The event you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Button asChild>
            <Link href="/events">Browse Events</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button asChild variant="ghost" size="sm" className="mb-6">
          <Link href="/events">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Event Details */}
          <div className="lg:col-span-2">
            {/* Event Image */}
            <div className="relative mb-6 aspect-video overflow-hidden rounded-xl">
              <Image
                src={event.image_url || "/placeholder.svg"}
                alt={event.title}
                fill
                className="object-cover"
                priority
              />
              {event.is_featured && (
                <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground">
                  Featured Event
                </Badge>
              )}
            </div>

            {/* Event Info */}
            <div className="mb-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <h1 className="text-2xl font-bold text-foreground md:text-3xl">{event.title}</h1>
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>

              <div className="mb-6 flex flex-wrap gap-4 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  <span>{formatDate(event.event_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <span>{formatTime(event.event_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  <span>{event.venue}, {event.location}</span>
                </div>
              </div>

              <div className="prose prose-neutral max-w-none text-muted-foreground">
                <p>{event.description}</p>
              </div>
            </div>

            {/* Ticket Categories */}
            <div>
              <h2 className="mb-4 text-xl font-semibold text-foreground">Select Tickets</h2>
              <div className="space-y-4">
                {categories.map((category) => (
                  <Card key={category.id}>
                    <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">{category.name}</h3>
                          {category.available_quantity <= 10 && category.available_quantity > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              Only {category.available_quantity} left
                            </Badge>
                          )}
                          {category.available_quantity === 0 && (
                            <Badge variant="secondary" className="text-xs">
                              Sold Out
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{category.description}</p>
                        <p className="mt-1 text-lg font-bold text-primary">{formatPrice(category.price)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateCart(category, -1)}
                          disabled={getQuantity(category.id) === 0}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-semibold">
                          {getQuantity(category.id)}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateCart(category, 1)}
                          disabled={category.available_quantity === 0 || getQuantity(category.id) >= category.available_quantity}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cart.length === 0 ? (
                  <p className="text-center text-muted-foreground">
                    Select tickets to continue
                  </p>
                ) : (
                  <>
                    <div className="space-y-2">
                      {cart.map((item) => (
                        <div key={item.categoryId} className="flex justify-between text-sm">
                          <span>
                            {item.name} x {item.quantity}
                          </span>
                          <span className="font-medium">{formatPrice(item.quantity * item.price)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span className="text-primary">{formatPrice(totalAmount)}</span>
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleCheckout}
                      disabled={isCheckingOut}
                    >
                      {isCheckingOut ? (
                        <>
                          <Spinner className="mr-2 h-4 w-4" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Ticket className="mr-2 h-4 w-4" />
                          Checkout ({totalItems} {totalItems === 1 ? "ticket" : "tickets"})
                        </>
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
