import { useEffect, useState } from 'react'
import {
  menuItems as seedMenu,
  seedCompletedOrders,
  seedCustomers,
  seedDiscounts,
  seedInventory,
  seedOrders,
  seedReservations,
  seedTables,
} from '../data/seedData'
import { getInitials, seedUsers, type CurrentUser, type User } from '../data/users'
import type {
  AuditLogEntry,
  CafeOrder,
  CafeRole,
  CafeTable,
  CartItem,
  Customer,
  Discount,
  Ingredient,
  KdsStatus,
  MenuItem,
  PaymentMode,
  Reservation,
  ReservationStatus,
  TableStatus,
} from '../types/cafe'

export const USERS_STORAGE_KEY = 'cafe_users'
export const CURRENT_USER_STORAGE_KEY = 'cafe_current_user'
export const MENU_STORAGE_KEY = 'cafe_menu'
export const TABLES_STORAGE_KEY = 'cafe_tables'
export const ORDERS_STORAGE_KEY = 'cafe_orders'
export const INVENTORY_STORAGE_KEY = 'cafe_inventory'
export const CUSTOMERS_STORAGE_KEY = 'cafe_customers'
export const DISCOUNTS_STORAGE_KEY = 'cafe_discounts'
export const AUDIT_STORAGE_KEY = 'cafe_audit_logs'
export const RESERVATIONS_STORAGE_KEY = 'cafe_reservations'

function normalizeRole(rawRole: unknown, designation?: string): CafeRole {
  if (rawRole === 'MANAGER' || rawRole === 'CASHIER' || rawRole === 'WAITER') return rawRole
  if (rawRole === 'STAFF') {
    return (designation ?? '').toLowerCase().includes('waiter') ? 'WAITER' : 'CASHIER'
  }
  return 'CASHIER'
}

function normalizeTableStatus(status: unknown): TableStatus {
  if (
    status === 'AVAILABLE' ||
    status === 'RESERVED' ||
    status === 'OCCUPIED' ||
    status === 'BILL_REQUESTED' ||
    status === 'PAID'
  ) {
    return status
  }
  if (status === 'BILL_PRINTED') return 'BILL_REQUESTED'
  return 'AVAILABLE'
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    if (!saved) return fallback
    return JSON.parse(saved) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or access errors in restricted browsers.
  }
}

function initialTables(): CafeTable[] {
  return seedTables.map((table) => {
    if (table.id === 'T2' || table.id === 'T5') {
      return {
        ...table,
        status: 'OCCUPIED' as TableStatus,
        activeOrderId: table.id === 'T2' ? 'active-1' : 'active-2',
        occupiedAt: new Date(Date.now() - 8 * 60_000).toISOString(),
      }
    }
    if (table.id === 'T3') {
      return {
        ...table,
        status: 'BILL_REQUESTED' as TableStatus,
        activeOrderId: 'active-3',
        occupiedAt: new Date(Date.now() - 24 * 60_000).toISOString(),
      }
    }
    if (table.id === 'T4') {
      return {
        ...table,
        status: 'RESERVED' as TableStatus,
        reservationId: 'res-2',
        reservedGuestName: 'Kavya Nair',
        reservedTime: '7:30 PM',
      }
    }
    if (table.id === 'O2') {
      return {
        ...table,
        status: 'RESERVED' as TableStatus,
        reservationId: 'res-4',
        reservedGuestName: 'Ishita Bose',
        reservedTime: '6:30 PM',
      }
    }
    return table
  })
}

function initialOrders(): CafeOrder[] {
  return [...seedOrders, ...seedCompletedOrders]
}

function normalizeDiscount(raw: Partial<Discount> & { minOrder?: number; active?: boolean }): Discount {
  return {
    id: raw.id ?? `disc-${crypto.randomUUID().slice(0, 8)}`,
    code: String(raw.code ?? '').trim().toUpperCase(),
    title: String(raw.title ?? '').trim(),
    type: raw.type === 'FLAT' ? 'FLAT' : 'PERCENT',
    value: Number(raw.value ?? 0),
    minOrderAmount: Number(raw.minOrderAmount ?? raw.minOrder ?? 0),
    isActive: typeof raw.isActive === 'boolean' ? raw.isActive : Boolean(raw.active ?? true),
    createdBy: raw.createdBy ?? 'Chef Rohan',
    createdAt: raw.createdAt ?? new Date().toISOString(),
    validity: raw.validity,
  }
}

