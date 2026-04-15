import { sql } from "./db";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import crypto from "crypto";
import { useMockData, mockUsers } from "./mock-data";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  if (useMockData()) {
    return true;
  }
  return bcrypt.compare(password, hash);
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function createSession(userId: string): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  if (!useMockData() && sql) {
    await sql`INSERT INTO sessions (user_id, token, expires_at) VALUES (${userId}, ${token}, ${expiresAt.toISOString()})`;
  }
  const cookieStore = await cookies();
  cookieStore.set("session_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
  return token;
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;
  if (!token) return null;
  if (useMockData()) {
    return {
      user_id: mockUsers[2].id,
      email: mockUsers[2].email,
      phone: mockUsers[2].phone,
      full_name: mockUsers[2].name,
      role: mockUsers[2].role,
      email_verified: mockUsers[2].email_verified,
      phone_verified: mockUsers[2].phone_verified,
    };
  }
  if (!sql) return null;
  const sessions =
    await sql`SELECT s.*, u.id as user_id, u.email, u.phone, u.full_name, u.role FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ${token} AND s.expires_at > NOW()`;
  if (sessions.length === 0) return null;
  return sessions[0];
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;
  if (token) {
    if (!useMockData() && sql) {
      await sql`DELETE FROM sessions WHERE token = ${token}`;
    }
    cookieStore.delete("session_token");
  }
}

export async function getCurrentUser() {
  if (useMockData()) {
    return {
      id: mockUsers[2].id,
      email: mockUsers[2].email,
      phone: mockUsers[2].phone,
      name: mockUsers[2].name,
      full_name: mockUsers[2].name,
      role: mockUsers[2].role,
      email_verified: mockUsers[2].email_verified,
      phone_verified: mockUsers[2].phone_verified,
      is_active: mockUsers[2].is_active,
    };
  }
  const session = await getSession();
  if (!session) return null;
  return {
    id: session.user_id,
    email: session.email,
    phone: session.phone,
    name: session.full_name,
    full_name: session.full_name,
    role: session.role,
    email_verified: session.email_verified,
    phone_verified: session.phone_verified,
    is_active: session.is_active,
  };
}

export async function createUser(data: {
  email?: string;
  phone?: string;
  password: string;
  fullName: string;
  role?: "attendee" | "organizer" | "admin";
}) {
  if (useMockData()) {
    return {
      id: crypto.randomUUID(),
      email: data.email || "",
      phone: data.phone || "",
      password_hash: await hashPassword(data.password),
      full_name: data.fullName,
      name: data.fullName,
      role: data.role || "attendee",
      email_verified: false,
      phone_verified: false,
      is_active: true,
      created_at: new Date(),
    };
  }
  if (!sql) throw new Error("Database not configured");
  const passwordHash = await hashPassword(data.password);
  const role = data.role || "attendee";
  const result =
    await sql`INSERT INTO users (email, phone, password_hash, full_name, role) VALUES (${data.email || null}, ${data.phone || null}, ${passwordHash}, ${data.fullName}, ${role}) RETURNING id, email, phone, full_name, role, email_verified, phone_verified, created_at`;
  return result[0];
}

export async function findUserByEmail(email: string) {
  if (useMockData()) return null;
  if (!sql) return null;
  const users = await sql`SELECT * FROM users WHERE email = ${email}`;
  return users[0] || null;
}

export async function findUserByPhone(phone: string) {
  if (useMockData()) return null;
  if (!sql) return null;
  const users = await sql`SELECT * FROM users WHERE phone = ${phone}`;
  return users[0] || null;
}

export async function findUserById(id: string) {
  if (useMockData()) {
    const user = mockUsers.find((u) => u.id === id);
    return user ? { ...user, full_name: user.name } : null;
  }
  if (!sql) return null;
  const users = await sql`SELECT * FROM users WHERE id = ${id}`;
  return users[0] || null;
}

export async function createOTP(userId: string, type: "email" | "phone") {
  const code = generateOTP();
  if (useMockData()) return code;
  if (!sql) throw new Error("Database not configured");
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await sql`DELETE FROM otp_codes WHERE user_id = ${userId} AND type = ${type}`;
  await sql`INSERT INTO otp_codes (user_id, code, type, expires_at) VALUES (${userId}, ${code}, ${type}, ${expiresAt.toISOString()})`;
  return code;
}

export async function verifyOTP(
  userId: string,
  code: string,
  type: "email" | "phone",
) {
  if (useMockData()) return code.length === 6;
  if (!sql) return false;
  const otps =
    await sql`SELECT * FROM otp_codes WHERE user_id = ${userId} AND code = ${code} AND type = ${type} AND expires_at > NOW() AND used = false`;
  if (otps.length === 0) return false;
  await sql`UPDATE otp_codes SET used = true WHERE id = ${otps[0].id}`;
  if (type === "email") {
    await sql`UPDATE users SET email_verified = true WHERE id = ${userId}`;
  } else {
    await sql`UPDATE users SET phone_verified = true WHERE id = ${userId}`;
  }
  return true;
}

export function isOrganizer(role: string) {
  return role === "organizer" || role === "admin";
}

export function isAdmin(role: string) {
  return role === "admin";
}
