// Mock data for frontend-only presentation
// This data simulates database responses without requiring a database connection

import type { User, Event, Ticket, Order, TicketCategory } from "./db";

// Mock Users
export const mockUsers: User[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    email: "admin@gamtix.gm",
    phone: "+2207001234",
    password_hash: "$2a$12$mockHashForAdminUser123456789",
    name: "Admin User",
    role: "admin",
    email_verified: true,
    phone_verified: true,
    is_active: true,
    created_at: new Date("2024-01-01"),
    updated_at: new Date("2024-01-01"),
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    email: "organizer@gamtix.gm",
    phone: "+2207001235",
    password_hash: "$2a$12$mockHashForOrganizerUser123456",
    name: "Event Organizer",
    role: "organizer",
    email_verified: true,
    phone_verified: true,
    is_active: true,
    created_at: new Date("2024-01-15"),
    updated_at: new Date("2024-01-15"),
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440003",
    email: "attendee@gamtix.gm",
    phone: "+2207001236",
    password_hash: "$2a$12$mockHashForAttendeeUser123456",
    name: "John Attendee",
    role: "attendee",
    email_verified: true,
    phone_verified: true,
    is_active: true,
    created_at: new Date("2024-02-01"),
    updated_at: new Date("2024-02-01"),
  },
];