function loadDiscounts(): Discount[] {
  const parsed = readJson<Array<Partial<Discount> & { minOrder?: number; active?: boolean }>>(
    DISCOUNTS_STORAGE_KEY,
    seedDiscounts
  )
  return Array.isArray(parsed) ? parsed.map(normalizeDiscount) : seedDiscounts
}

function loadUsers(): User[] {
  const parsed = readJson<Array<User & { role: unknown }>>(USERS_STORAGE_KEY, seedUsers)
  if (!Array.isArray(parsed) || parsed.length === 0) return seedUsers
  return parsed.map((user) => ({
    ...user,
    role: normalizeRole(user.role, user.designation),
  }))
}

function loadCurrentUser(): CurrentUser | null {
  const parsed = readJson<(Partial<CurrentUser> & { role?: unknown }) | null>(CURRENT_USER_STORAGE_KEY, null)
  if (
    parsed &&
    typeof parsed.id === 'string' &&
    typeof parsed.name === 'string' &&
    typeof parsed.designation === 'string'
  ) {
    return {
      id: parsed.id,
      name: parsed.name,
      role: normalizeRole(parsed.role, parsed.designation),
      designation: parsed.designation,
    }
  }
  return null
}

function loadTables(): CafeTable[] {
  const parsed = readJson<Array<CafeTable & { status: unknown }>>(TABLES_STORAGE_KEY, initialTables())
  if (!Array.isArray(parsed) || parsed.length === 0) return initialTables()
  return parsed.map((table) => ({
    ...table,
    status: normalizeTableStatus(table.status),
  }))
}

