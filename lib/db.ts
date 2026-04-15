import { neon } from "@neondatabase/serverless";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

// Check if we should use mock data
const useMockData = process.env.USE_MOCK_DATA === "true";

// Create Neon SQL client (only if not using mock data)
const neonClient = useMockData ? null : neon(process.env.DATABASE_URL!);

// Create Prisma client with Neon adapter (only if not using mock data)
let prismaInstance: PrismaClient | null = null;
if (!useMockData && neonClient) {
  const adapter = new PrismaNeon(neonClient);
  prismaInstance = new PrismaClient({
    adapter,
    datasources: {
      db: {
        url: process.env.DATABASE_URL!,
      },
    },
  });
}

export const prisma = prismaInstance;
export const sql = neonClient;

// Type definitions for database tables
export interface User {
  id: string;
  email: string;
  phone: string;
  password_hash: string;
  name: string;
  role: "attendee" | "organizer" | "admin";
  email_verified: boolean;
  phone_verified: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Event {
  id: string;
  organizer_id: string;
  title: string;
  description: string | null;
  venue: string;
  location: string | null;
  event_date: Date;
  event_end_date: Date | null;
  image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface TicketCategory {
  id: string;
  event_id: string;
  name: string;
  description: string | null;
  price: number;
  total_quantity: number;
  available_quantity: number;
  created_at: Date;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  ticket_id: string;
  user_id: string;
  event_id: string;
  category_id: string;
  status: "valid" | "used" | "cancelled" | "expired";
  qr_code_data: string | null;
  purchased_at: Date;
  used_at: Date | null;
  verified_by: string | null;
}

export interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  payment_status: "pending" | "completed" | "failed" | "refunded";
  payment_method: string | null;
  transaction_ref: string | null;
  created_at: Date;
}

export interface OrderItem {
  id: string;
  order_id: string;
  ticket_id: string;
  price: number;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  created_at: Date;
}

export interface OtpCode {
  id: string;
  user_id: string;
  code: string;
  type: "phone" | "email" | "login";
  expires_at: Date;
  used: boolean;
  created_at: Date;
}
