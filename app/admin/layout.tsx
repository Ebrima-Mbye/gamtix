"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Header } from "@/components/header"
import { Home, Users, Calendar, Ticket, Settings, Shield } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { data, isLoading } = useSWR("/api/auth/me", fetcher)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isLoading && data) {
      if (!data.user) {
        router.push("/login")
      } else if (data.user.role !== "admin") {
        router.push("/dashboard")
      }
    }
  }, [data, isLoading, router])

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Spinner className="h-10 w-10" />
        </div>
      </div>
    )
  }

  if (!data?.user || data.user.role !== "admin") {
    return null
  }

  const navItems = [
    { href: "/admin", label: "Overview", icon: Home },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/events", label: "Events", icon: Calendar },
    { href: "/admin/tickets", label: "Tickets", icon: Ticket },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header user={data.user} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-2 text-primary">
          <Shield className="h-5 w-5" />
          <span className="font-semibold">Admin Panel</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <nav className="sticky top-24 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Button
                    key={item.href}
                    asChild
                    variant={isActive ? "secondary" : "ghost"}
                    className="w-full justify-start"
                  >
                    <Link href={item.href}>
                      <item.icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </Link>
                  </Button>
                )
              })}
            </nav>
          </aside>

          {/* Mobile Navigation */}
          <nav className="flex gap-2 overflow-x-auto pb-4 lg:hidden">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Button
                  key={item.href}
                  asChild
                  variant={isActive ? "secondary" : "outline"}
                  size="sm"
                >
                  <Link href={item.href}>
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.label}
                  </Link>
                </Button>
              )
            })}
          </nav>

          {/* Main Content */}
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
