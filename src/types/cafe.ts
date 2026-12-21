export type Category = 'Coffee & Espresso' | 'Cold Brews & Iced' | 'Bakery & Food' | 'Combos & Specials'
export type Station = 'Barista' | 'Kitchen'
export type OrderType = 'Dine-In' | 'Takeaway' | 'Delivery'
export type PaymentMode = 'UPI' | 'Cash' | 'Card'
export type KdsStatus = 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED'
export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'BILL_PRINTED'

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
}
export interface CafeTable {
  id: string
  number: string
  area: 'Indoor' | 'Outdoor'
  seats: number
  status: TableStatus
  activeOrderId?: string
  occupiedAt?: string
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
