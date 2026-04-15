"use client"

import Link from "next/link"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { Calendar, Ticket, DollarSign, Users, Plus, ArrowRight } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-GM", {
    style: "currency",
    currency: "GMD",
    minimumFractionDigits: 0,
  }).format(price)
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })
}

export default function OrganizerDashboard() {
  const { data: userData } = useSWR("/api/auth/me", fetcher)
  const { data: statsData, isLoading } = useSWR("/api/organizer/stats", fetcher)

  const stats = statsData || {
    totalEvents: 0,
    activeEvents: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
    recentSales: [],
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Organizer Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {userData?.user?.name?.split(" ")[0] || "Organizer"}
          </p>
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
      ) : (
        <>
          {/* Stats */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalEvents}</p>
                  <p className="text-sm text-muted-foreground">Total Events</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
                  <Ticket className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalTicketsSold}</p>
                  <p className="text-sm text-muted-foreground">Tickets Sold</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
                  <DollarSign className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatPrice(stats.totalRevenue)}</p>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <Users className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.activeEvents}</p>
                  <p className="text-sm text-muted-foreground">Active Events</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Sales */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Sales</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/organizer/analytics">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {stats.recentSales.length === 0 ? (
                <div className="py-8 text-center">
                  <Ticket className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="mb-2 font-medium text-muted-foreground">No sales yet</p>
                  <p className="text-sm text-muted-foreground">
                    Create an event and start selling tickets
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentSales.map((sale: {
                    id: string
                    event_title: string
                    buyer_name: string
                    category_name: string
                    price: number
                    purchased_at: string
                  }) => (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <p className="font-semibold text-foreground">{sale.event_title}</p>
                        <p className="text-sm text-muted-foreground">
                          {sale.buyer_name} - {sale.category_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary">{formatPrice(sale.price)}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(sale.purchased_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
