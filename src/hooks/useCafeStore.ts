import { useEffect, useState } from 'react'
import { seedCompletedOrders, seedInventory, seedOrders, seedTables } from '../data/seedData'
import type { CafeOrder, CafeState, CartItem, KdsStatus, PaymentMode, TableStatus } from '../types/cafe'

const STORAGE_KEY = 'bean-and-brew-cafe-v1'

function initialState(): CafeState {
  const tables = seedTables.map((table) => {
    if (table.id === 'T2' || table.id === 'T5') {
      return { ...table, status: 'OCCUPIED' as TableStatus, activeOrderId: table.id === 'T2' ? 'active-1' : 'active-2', occupiedAt: new Date(Date.now() - 8 * 60_000).toISOString() }
    }
    if (table.id === 'T3') return { ...table, status: 'BILL_PRINTED' as TableStatus, activeOrderId: 'bill-t3', occupiedAt: new Date(Date.now() - 24 * 60_000).toISOString() }
    return table
  })
  return { tables, orders: [...seedOrders, ...seedCompletedOrders], inventory: seedInventory }
}

export function useCafeStore() {
  const [state, setState] = useState<CafeState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : initialState()
    } catch {
      return initialState()
    }
  })
  const [cart, setCart] = useState<CartItem[]>([])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const addToCart = (item: CartItem) => {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.key === item.key)
      if (existing) return current.map((cartItem) => cartItem.key === item.key ? { ...cartItem, quantity: cartItem.quantity + item.quantity } : cartItem)
      return [...current, item]
    })
  }

  const setCartQuantity = (key: string, quantity: number) => {
    setCart((current) => quantity <= 0 ? current.filter((item) => item.key !== key) : current.map((item) => item.key === key ? { ...item, quantity } : item))
  }

  const clearCart = () => setCart([])

  const submitOrder = (orderType: CafeOrder['orderType'], tableId: string | undefined, paymentMode: PaymentMode) => {
    if (!cart.length) return null
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const gst = subtotal * 0.05
    const order: CafeOrder = {
      id: crypto.randomUUID(),
      number: `BB-${Math.floor(1044 + Math.random() * 800)}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal,
      gst,
      total: subtotal + gst,
      paymentMode,
      orderType,
      tableId: orderType === 'Dine-In' ? tableId : undefined,
      kdsStatus: 'PENDING',
    }
    setState((current) => {
      const inventory = current.inventory.map((ingredient) => {
        let deduction = 0
        cart.forEach((cartItem) => {
          if (cartItem.menuItem.station === 'Barista') {
            if (ingredient.id === 'beans') deduction += 0.02 * cartItem.quantity
            if (ingredient.id === 'paper-cups' || ingredient.id === 'cold-cups' || ingredient.id === 'lids') deduction += cartItem.quantity
            if (cartItem.modifiers.some((modifier) => modifier.includes('Oat')) && ingredient.id === 'oat-milk') deduction += 0.1 * cartItem.quantity
            if (cartItem.modifiers.some((modifier) => modifier.includes('Almond')) && ingredient.id === 'whole-milk') deduction += 0.1 * cartItem.quantity
            if (!cartItem.modifiers.some((modifier) => modifier.includes('Oat') || modifier.includes('Almond')) && ingredient.id === 'whole-milk') deduction += 0.15 * cartItem.quantity
          } else if (ingredient.id === 'croissants' && cartItem.menuItem.id.includes('croissant')) deduction += cartItem.quantity
          else if (ingredient.id === 'bread' && cartItem.menuItem.id === 'sandwich') deduction += 0.1 * cartItem.quantity
        })
        return { ...ingredient, quantity: Math.max(0, Number((ingredient.quantity - deduction).toFixed(2))) }
      })
      const tables = orderType === 'Dine-In' && tableId
        ? current.tables.map((table) => table.id === tableId ? { ...table, status: 'OCCUPIED' as TableStatus, activeOrderId: order.id, occupiedAt: new Date().toISOString() } : table)
        : current.tables
      return { ...current, orders: [order, ...current.orders], inventory, tables }
    })
    clearCart()
    return order
  }

  const updateKdsStatus = (orderId: string, status: KdsStatus) => {
    setState((current) => {
      const orders = current.orders.map((order) => order.id === orderId ? { ...order, kdsStatus: status, completedAt: status === 'COMPLETED' ? new Date().toISOString() : order.completedAt } : order)
      if (status === 'COMPLETED') {
        const completed = orders.find((order) => order.id === orderId)
        const tables = completed?.tableId ? current.tables.map((table) => table.id === completed.tableId ? { ...table, status: 'BILL_PRINTED' as TableStatus } : table) : current.tables
        return { ...current, orders, tables }
      }
      return { ...current, orders }
    })
  }

  const updateTableStatus = (tableId: string, status: TableStatus) => {
    setState((current) => ({
      ...current,
      tables: current.tables.map((table) => table.id === tableId ? { ...table, status, activeOrderId: status === 'AVAILABLE' ? undefined : table.activeOrderId, occupiedAt: status === 'AVAILABLE' ? undefined : table.occupiedAt } : table),
    }))
  }

  const restock = (ingredientId: string, amount: number) => {
    setState((current) => ({ ...current, inventory: current.inventory.map((ingredient) => ingredient.id === ingredientId ? { ...ingredient, quantity: ingredient.quantity + amount } : ingredient) }))
  }

  const reset = () => {
    const seeded = initialState()
    localStorage.removeItem(STORAGE_KEY)
    setState(seeded)
    clearCart()
  }

  return { ...state, cart, addToCart, setCartQuantity, clearCart, submitOrder, updateKdsStatus, updateTableStatus, restock, reset }
}
