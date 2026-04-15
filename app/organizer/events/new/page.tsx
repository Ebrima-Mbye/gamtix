"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

type TicketCategory = {
  id: string
  name: string
  description: string
  price: number
  quantity: number
}

export default function NewEventPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [venue, setVenue] = useState("")
  const [location, setLocation] = useState("")
  const [eventDate, setEventDate] = useState("")
  const [eventTime, setEventTime] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [categories, setCategories] = useState<TicketCategory[]>([
    { id: "1", name: "Regular", description: "Standard admission", price: 500, quantity: 100 },
  ])

  const addCategory = () => {
    setCategories([
      ...categories,
      {
        id: Date.now().toString(),
        name: "",
        description: "",
        price: 0,
        quantity: 0,
      },
    ])
  }

  const updateCategory = (id: string, field: keyof TicketCategory, value: string | number) => {
    setCategories(
      categories.map((cat) => (cat.id === id ? { ...cat, [field]: value } : cat))
    )
  }

  const removeCategory = (id: string) => {
    if (categories.length > 1) {
      setCategories(categories.filter((cat) => cat.id !== id))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !venue || !eventDate || !eventTime) {
      toast.error("Please fill in all required fields")
      return
    }

    if (categories.some((cat) => !cat.name || cat.price <= 0 || cat.quantity <= 0)) {
      toast.error("Please fill in all ticket category details")
      return
    }

    setIsSubmitting(true)

    try {
      const eventDateTime = new Date(`${eventDate}T${eventTime}`)

      const response = await fetch("/api/organizer/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          venue,
          location,
          eventDate: eventDateTime.toISOString(),
          imageUrl,
          categories: categories.map((cat) => ({
            name: cat.name,
            description: cat.description,
            price: cat.price,
            quantity: cat.quantity,
          })),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to create event")
      }

      const data = await response.json()
      toast.success("Event created successfully!")
      router.push(`/organizer/events/${data.eventId}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create event")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link href="/organizer/events">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Events
        </Link>
      </Button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Create New Event</h1>
        <p className="text-muted-foreground">Fill in the details for your event</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Event Details */}
          <Card>
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="title">Event Title *</FieldLabel>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter event title"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your event"
                    rows={4}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="venue">Venue *</FieldLabel>
                  <Input
                    id="venue"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g., Independence Stadium"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="location">Location</FieldLabel>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Banjul, The Gambia"
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="date">Event Date *</FieldLabel>
                    <Input
                      id="date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="time">Start Time *</FieldLabel>
                    <Input
                      id="time"
                      type="time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      required
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="image">Event Image URL</FieldLabel>
                  <Input
                    id="image"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                  />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          {/* Ticket Categories */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Ticket Categories</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addCategory}>
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {categories.map((category, index) => (
                  <div key={category.id} className="rounded-lg border p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-medium">Category {index + 1}</span>
                      {categories.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCategory(category.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                    <FieldGroup>
                      <Field>
                        <FieldLabel>Name *</FieldLabel>
                        <Input
                          value={category.name}
                          onChange={(e) => updateCategory(category.id, "name", e.target.value)}
                          placeholder="e.g., VIP, Regular, Student"
                        />
                      </Field>
                      <Field>
                        <FieldLabel>Description</FieldLabel>
                        <Input
                          value={category.description}
                          onChange={(e) => updateCategory(category.id, "description", e.target.value)}
                          placeholder="Brief description"
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field>
                          <FieldLabel>Price (GMD) *</FieldLabel>
                          <Input
                            type="number"
                            min="0"
                            value={category.price || ""}
                            onChange={(e) => updateCategory(category.id, "price", parseFloat(e.target.value) || 0)}
                            placeholder="500"
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Quantity *</FieldLabel>
                          <Input
                            type="number"
                            min="1"
                            value={category.quantity || ""}
                            onChange={(e) => updateCategory(category.id, "quantity", parseInt(e.target.value) || 0)}
                            placeholder="100"
                          />
                        </Field>
                      </div>
                    </FieldGroup>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <Link href="/organizer/events">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Creating...
              </>
            ) : (
              "Create Event"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
