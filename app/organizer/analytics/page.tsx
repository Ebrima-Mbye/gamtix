"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { Empty } from "@/components/ui/empty"
import { BarChart3, TrendingUp, Calendar, Ticket } from "lucide-react"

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

export default function AnalyticsPage() {
  const { data, isLoading } = useSWR("/api/organizer/analytics", fetcher)

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-10 w-10" />
      </div>
    )
  }

  const {
    salesByEvent = [],
    recentSales = [],
    totalRevenue = 0,
    totalTickets = 0,
  } = data || {}

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground">Track your sales and performance</p>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <TrendingUp className="h-7 w-7 text-primary" />
            </div>
            <div>
              <p className="text-3xl font-bold">{formatPrice(totalRevenue)}</p>
              <p className="text-muted-foreground">Total Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
              <Ticket className="h-7 w-7 text-success" />
            </div>
            <div>
              <p className="text-3xl font-bold">{totalTickets}</p>
              <p className="text-muted-foreground">Total Tickets Sold</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales by Event */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Sales by Event
            </CardTitle>
          </CardHeader>
          <CardContent>
            {salesByEvent.length === 0 ? (
              <Empty
                icon={<Calendar className="h-10 w-10" />}
                title="No sales data"
                description="Sales will appear here once you start selling tickets"
              />
            ) : (
              <div className="space-y-4">
                {salesByEvent.map((event: {
                  id: string
                  title: string
                  tickets_sold: number
                  revenue: number
                }) => (
                  <div key={event.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="truncate font-medium">{event.title}</span>
                      <span className="text-muted-foreground">
                        {event.tickets_sold} tickets
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-primary"
                          style={{
                            width: `${Math.min(100, (event.tickets_sold / 100) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold">
                        {formatPrice(parseFloat(event.revenue.toString()))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              Recent Sales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <Empty
                icon={<Ticket className="h-10 w-10" />}
                title="No recent sales"
                description="Your recent ticket sales will appear here"
              />
            ) : (
              <div className="space-y-3">
                {recentSales.map((sale: {
                  id: string
                  event_title: string
                  buyer_name: string
                  category_name: string
                  price: number
                  purchased_at: string
                }) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{sale.buyer_name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {sale.event_title} - {sale.category_name}
                      </p>
                    </div>
                    <div className="ml-4 text-right">
                      <p className="font-semibold text-primary">
                        {formatPrice(parseFloat(sale.price.toString()))}
                      </p>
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
      </div>
    </div>
  )
}
