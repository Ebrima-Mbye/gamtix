"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { Header } from "@/components/header"
import { ArrowLeft, CheckCircle, CreditCard, Phone, Ticket } from "lucide-react"
import { toast } from "sonner"

type CartData = {
  eventId: string
  eventTitle: string
  items: Array<{
    categoryId: string
    quantity: number
    price: number
    name: string
  }>
  totalAmount: number
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-GM", {
    style: "currency",
    currency: "GMD",
    minimumFractionDigits: 0,
  }).format(price)
}

export default function CheckoutPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartData | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<"mobile" | "card">("mobile")
  const [isComplete, setIsComplete] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)

  useEffect(() => {
    const cartData = sessionStorage.getItem("checkout_cart")
    if (!cartData) {
      router.push("/events")
      return
    }
    setCart(JSON.parse(cartData))
  }, [router])

  const handlePayment = async () => {
    if (!cart) return

    setIsProcessing(true)

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: cart.eventId,
          items: cart.items,
          paymentMethod,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.setItem("redirect_after_login", "/checkout")
          toast.error("Please log in to complete your purchase")
          router.push("/login")
          return
        }
        throw new Error(data.error || "Payment failed")
      }

      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000))

      setOrderId(data.orderId)
      setIsComplete(true)
      sessionStorage.removeItem("checkout_cart")
      toast.success("Payment successful! Your tickets are ready.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment failed")
    } finally {
      setIsProcessing(false)
    }
  }

  if (!cart) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Spinner className="h-10 w-10" />
        </div>
      </div>
    )
  }

  if (isComplete) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <Card className="mx-auto max-w-md text-center">
            <CardContent className="pt-8">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
                <CheckCircle className="h-10 w-10 text-success" />
              </div>
              <h1 className="mb-2 text-2xl font-bold text-foreground">Payment Successful!</h1>
              <p className="mb-6 text-muted-foreground">
                Your tickets have been confirmed and sent to your email and phone.
              </p>
              <div className="mb-6 rounded-lg bg-muted p-4">
                <p className="text-sm text-muted-foreground">Order Reference</p>
                <p className="font-mono text-lg font-semibold">{orderId}</p>
              </div>
              <div className="flex flex-col gap-3">
                <Button asChild>
                  <Link href="/dashboard/tickets">
                    <Ticket className="mr-2 h-4 w-4" />
                    View My Tickets
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/events">Browse More Events</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Button asChild variant="ghost" size="sm" className="mb-6">
          <Link href={`/events/${cart.eventId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Event
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Payment Methods */}
          <div>
            <h1 className="mb-6 text-2xl font-bold text-foreground">Checkout</h1>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">Select Payment Method</h2>

              <Card
                className={`cursor-pointer transition-colors ${
                  paymentMethod === "mobile"
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover:border-muted-foreground/50"
                }`}
                onClick={() => setPaymentMethod("mobile")}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Phone className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">Mobile Money</h3>
                    <p className="text-sm text-muted-foreground">
                      Pay with Africell Money, QMoney, or other mobile wallets
                    </p>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-full border-2 ${
                      paymentMethod === "mobile"
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/30"
                    }`}
                  >
                    {paymentMethod === "mobile" && (
                      <div className="flex h-full items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card
                className={`cursor-pointer transition-colors ${
                  paymentMethod === "card"
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover:border-muted-foreground/50"
                }`}
                onClick={() => setPaymentMethod("card")}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <CreditCard className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">Credit/Debit Card</h3>
                    <p className="text-sm text-muted-foreground">
                      Pay securely with Visa, Mastercard, or other cards
                    </p>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-full border-2 ${
                      paymentMethod === "card"
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/30"
                    }`}
                  >
                    {paymentMethod === "card" && (
                      <div className="flex h-full items-center justify-center">
                        <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <p className="text-center text-sm text-muted-foreground">
                This is a simulated payment. No real transaction will occur.
              </p>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-muted p-3">
                  <h3 className="font-semibold text-foreground">{cart.eventTitle}</h3>
                </div>

                <div className="space-y-2">
                  {cart.items.map((item) => (
                    <div key={item.categoryId} className="flex justify-between">
                      <span className="text-muted-foreground">
                        {item.name} x {item.quantity}
                      </span>
                      <span className="font-medium">{formatPrice(item.quantity * item.price)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(cart.totalAmount)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePayment}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Spinner className="mr-2 h-4 w-4" />
                      Processing Payment...
                    </>
                  ) : (
                    <>Pay {formatPrice(cart.totalAmount)}</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