export function useCafeStore() {
  const [menu, setMenu] = useState<MenuItem[]>(() => {
    const saved = readJson<MenuItem[]>(MENU_STORAGE_KEY, seedMenu)
    return Array.isArray(saved) && saved.length > 0 ? saved : seedMenu
  })
  const [tables, setTables] = useState<CafeTable[]>(() => loadTables())
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readJson<AuditLogEntry[]>(AUDIT_STORAGE_KEY, [])
  )
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    const saved = readJson<Reservation[]>(RESERVATIONS_STORAGE_KEY, seedReservations)
    return Array.isArray(saved) ? saved : seedReservations
  })
  const [orders, setOrders] = useState<CafeOrder[]>(() => {
    const saved = readJson<CafeOrder[]>(ORDERS_STORAGE_KEY, initialOrders())
    return Array.isArray(saved) ? saved : initialOrders()
  })
  const [inventory, setInventory] = useState<Ingredient[]>(() => {
    const saved = readJson<Ingredient[]>(INVENTORY_STORAGE_KEY, seedInventory)
    return Array.isArray(saved) && saved.length > 0 ? saved : seedInventory
  })
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = readJson<Customer[]>(CUSTOMERS_STORAGE_KEY, seedCustomers)
    return Array.isArray(saved) ? saved : seedCustomers
  })
  const [discounts, setDiscounts] = useState<Discount[]>(() => loadDiscounts())
  const [cart, setCart] = useState<CartItem[]>([])
  const [users, setUsers] = useState<User[]>(() => loadUsers())
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => loadCurrentUser())

  useEffect(() => {
    writeJson(MENU_STORAGE_KEY, menu)
  }, [menu])

  useEffect(() => {
    writeJson(TABLES_STORAGE_KEY, tables)
  }, [tables])

  useEffect(() => {
    writeJson(ORDERS_STORAGE_KEY, orders)
  }, [orders])

  useEffect(() => {
    writeJson(INVENTORY_STORAGE_KEY, inventory)
  }, [inventory])

  useEffect(() => {
    writeJson(USERS_STORAGE_KEY, users)
  }, [users])

  useEffect(() => {
    writeJson(CUSTOMERS_STORAGE_KEY, customers)
  }, [customers])

  useEffect(() => {
    writeJson(AUDIT_STORAGE_KEY, auditLogs)
  }, [auditLogs])

  useEffect(() => {
    writeJson(RESERVATIONS_STORAGE_KEY, reservations)
  }, [reservations])

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) return
      if (event.newValue === null) return
      if (event.key === DISCOUNTS_STORAGE_KEY) {
        try {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) {
            setDiscounts(parsed.map(normalizeDiscount))
          }
        } catch {
          // Ignore malformed cross-tab discount payloads.
        }
        return
      }
      try {
        if (event.key === ORDERS_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) setOrders(parsed)
        } else if (event.key === TABLES_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) setTables(parsed)
        } else if (event.key === INVENTORY_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) setInventory(parsed)
        } else if (event.key === CUSTOMERS_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) setCustomers(parsed)
        } else if (event.key === USERS_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) setUsers(parsed)
        } else if (event.key === RESERVATIONS_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue)
          if (Array.isArray(parsed)) setReservations(parsed)
        }
      } catch {
        // Ignore malformed cross-tab payloads.
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const login = (user: User): CurrentUser => {
    const sessionUser: CurrentUser = {
      id: user.id,
      name: user.name,
      role: user.role,
      designation: user.designation,
    }
    writeJson(CURRENT_USER_STORAGE_KEY, sessionUser)
    setCurrentUser(sessionUser)
    return sessionUser
  }

  const logout = () => {
    try {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
    setCurrentUser(null)
    clearCart()
  }

  const addUser = (input: { name: string; role: CafeRole; designation: string; pin: string; onShift?: boolean }) => {
    const nextUser: User = {
      id: `u-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      role: input.role,
      designation: input.designation.trim(),
      pin: input.pin.trim(),
      avatarInitials: getInitials(input.name),
      onShift: input.onShift ?? true,
    }
    setUsers((current) => [...current, nextUser])
    return nextUser
  }

  const updateUser = (userId: string, input: { name: string; role: CafeRole; designation: string; pin: string }) => {
    const trimmedName = input.name.trim()
    const trimmedDesignation = input.designation.trim()
    const trimmedPin = input.pin.trim()
    setUsers((current) =>
      current.map((user) =>
        user.id === userId
          ? {
              ...user,
              name: trimmedName,
              role: input.role,
              designation: trimmedDesignation,
              pin: trimmedPin,
              avatarInitials: getInitials(trimmedName),
            }
          : user
      )
    )
    if (currentUser?.id === userId) {
      const updatedSession: CurrentUser = {
        id: userId,
        name: trimmedName,
        role: input.role,
        designation: trimmedDesignation,
      }
      setCurrentUser(updatedSession)
      writeJson(CURRENT_USER_STORAGE_KEY, updatedSession)
    }
  }

  const deleteUser = (userId: string) => {
    setUsers((current) => current.filter((user) => user.id !== userId))
  }

  const toggleShift = (userId: string) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === userId ? { ...user, onShift: !(user.onShift ?? false) } : user
      )
    )
  }

  const addCustomer = (input: { name: string; phone: string }) => {
    const customer: Customer = {
      id: `cust-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      phone: input.phone.trim(),
      visits: 1,
      totalSpent: 0,
      loyaltyPoints: 0,
      lastVisit: new Date().toISOString(),
    }
    setCustomers((current) => [customer, ...current])
    return customer
  }

  const addDiscount = (input: {
    code: string
    title: string
    type: 'PERCENT' | 'FLAT'
    value: number
    minOrderAmount: number
    isActive?: boolean
    validity?: string
  }) => {
    const discount: Discount = {
      id: `disc-${crypto.randomUUID().slice(0, 8)}`,
      code: input.code.trim().toUpperCase(),
      title: input.title.trim(),
      type: input.type,
      value: input.value,
      minOrderAmount: Math.max(0, input.minOrderAmount),
      isActive: input.isActive ?? true,
      createdBy: currentUser?.name ?? 'Manager',
      createdAt: new Date().toISOString(),
      validity: input.validity?.trim() || undefined,
    }
    setDiscounts((prev) => {
      const next = [discount, ...prev]
      writeJson(DISCOUNTS_STORAGE_KEY, next)
      return next
    })
    return discount
  }

  const updateDiscount = (
    discountId: string,
    input: {
      code: string
      title: string
      type: 'PERCENT' | 'FLAT'
      value: number
      minOrderAmount: number
      isActive: boolean
      validity?: string
    }
  ) => {
    setDiscounts((prev) => {
      const next = prev.map((discount) =>
        discount.id === discountId
          ? {
              ...discount,
              code: input.code.trim().toUpperCase(),
              title: input.title.trim(),
              type: input.type,
              value: input.value,
              minOrderAmount: Math.max(0, input.minOrderAmount),
              isActive: input.isActive,
              validity: input.validity?.trim() || undefined,
            }
          : discount
      )
      writeJson(DISCOUNTS_STORAGE_KEY, next)
      return next
    })
  }

  const toggleDiscount = (discountId: string) => {
    setDiscounts((prev) => {
      const next = prev.map((discount) =>
        discount.id === discountId ? { ...discount, isActive: !discount.isActive } : discount
      )
      writeJson(DISCOUNTS_STORAGE_KEY, next)
      return next
    })
  }

  const deleteDiscount = (discountId: string) => {
    setDiscounts((prev) => {
      const next = prev.filter((discount) => discount.id !== discountId)
      writeJson(DISCOUNTS_STORAGE_KEY, next)
      return next
    })
  }

  const addToCart = (item: CartItem) => {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.key === item.key)
      if (existing) {
        return current.map((cartItem) =>
          cartItem.key === item.key ? { ...cartItem, quantity: cartItem.quantity + item.quantity } : cartItem
        )
      }
      return [...current, item]
    })
  }

  const setCartQuantity = (key: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((item) => item.key !== key)
        : current.map((item) => (item.key === key ? { ...item, quantity } : item))
    )
  }

  const setCartNote = (key: string, note: string) => {
    setCart((current) => current.map((item) => (item.key === key ? { ...item, note } : item)))
  }

  const clearCart = () => setCart([])

  const submitOrder = (
    orderType: CafeOrder['orderType'],
    tableId: string | undefined,
    paymentMode: PaymentMode,
    options?: { customerId?: string; discountCode?: string }
  ) => {
    if (!cart.length) return null
    if (orderType === 'Dine-In' && !tableId) return null

    const rawSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const normalizedCode = options?.discountCode?.trim().toUpperCase() ?? ''
    const matchedDiscount = normalizedCode
      ? discounts.find((d) => d.isActive && d.code === normalizedCode && rawSubtotal >= d.minOrderAmount)
      : undefined
    const discountAmount = matchedDiscount
      ? Math.min(
          rawSubtotal,
          matchedDiscount.type === 'PERCENT'
            ? (rawSubtotal * matchedDiscount.value) / 100
            : matchedDiscount.value
        )
      : 0
    const subtotal = Math.max(0, rawSubtotal - discountAmount)
    const gst = subtotal * 0.05
    const total = subtotal + gst
    const customer = options?.customerId
      ? customers.find((item) => item.id === options.customerId)
      : undefined

    const order: CafeOrder = {
      id: crypto.randomUUID(),
      number: `BB-${Math.floor(1044 + Math.random() * 800)}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal,
      gst,
      total,
      paymentMode,
      orderType,
      tableId: orderType === 'Dine-In' ? tableId : undefined,
      kdsStatus: 'PENDING',
      createdBy: currentUser?.name ?? 'Unknown',
      customerId: customer?.id,
      customerName: customer?.name,
      discountCode: matchedDiscount?.code,
      discountAmount: discountAmount > 0 ? Number(discountAmount.toFixed(2)) : undefined,
    }

    setOrders((current) => [order, ...current])

    if (customer) {
      const earnedPoints = Math.max(1, Math.floor(total / 10))
      setCustomers((current) =>
        current.map((item) =>
          item.id === customer.id
            ? {
                ...item,
                visits: item.visits + 1,
                totalSpent: Number((item.totalSpent + total).toFixed(2)),
                loyaltyPoints: item.loyaltyPoints + earnedPoints,
                lastVisit: new Date().toISOString(),
              }
            : item
        )
      )
    }

    setInventory((current) =>
      current.map((ingredient) => {
        let deduction = 0
        cart.forEach((cartItem) => {
          if (cartItem.menuItem.station === 'Barista') {
            if (ingredient.id === 'beans') deduction += 0.02 * cartItem.quantity
            if (ingredient.id === 'paper-cups' || ingredient.id === 'cold-cups' || ingredient.id === 'lids') {
              deduction += cartItem.quantity
            }
            if (cartItem.modifiers.some((modifier) => modifier.includes('Oat')) && ingredient.id === 'oat-milk') {
              deduction += 0.1 * cartItem.quantity
            }
            if (cartItem.modifiers.some((modifier) => modifier.includes('Almond')) && ingredient.id === 'whole-milk') {
              deduction += 0.1 * cartItem.quantity
            }
            if (
              !cartItem.modifiers.some((modifier) => modifier.includes('Oat') || modifier.includes('Almond')) &&
              ingredient.id === 'whole-milk'
            ) {
              deduction += 0.15 * cartItem.quantity
            }
          } else if (ingredient.id === 'croissants' && cartItem.menuItem.id.includes('croissant')) {
            deduction += cartItem.quantity
          } else if (ingredient.id === 'bread' && cartItem.menuItem.id === 'sandwich') {
            deduction += 0.1 * cartItem.quantity
          }
        })
        return {
          ...ingredient,
          quantity: Math.max(0, Number((ingredient.quantity - deduction).toFixed(2))),
        }
      })
    )

    if (orderType === 'Dine-In' && tableId) {
      setTables((current) =>
        current.map((table) =>
          table.id === tableId
            ? {
                ...table,
                status: 'OCCUPIED' as TableStatus,
                activeOrderId: order.id,
                occupiedAt: new Date().toISOString(),
              }
            : table
        )
      )
    }

    clearCart()
    return order
  }

  const updateKdsStatus = (orderId: string, status: KdsStatus) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              kdsStatus: status,
              completedAt: status === 'COMPLETED' ? new Date().toISOString() : order.completedAt,
            }
          : order
      )
    )
    if (status === 'COMPLETED') {
      const completed = orders.find((order) => order.id === orderId)
      if (completed?.tableId) {
        setTables((current) =>
          current.map((table) =>
            table.id === completed.tableId && table.activeOrderId === orderId
              ? { ...table, status: 'BILL_REQUESTED' as TableStatus }
              : table
          )
        )
      }
    }
  }

  const voidOrder = (orderId: string, reason: string) => {
    const target = orders.find((order) => order.id === orderId)
    if (!target) return
    const actor = currentUser?.name ?? 'Manager'
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, kdsStatus: 'CANCELLED', voidReason: reason.trim() || 'Manager void', voidedBy: actor }
          : order
      )
    )
    setAuditLogs((current) => [
      {
        id: `audit-${crypto.randomUUID().slice(0, 8)}`,
        action: 'VOID_ORDER',
        orderId: target.id,
        orderNumber: target.number,
        reason: reason.trim() || 'Manager void',
        performedBy: actor,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ])
    if (target.tableId) {
      setTables((current) =>
        current.map((table) =>
          table.id === target.tableId && table.activeOrderId === orderId
            ? { ...table, status: 'AVAILABLE', activeOrderId: undefined, occupiedAt: undefined }
            : table
        )
      )
    }
  }

  const logAudit = (entry: Omit<AuditLogEntry, 'id' | 'createdAt' | 'performedBy'>) => {
    setAuditLogs((current) => [
      {
        ...entry,
        id: `audit-${crypto.randomUUID().slice(0, 8)}`,
        performedBy: currentUser?.name ?? 'Manager',
        createdAt: new Date().toISOString(),
      },
      ...current,
    ])
  }

  const addReservation = (input: {
    guestName: string
    phone: string
    partySize: number
    timeSlot: string
    source?: Reservation['source']
    notes?: string
  }) => {
    const next: Reservation = {
      id: `res-${crypto.randomUUID().slice(0, 8)}`,
      guestName: input.guestName.trim(),
      phone: input.phone.trim(),
      partySize: Math.max(1, input.partySize),
      timeSlot: input.timeSlot.trim(),
      status: 'Pending',
      source: input.source ?? 'Website',
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    }
    setReservations((current) => [next, ...current])
    return next
  }

  const assignReservationTable = (reservationId: string, tableId: string | undefined) => {
    const target = reservations.find((res) => res.id === reservationId)
    if (!target) return
    setReservations((current) =>
      current.map((res) => (res.id === reservationId ? { ...res, tableId: tableId || undefined } : res))
    )
    setTables((current) =>
      current.map((table) => {
        if (table.reservationId === reservationId && table.id !== tableId) {
          return {
            ...table,
            status: 'AVAILABLE' as TableStatus,
            reservationId: undefined,
            reservedGuestName: undefined,
            reservedTime: undefined,
          }
        }
        if (tableId && table.id === tableId && (target.status === 'Pending' || target.status === 'Confirmed')) {
          return {
            ...table,
            status: 'RESERVED' as TableStatus,
            reservationId,
            reservedGuestName: target.guestName,
            reservedTime: target.timeSlot,
          }
        }
        return table
      })
    )
  }

  const updateReservationStatus = (reservationId: string, status: ReservationStatus) => {
    const target = reservations.find((res) => res.id === reservationId)
    if (!target) return
    setReservations((current) =>
      current.map((res) => (res.id === reservationId ? { ...res, status } : res))
    )
    if (!target.tableId) return
    if (status === 'Confirmed') {
      setTables((current) =>
        current.map((table) =>
          table.id === target.tableId
            ? {
                ...table,
                status: 'RESERVED' as TableStatus,
                reservationId,
                reservedGuestName: target.guestName,
                reservedTime: target.timeSlot,
              }
            : table
        )
      )
    } else if (status === 'No-Show' || status === 'Cancelled') {
      setTables((current) =>
        current.map((table) =>
          table.id === target.tableId && table.reservationId === reservationId
            ? {
                ...table,
                status: 'AVAILABLE' as TableStatus,
                reservationId: undefined,
                reservedGuestName: undefined,
                reservedTime: undefined,
              }
            : table
        )
      )
    } else if (status === 'Seated') {
      setTables((current) =>
        current.map((table) =>
          table.id === target.tableId
            ? {
                ...table,
                status: 'OCCUPIED' as TableStatus,
                occupiedAt: new Date().toISOString(),
                reservationId: undefined,
                reservedGuestName: undefined,
                reservedTime: undefined,
              }
            : table
        )
      )
    }
  }

  const seatReservation = (reservationId: string): string | null => {
    const target = reservations.find((res) => res.id === reservationId)
    if (!target || !target.tableId) return null
    updateReservationStatus(reservationId, 'Seated')
    return target.tableId
  }

  const updateTableStatus = (tableId: string, status: TableStatus) => {
    const target = tables.find((table) => table.id === tableId)
    setTables((current) =>
      current.map((table) =>
        table.id === tableId
          ? {
              ...table,
              status,
              activeOrderId: status === 'AVAILABLE' ? undefined : table.activeOrderId,
              occupiedAt: status === 'AVAILABLE' ? undefined : table.occupiedAt,
              reservationId: status === 'AVAILABLE' || status === 'OCCUPIED' ? undefined : table.reservationId,
              reservedGuestName:
                status === 'AVAILABLE' || status === 'OCCUPIED' ? undefined : table.reservedGuestName,
              reservedTime: status === 'AVAILABLE' || status === 'OCCUPIED' ? undefined : table.reservedTime,
            }
          : table
      )
    )
    if (status === 'AVAILABLE' && target?.activeOrderId) {
      setOrders((current) =>
        current.map((order) =>
          order.id === target.activeOrderId && order.kdsStatus !== 'COMPLETED'
            ? { ...order, kdsStatus: 'COMPLETED', completedAt: new Date().toISOString() }
            : order
        )
      )
    }
  }

  const restock = (ingredientId: string, amount: number) => {
    if (amount <= 0) return
    setInventory((current) =>
      current.map((ingredient) =>
        ingredient.id === ingredientId
          ? { ...ingredient, quantity: Number((ingredient.quantity + amount).toFixed(2)) }
          : ingredient
      )
    )
  }

  const reset = () => {
    try {
      localStorage.removeItem(MENU_STORAGE_KEY)
      localStorage.removeItem(TABLES_STORAGE_KEY)
      localStorage.removeItem(ORDERS_STORAGE_KEY)
      localStorage.removeItem(INVENTORY_STORAGE_KEY)
      localStorage.removeItem(CUSTOMERS_STORAGE_KEY)
      localStorage.removeItem(DISCOUNTS_STORAGE_KEY)
      localStorage.removeItem(AUDIT_STORAGE_KEY)
      localStorage.removeItem(RESERVATIONS_STORAGE_KEY)
      localStorage.removeItem(USERS_STORAGE_KEY)
      localStorage.removeItem('bean-and-brew-cafe-v1')
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
    setMenu(seedMenu)
    setTables(initialTables())
    setOrders(initialOrders())
    setInventory(seedInventory)
    setCustomers(seedCustomers)
    setDiscounts(seedDiscounts)
    setAuditLogs([])
    setReservations(seedReservations)
    setUsers(seedUsers)
    clearCart()
  }

  return {
    menu,
    tables,
    orders,
    inventory,
    customers,
    discounts,
    auditLogs,
    reservations,
    users,
    currentUser,
    role: currentUser?.role ?? null,
    login,
    logout,
    addUser,
    updateUser,
    deleteUser,
    toggleShift,
    addCustomer,
    addDiscount,
    updateDiscount,
    toggleDiscount,
    toggleDiscountStatus: toggleDiscount,
    deleteDiscount,
    cart,
    addToCart,
    setCartQuantity,
    setCartNote,
    clearCart,
    submitOrder,
    updateKdsStatus,
    voidOrder,
    logAudit,
    addReservation,
    assignReservationTable,
    updateReservationStatus,
    seatReservation,
    updateTableStatus,
    restock,
    reset,
    resetDemoData: reset,
  }
}
