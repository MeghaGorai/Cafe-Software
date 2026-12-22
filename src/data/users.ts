import type { CafeRole } from '../types/cafe'

export interface User {
  id: string
  name: string
  role: CafeRole
  designation: string
  pin: string
  avatarInitials: string
  onShift?: boolean
}

export interface CurrentUser {
  id: string
  name: string
  role: CafeRole
  designation: string
}

export const seedUsers: User[] = [
  {
    id: 'u1',
    name: 'Chef Rohan',
    role: 'MANAGER',
    designation: 'Owner / Manager',
    pin: '1234',
    avatarInitials: 'CR',
    onShift: true,
  },
  {
    id: 'u2',
    name: 'Rahul Das',
    role: 'CASHIER',
    designation: 'Cashier',
    pin: '1111',
    avatarInitials: 'RD',
    onShift: true,
  },
  {
    id: 'u3',
    name: 'Priya Sen',
    role: 'CASHIER',
    designation: 'Barista',
    pin: '2222',
    avatarInitials: 'PS',
    onShift: true,
  },
  {
    id: 'u4',
    name: 'Amit Roy',
    role: 'WAITER',
    designation: 'Floor Waiter',
    pin: '3333',
    avatarInitials: 'AR',
    onShift: true,
  },
]

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}
