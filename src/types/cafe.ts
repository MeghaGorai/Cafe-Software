export type Category = 'Coffee & Espresso' | 'Cold Brews & Iced' | 'Bakery & Food' | 'Combos & Specials'
export type Station = 'Barista' | 'Kitchen'
export type OrderType = 'Dine-In' | 'Takeaway' | 'Delivery'
export type PaymentMode = 'UPI' | 'Cash' | 'Card'
export type KdsStatus = 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'
export type TableStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'BILL_REQUESTED' | 'PAID'
export type ReservationStatus = 'Pending' | 'Confirmed' | 'Seated' | 'No-Show' | 'Cancelled'
export type CafeRole = 'WAITER' | 'CASHIER' | 'MANAGER'
export type ViewName = 'dashboard' | 'pos' | 'tables' | 'reservations' | 'kds' | 'customers' | 'discounts' | 'reports' | 'inventory' | 'staff' | 'settings'

export const ALLOWED_ROLES_BY_VIEW: Record<ViewName, CafeRole[]> = {
  dashboard: ['MANAGER'],
  pos: ['MANAGER', 'CASHIER', 'WAITER'],
  tables: ['MANAGER', 'CASHIER', 'WAITER'],
  reservations: ['MANAGER', 'CASHIER'],
  kds: ['MANAGER', 'CASHIER', 'WAITER'],
  customers: ['MANAGER', 'CASHIER'],
  discounts: ['MANAGER', 'CASHIER'],
  reports: ['MANAGER', 'CASHIER'],
  inventory: ['MANAGER'],
  staff: ['MANAGER'],
  settings: ['MANAGER'],
}

export interface AuditLogEntry {
  id: string
  action: 'VOID_ORDER' | 'REFUND_ORDER' | 'DISCOUNT_OVERRIDE'
  orderId?: string
  orderNumber?: string
  reason: string
  performedBy: string
  createdAt: string
}

export interface MenuItem {
  id: string
  name: string
  category: Category
  price: number
  station: Station
  emoji: string
  available: boolean
}
export interface CartItem {
  key: string
  menuItem: MenuItem
  quantity: number
  modifiers: string[]
  unitPrice: number
  note?: string
}
export interface CafeOrder {
  id: string
  number: string
  createdAt: string
  items: CartItem[]
  subtotal: number
  gst: number
  total: number
  paymentMode: PaymentMode
  orderType: OrderType
  tableId?: string
  kdsStatus: KdsStatus
  completedAt?: string
  createdBy?: string
  customerId?: string
  customerName?: string
  discountCode?: string
  discountAmount?: number
  voidReason?: string
  voidedBy?: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  visits: number
  totalSpent: number
  loyaltyPoints: number
  lastVisit: string
}

export interface Discount {
  id: string
  code: string
  title: string
  type: 'PERCENT' | 'FLAT'
  value: number
  minOrderAmount: number
  isActive: boolean
  createdBy: string
  createdAt: string
  validity?: string
}
export interface CafeTable {
  id: string
  number: string
  area: 'Indoor' | 'Outdoor'
  seats: number
  status: TableStatus
  activeOrderId?: string
  occupiedAt?: string
  reservationId?: string
  reservedGuestName?: string
  reservedTime?: string
}

export interface Reservation {
  id: string
  guestName: string
  phone: string
  partySize: number
  timeSlot: string
  tableId?: string
  status: ReservationStatus
  source: 'Website' | 'Phone' | 'Walk-in'
  notes?: string
  createdAt: string
}
export interface Ingredient {
  id: string
  name: string
  quantity: number
  unit: string
  threshold: number
}
export interface CafeState {
  orders: CafeOrder[]
  tables: CafeTable[]
  inventory: Ingredient[]
}