// Mock Events
export const mockEvents: Event[] = [
  {
    id: "660e8400-e29b-41d4-a716-446655440001",
    organizer_id: "550e8400-e29b-41d4-a716-446655440002",
    title: "Banjul Music Festival 2026",
    description:
      "Join us for the biggest music festival in The Gambia featuring local and international artists. Experience three days of incredible performances, food, and culture.",
    venue: "Independence Stadium",
    location: "Bakau, Banjul",
    event_date: new Date("2026-07-15T18:00:00Z"),
    event_end_date: new Date("2026-07-17T23:00:00Z"),
    image_url:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800",
    is_featured: true,
    is_published: true,
    is_active: true,
    created_at: new Date("2024-03-01"),
    updated_at: new Date("2024-03-01"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440002",
    organizer_id: "550e8400-e29b-41d4-a716-446655440002",
    title: "Comedy Night with Gambian Stars",
    description:
      "Laugh out loud with The Gambia's funniest comedians. An evening of entertainment and good vibes.",
    venue: "Kairaba Hotel Conference Center",
    location: "Kololi, Serrekunda",
    event_date: new Date("2026-05-20T20:00:00Z"),
    event_end_date: new Date("2026-05-20T23:30:00Z"),
    image_url:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800",
    is_featured: false,
    is_published: true,
    is_active: true,
    created_at: new Date("2024-03-10"),
    updated_at: new Date("2024-03-10"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440003",
    organizer_id: "550e8400-e29b-41d4-a716-446655440002",
    title: "Gambia Tech Conference 2026",
    description:
      "Connect with tech entrepreneurs, developers, and innovators. Keynote speeches, workshops, and networking opportunities.",
    venue: "The Gambia Chamber of Commerce",
    location: "Banjul",
    event_date: new Date("2026-06-10T09:00:00Z"),
    event_end_date: new Date("2026-06-10T18:00:00Z"),
    image_url:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
    is_featured: true,
    is_published: true,
    is_active: true,
    created_at: new Date("2024-03-15"),
    updated_at: new Date("2024-03-15"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440004",
    organizer_id: "550e8400-e29b-41d4-a716-446655440002",
    title: "Roots Homecoming Festival",
    description:
      "Celebrate heritage and culture with music, dance, and storytelling. A tribute to our roots and ancestry.",
    venue: "Kunta Kinteh Island",
    location: "James Island, Gambia River",
    event_date: new Date("2026-08-01T10:00:00Z"),
    event_end_date: new Date("2026-08-03T20:00:00Z"),
    image_url:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800",
    is_featured: true,
    is_published: true,
    is_active: true,
    created_at: new Date("2024-03-20"),
    updated_at: new Date("2024-03-20"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440005",
    organizer_id: "550e8400-e29b-41d4-a716-446655440002",
    title: "Banjul Fashion Week",
    description:
      "Showcasing the best of African fashion with local and international designers. Runway shows, exhibitions, and after-parties.",
    venue: "Coco Ocean Resort & Spa",
    location: "Cape Point, Banjul",
    event_date: new Date("2026-09-12T19:00:00Z"),
    event_end_date: new Date("2026-09-14T23:00:00Z"),
    image_url:
      "https://images.unsplash.com/photo-1558769132-cb1aea8f975b?w=800",
    is_featured: false,
    is_published: true,
    is_active: true,
    created_at: new Date("2024-03-25"),
    updated_at: new Date("2024-03-25"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440006",
    organizer_id: "550e8400-e29b-41d4-a716-446655440002",
    title: "Sports Gala Night",
    description:
      "An evening celebrating Gambian sports achievements with awards, performances, and networking.",
    venue: "Friendship Hostel Sports Complex",
    location: "Bakau",
    event_date: new Date("2026-10-05T18:30:00Z"),
    event_end_date: new Date("2026-10-05T22:00:00Z"),
    image_url:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
    is_featured: false,
    is_published: true,
    is_active: true,
    created_at: new Date("2024-04-01"),
    updated_at: new Date("2024-04-01"),
  },
];

// Mock Ticket Categories
export const mockTicketCategories: TicketCategory[] = [
  {
    id: "770e8400-e29b-41d4-a716-446655440001",
    event_id: "660e8400-e29b-41d4-a716-446655440001",
    name: "VIP Pass",
    description:
      "All-access VIP experience with premium seating, backstage access, and exclusive merchandise",
    price: 2500.0,
    total_quantity: 100,
    available_quantity: 45,
    created_at: new Date("2024-03-01"),
  },
  {
    id: "770e8400-e29b-41d4-a716-446655440002",
    event_id: "660e8400-e29b-41d4-a716-446655440001",
    name: "Regular Entry",
    description: "General admission to all festival stages and activities",
    price: 500.0,
    total_quantity: 5000,
    available_quantity: 1234,
    created_at: new Date("2024-03-01"),
  },
  {
    id: "770e8400-e29b-41d4-a716-446655440003",
    event_id: "660e8400-e29b-41d4-a716-446655440002",
    name: "Premium Table",
    description: "Reserved table for 4 with complimentary drinks",
    price: 1200.0,
    total_quantity: 50,
    available_quantity: 12,
    created_at: new Date("2024-03-10"),
  },
  {
    id: "770e8400-e29b-41d4-a716-446655440004",
    event_id: "660e8400-e29b-41d4-a716-446655440002",
    name: "General Admission",
    description: "Standing room entry",
    price: 300.0,
    total_quantity: 500,
    available_quantity: 245,
    created_at: new Date("2024-03-10"),
  },
  {
    id: "770e8400-e29b-41d4-a716-446655440005",
    event_id: "660e8400-e29b-41d4-a716-446655440003",
    name: "Full Conference Pass",
    description:
      "Access to all sessions, workshops, and networking events with lunch included",
    price: 750.0,
    total_quantity: 300,
    available_quantity: 87,
    created_at: new Date("2024-03-15"),
  },
];

// Mock Tickets
export const mockTickets: Ticket[] = [
  {
    id: "880e8400-e29b-41d4-a716-446655440001",
    ticket_number: "GT-260415-ABC001",
    ticket_id: "GT260415ABC001",
    user_id: "550e8400-e29b-41d4-a716-446655440003",
    event_id: "660e8400-e29b-41d4-a716-446655440001",
    category_id: "770e8400-e29b-41d4-a716-446655440002",
    status: "valid",
    qr_code_data: "GT260415ABC001",
    purchased_at: new Date("2024-04-10"),
    used_at: null,
    verified_by: null,
  },
  {
    id: "880e8400-e29b-41d4-a716-446655440002",
    ticket_number: "GT-260415-ABC002",
    ticket_id: "GT260415ABC002",
    user_id: "550e8400-e29b-41d4-a716-446655440003",
    event_id: "660e8400-e29b-41d4-a716-446655440003",
    category_id: "770e8400-e29b-41d4-a716-446655440005",
    status: "valid",
    qr_code_data: "GT260415ABC002",
    purchased_at: new Date("2024-04-12"),
    used_at: null,
    verified_by: null,
  },
];

// Mock Orders
export const mockOrders: Order[] = [
  {
    id: "990e8400-e29b-41d4-a716-446655440001",
    user_id: "550e8400-e29b-41d4-a716-446655440003",
    total_amount: 500.0,
    payment_status: "completed",
    payment_method: "mobile_money",
    transaction_ref: "TXN-20240410-001",
    created_at: new Date("2024-04-10"),
  },
  {
    id: "990e8400-e29b-41d4-a716-446655440002",
    user_id: "550e8400-e29b-41d4-a716-446655440003",
    total_amount: 750.0,
    payment_status: "completed",
    payment_method: "credit_card",
    transaction_ref: "TXN-20240412-002",
    created_at: new Date("2024-04-12"),
  },
];

// Helper function to check if mock data should be used
export function useMockData(): boolean {
  return process.env.USE_MOCK_DATA === "true";
}

// Mock database query responses
export const mockDb = {
  users: {
    findByEmail: (email: string) => mockUsers.find((u) => u.email === email),
    findByPhone: (phone: string) => mockUsers.find((u) => u.phone === phone),
    findById: (id: string) => mockUsers.find((u) => u.id === id),
    getAll: () => mockUsers,
  },
  events: {
    findById: (id: string) => mockEvents.find((e) => e.id === id),
    getAll: () => mockEvents,
    getFeatured: () =>
      mockEvents.filter((e) => e.is_featured && e.is_published),
    getPublished: () => mockEvents.filter((e) => e.is_published),
    getByOrganizer: (organizerId: string) =>
      mockEvents.filter((e) => e.organizer_id === organizerId),
  },
  tickets: {
    findById: (id: string) => mockTickets.find((t) => t.id === id),
    findByTicketId: (ticketId: string) =>
      mockTickets.find((t) => t.ticket_id === ticketId),
    getByUser: (userId: string) =>
      mockTickets.filter((t) => t.user_id === userId),
    getByEvent: (eventId: string) =>
      mockTickets.filter((t) => t.event_id === eventId),
  },
  ticketCategories: {
    findById: (id: string) => mockTicketCategories.find((c) => c.id === id),
    getByEvent: (eventId: string) =>
      mockTicketCategories.filter((c) => c.event_id === eventId),
  },
  orders: {
    findById: (id: string) => mockOrders.find((o) => o.id === id),
    getByUser: (userId: string) =>
      mockOrders.filter((o) => o.user_id === userId),
  },
};

// Mock statistics for dashboards
export const mockStats = {
  admin: {
    totalUsers: 1247,
    totalEvents: 156,
    totalTicketsSold: 8934,
    totalRevenue: 4567890.0,
    recentUsers: mockUsers.slice(0, 5),
    recentEvents: mockEvents.slice(0, 5),
  },
  organizer: {
    totalEvents: 8,
    activeEvents: 6,
    totalTicketsSold: 543,
    totalRevenue: 271500.0,
    upcomingEvents: mockEvents
      .filter((e) => new Date(e.event_date) > new Date())
      .slice(0, 3),
  },
  attendee: {
    totalTickets: 2,
    upcomingEvents: 2,
    pastEvents: 0,
    totalSpent: 1250.0,
  },
};
