"use client"

import { useState, useRef, useEffect } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field"
import { QrCode, Search, CheckCircle, XCircle, AlertCircle, Camera, Keyboard } from "lucide-react"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

type VerificationResult = {
  success: boolean
  ticket?: {
    id: string
    ticket_number: string
    status: string
    event_title: string
    category_name: string
    holder_name: string
    used_at?: string
  }
  error?: string
  message?: string
}

export default function VerifyTicketsPage() {
  const { data: eventsData } = useSWR("/api/organizer/events", fetcher)
  const [selectedEvent, setSelectedEvent] = useState("")
  const [mode, setMode] = useState<"scan" | "manual">("manual")
  const [ticketCode, setTicketCode] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [verifiedCount, setVerifiedCount] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const events = eventsData?.events || []

  // Focus input on mode change
  useEffect(() => {
    if (mode === "manual" && inputRef.current) {
      inputRef.current.focus()
    }
  }, [mode])

  const verifyTicket = async (code: string) => {
    if (!code.trim()) {
      toast.error("Please enter a ticket code")
      return
    }

    setIsVerifying(true)
    setResult(null)

    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketCode: code.trim(),
          eventId: selectedEvent || undefined,
        }),
      })

      const data: VerificationResult = await response.json()
      setResult(data)

      if (data.success) {
        setVerifiedCount((prev) => prev + 1)
        toast.success("Ticket verified successfully!")
        setTicketCode("")
        inputRef.current?.focus()
      } else {
        toast.error(data.error || "Verification failed")
      }
    } catch {
      toast.error("Failed to verify ticket")
      setResult({ success: false, error: "Network error" })
    } finally {
      setIsVerifying(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    verifyTicket(ticketCode)
  }

  const handleScanResult = (scannedData: string) => {
    try {
      const parsed = JSON.parse(scannedData)
      if (parsed.ticketId) {
        verifyTicket(parsed.ticketId)
      }
    } catch {
      // If not JSON, use as ticket ID directly
      verifyTicket(scannedData)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Verify Tickets</h1>
        <p className="text-muted-foreground">Scan QR codes or enter ticket IDs manually</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Verification Form */}
        <div className="space-y-6">
          {/* Event Filter */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Event Filter (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger>
                  <SelectValue placeholder="All Events" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  {events.map((event: { id: string; title: string }) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={mode === "manual" ? "default" : "outline"}
              onClick={() => setMode("manual")}
              className="flex-1"
            >
              <Keyboard className="mr-2 h-4 w-4" />
              Manual Entry
            </Button>
            <Button
              variant={mode === "scan" ? "default" : "outline"}
              onClick={() => setMode("scan")}
              className="flex-1"
            >
              <Camera className="mr-2 h-4 w-4" />
              QR Scanner
            </Button>
          </div>

          {/* Input Method */}
          {mode === "manual" ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Search className="h-5 w-5" />
                  Enter Ticket Code
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit}>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="ticketCode">Ticket Number or ID</FieldLabel>
                      <Input
                        ref={inputRef}
                        id="ticketCode"
                        value={ticketCode}
                        onChange={(e) => setTicketCode(e.target.value)}
                        placeholder="GT-240615-ABC123 or scan QR data"
                        autoComplete="off"
                        autoFocus
                      />
                    </Field>
                    <Button type="submit" disabled={isVerifying} className="w-full">
                      {isVerifying ? (
                        <>
                          <Spinner className="mr-2 h-4 w-4" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <QrCode className="mr-2 h-4 w-4" />
                          Verify Ticket
                        </>
                      )}
                    </Button>
                  </FieldGroup>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Camera className="h-5 w-5" />
                  QR Code Scanner
                </CardTitle>
              </CardHeader>
              <CardContent>
                <QRScanner onScan={handleScanResult} isVerifying={isVerifying} />
              </CardContent>
            </Card>
          )}

          {/* Stats */}
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <span className="text-muted-foreground">Tickets verified this session:</span>
              <span className="text-2xl font-bold text-primary">{verifiedCount}</span>
            </CardContent>
          </Card>
        </div>

        {/* Result Display */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Verification Result</CardTitle>
          </CardHeader>
          <CardContent>
            {result === null ? (
              <div className="py-12 text-center">
                <QrCode className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Enter a ticket code or scan a QR code to verify
                </p>
              </div>
            ) : result.success ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center py-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
                    <CheckCircle className="h-10 w-10 text-success" />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-success">Valid Ticket</h3>
                  <p className="text-sm text-muted-foreground">{result.message}</p>
                </div>
                <div className="space-y-2 rounded-lg bg-muted p-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ticket</span>
                    <span className="font-mono font-semibold">{result.ticket?.ticket_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Event</span>
                    <span className="font-semibold">{result.ticket?.event_title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span>{result.ticket?.category_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Holder</span>
                    <span>{result.ticket?.holder_name}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center py-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
                    {result.error?.includes("already") ? (
                      <AlertCircle className="h-10 w-10 text-warning" />
                    ) : (
                      <XCircle className="h-10 w-10 text-destructive" />
                    )}
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-destructive">
                    {result.error?.includes("already") ? "Already Used" : "Invalid Ticket"}
                  </h3>
                  <p className="text-sm text-muted-foreground">{result.error}</p>
                </div>
                {result.ticket && (
                  <div className="space-y-2 rounded-lg bg-muted p-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ticket</span>
                      <span className="font-mono">{result.ticket.ticket_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant="secondary" className="capitalize">
                        {result.ticket.status}
                      </Badge>
                    </div>
                    {result.ticket.used_at && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Used At</span>
                        <span>{new Date(result.ticket.used_at).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// QR Scanner Component
function QRScanner({
  onScan,
  isVerifying,
}: {
  onScan: (data: string) => void
  isVerifying: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hasCamera, setHasCamera] = useState(true)
  const [isScanning, setIsScanning] = useState(false)

  useEffect(() => {
    let stream: MediaStream | null = null

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setIsScanning(true)
        }
      } catch {
        setHasCamera(false)
      }
    }

    startCamera()

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  // Simple barcode detection using BarcodeDetector API (if available)
  useEffect(() => {
    if (!isScanning || isVerifying) return

    const detectBarcode = async () => {
      if (!videoRef.current || !("BarcodeDetector" in window)) return

      try {
        // @ts-expect-error - BarcodeDetector is not in TypeScript types
        const detector = new BarcodeDetector({ formats: ["qr_code"] })
        const barcodes = await detector.detect(videoRef.current)
        
        if (barcodes.length > 0) {
          onScan(barcodes[0].rawValue)
        }
      } catch {
        // Silently fail - continue scanning
      }
    }

    const interval = setInterval(detectBarcode, 500)
    return () => clearInterval(interval)
  }, [isScanning, isVerifying, onScan])

  if (!hasCamera) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <Camera className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">
          Camera access denied or not available.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Please use manual entry instead.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-48 w-48 rounded-lg border-2 border-dashed border-white/50" />
        </div>
        {isVerifying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Spinner className="h-8 w-8 text-white" />
          </div>
        )}
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Position the QR code within the frame
      </p>
    </div>
  )
}
