"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"
import { TicketIcon } from "lucide-react"

export default function VerifyPage() {
  const router = useRouter()
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleVerify() {
    if (otp.length !== 6) {
      toast.error("Please enter the complete code")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: otp, type: "email" }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Verification failed")
        return
      }

      toast.success("Account verified!")
      router.push("/dashboard")
      router.refresh()
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  function handleSkip() {
    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-secondary/30">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link href="/" className="inline-flex items-center justify-center gap-2 mb-4">
            <TicketIcon className="h-8 w-8 text-primary" />
            <span className="font-bold text-2xl">GamTix</span>
          </Link>
          <CardTitle>Verify your account</CardTitle>
          <CardDescription>
            Enter the 6-digit code sent to your email or phone
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <InputOTP maxLength={6} value={otp} onChange={setOtp}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-sm text-muted-foreground text-center">
            Check your console for the OTP code (development mode)
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button onClick={handleVerify} className="w-full" disabled={loading || otp.length !== 6}>
            {loading ? <Spinner className="mr-2" /> : null}
            Verify Account
          </Button>
          <Button variant="ghost" onClick={handleSkip} className="w-full">
            Skip for now
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
