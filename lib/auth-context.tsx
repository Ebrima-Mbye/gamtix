"use client"

import { createContext, useContext, ReactNode } from "react"

export type User = {
  id: string
  email: string | null
  phone: string | null
  full_name: string
  role: "attendee" | "organizer" | "admin"
}

type AuthContextType = {
  user: User | null
}

const AuthContext = createContext<AuthContextType>({ user: null })

export function AuthProvider({ user, children }: { user: User | null; children: ReactNode }) {
  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
