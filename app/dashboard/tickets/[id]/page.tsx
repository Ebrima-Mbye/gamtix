"use client"

import { use } from "react"
import Link from "next/link"
import useSWR from "swr"
import QRCode from "qrcode"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { ArrowLeft, Calendar, Clock, MapPin, Ticket, Download } from "lucide-react"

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

function getStatusBadge(status: string, eventDate: string) {
  const isPast = new Date(eventDate) < new Date()
  
  if (status === "used") {
    return <Badge variant="secondary" className="text-base">Used</Badge>
  }
  if (status === "cancelled") {
    return <Badge variant="destructive" className="text-base">Cancelled</Badge>
  }
  if (isPast) {
    return <Badge variant="secondary" className="text-base">Expired</Badge>
  }
  return <Badge className="bg-success text-success-foreground text-base">Valid</Badge>
}

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data, isLoading } = useSWR(`/api/tickets/${id}`, fetcher)
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null)

  const ticket = data?.ticket

  useEffect(() => {
    if (ticket?.qr_code_data) {
      QRCode.toDataURL(ticket.qr_code_data, {
        width: 256,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      }).then(setQrCodeUrl)
    }
  }, [ticket])

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-10 w-10" />
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="text-center">
        <Ticket className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="mb-2 text-2xl font-bold text-foreground">Ticket Not Found</h1>
        <p className="mb-6 text-muted-foreground">
          This ticket doesn&apos;t exist or you don&apos;t have access to it.
        </p>
        <Button asChild>
          <Link href="/dashboard/tickets">Back to Tickets</Link>
        </Button>
      </div>
    )
  }

  const isPast = new Date(ticket.event_date) < new Date()
  const isValid = ticket.status === "valid" && !isPast

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link href="/dashboard/tickets">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Tickets
        </Link>
      </Button>

      <Card className="mx-auto max-w-md overflow-hidden">
        {/* Ticket Header */}
        <div className="bg-primary p-6 text-primary-foreground">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              <span className="font-semibold">GamTix</span>
            </div>
            {getStatusBadge(ticket.status, ticket.event_date)}
          </div>
          <h1 className="text-xl font-bold">{ticket.event_title}</h1>
        </div>

        <CardContent className="p-6">
          {/* QR Code */}
          {isValid && qrCodeUrl && (
            <div className="mb-6 flex justify-center">
              <div className="rounded-lg border-4 border-dashed border-muted p-4">
                <img
                  src={qrCodeUrl}
                  alt="Ticket QR Code"
                  className="h-48 w-48"
                />
              </div>
            </div>
          )}

          {!isValid && (
            <div className="mb-6 flex justify-center">
              <div className="rounded-lg bg-muted p-8 text-center">
                <Ticket className="mx-auto mb-2 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {ticket.status === "used" ? "This ticket has been used" : "This ticket has expired"}
                </p>
              </div>
            </div>
          )}

          {/* Event Details */}
          <div className="mb-6 space-y-3">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="h-5 w-5 shrink-0" />
              <span>{formatDate(ticket.event_date)}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Clock className="h-5 w-5 shrink-0" />
              <span>{formatTime(ticket.event_date)}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="h-5 w-5 shrink-0" />
              <span>{ticket.venue}, {ticket.location}</span>
            </div>
          </div>

          {/* Ticket Info */}
          <div className="mb-6 grid grid-cols-2 gap-4 rounded-lg bg-muted p-4">
            <div>
              <p className="text-xs text-muted-foreground">Ticket Type</p>
              <p className="font-semibold">{ticket.category_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="font-semibold">{formatPrice(parseFloat(ticket.price))}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-muted-foreground">Ticket Number</p>
              <p className="font-mono font-semibold">{ticket.ticket_number}</p>
            </div>
          </div>

          {/* Actions */}
          {isValid && (
            <Button className="w-full" asChild>
              <a href={qrCodeUrl || "#"} download={`ticket-${ticket.ticket_number}.png`}>
                <Download className="mr-2 h-4 w-4" />
                Download Ticket
              </a>
            </Button>
          )}
        </CardContent>

        {/* Ticket Footer */}
        <div className="border-t bg-muted/50 px-6 py-4 text-center text-xs text-muted-foreground">
          <p>Present this QR code at the venue entrance</p>
          <p className="mt-1 font-mono">{ticket.ticket_id}</p>
        </div>
      </Card>
    </div>
  )
}
