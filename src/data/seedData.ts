import type { CafeOrder, CafeTable, Ingredient, MenuItem } from '../types/cafe'

export const menuItems: MenuItem[] = [
  { id: 'espresso', name: 'Espresso', category: 'Coffee & Espresso', price: 140, station: 'Barista', emoji: '☕', available: true },
  { id: 'americano', name: 'Americano', category: 'Coffee & Espresso', price: 160, station: 'Barista', emoji: '☕', available: true },
  { id: 'cappuccino', name: 'Cappuccino', category: 'Coffee & Espresso', price: 210, station: 'Barista', emoji: '☕', available: true },
  { id: 'latte', name: 'Cafe Latte', category: 'Coffee & Espresso', price: 220, station: 'Barista', emoji: '🥛', available: true },
  { id: 'mocha', name: 'Mocha', category: 'Coffee & Espresso', price: 250, station: 'Barista', emoji: '🍫', available: true },
  { id: 'cold-coffee', name: 'Classic Cold Coffee', category: 'Cold Brews & Iced', price: 220, station: 'Barista', emoji: '🧋', available: true },
  { id: 'iced-caramel', name: 'Iced Caramel Latte', category: 'Cold Brews & Iced', price: 260, station: 'Barista', emoji: '🧋', available: true },
  { id: 'matcha', name: 'Matcha Latte', category: 'Cold Brews & Iced', price: 290, station: 'Barista', emoji: '🍵', available: true },
  { id: 'croissant', name: 'Butter Croissant', category: 'Bakery & Food', price: 150, station: 'Kitchen', emoji: '🥐', available: true },
  { id: 'sandwich', name: 'Paneer Tikka Sandwich', category: 'Bakery & Food', price: 240, station: 'Kitchen', emoji: '🥪', available: true },
  { id: 'toast', name: 'Avocado Toast', category: 'Bakery & Food', price: 280, station: 'Kitchen', emoji: '🥑', available: true },
  { id: 'muffin', name: 'Blueberry Muffin', category: 'Bakery & Food', price: 160, station: 'Kitchen', emoji: '🧁', available: true },
  { id: 'morning', name: 'Morning Coffee Combo', category: 'Combos & Specials', price: 320, station: 'Kitchen', emoji: '🍽️', available: true },
  { id: 'iced-combo', name: 'Iced Brew & Croissant', category: 'Combos & Specials', price: 340, station: 'Kitchen', emoji: '🥐', available: true },
]

export const drinkModifiers = {
  milk: [{ name: 'Regular', price: 0 }, { name: 'Oat', price: 50 }, { name: 'Almond', price: 50 }],
  sugar: [{ name: 'Regular', price: 0 }, { name: 'Less', price: 0 }, { name: 'No Sugar', price: 0 }],
  addons: [{ name: 'Extra Espresso Shot', price: 60 }, { name: 'Hazelnut Syrup', price: 40 }, { name: 'Whipped Cream', price: 40 }],
}

export const seedTables: CafeTable[] = [
  ...Array.from({ length: 6 }, (_, i) => ({ id: `T${i + 1}`, number: `T${i + 1}`, area: 'Indoor' as const, seats: i < 3 ? 2 : 4, status: 'AVAILABLE' as const })),
  ...Array.from({ length: 4 }, (_, i) => ({ id: `O${i + 1}`, number: `O${i + 1}`, area: 'Outdoor' as const, seats: i < 2 ? 2 : 4, status: 'AVAILABLE' as const })),
]

export const seedInventory: Ingredient[] = [
  { id: 'beans', name: 'Coffee Beans', quantity: 12, unit: 'kg', threshold: 5 },
  { id: 'whole-milk', name: 'Whole Milk', quantity: 18, unit: 'litres', threshold: 8 },
  { id: 'oat-milk', name: 'Oat Milk', quantity: 3, unit: 'litres', threshold: 5 },
  { id: 'sugar', name: 'Sugar', quantity: 14, unit: 'kg', threshold: 4 },
  { id: 'chocolate', name: 'Chocolate Syrup', quantity: 2, unit: 'litres', threshold: 3 },
  { id: 'croissants', name: 'Croissants', quantity: 28, unit: 'pcs', threshold: 10 },
  { id: 'paper-cups', name: 'Paper Cups', quantity: 80, unit: 'pcs', threshold: 30 },
  { id: 'cold-cups', name: 'Cold Cups', quantity: 22, unit: 'pcs', threshold: 25 },
  { id: 'lids', name: 'Lids', quantity: 45, unit: 'pcs', threshold: 30 },
  { id: 'bread', name: 'Sandwich Bread', quantity: 9, unit: 'loaves', threshold: 4 },
]

const now = Date.now()
const iso = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString()

export const seedOrders: CafeOrder[] = [
  { id: 'active-1', number: 'BB-1041', createdAt: iso(8), items: [{ key: 'a1', menuItem: menuItems[2], quantity: 2, modifiers: ['Milk: Oat', 'Sugar: Less'], unitPrice: 260 }], subtotal: 520, gst: 26, total: 546, paymentMode: 'UPI', orderType: 'Dine-In', tableId: 'T2', kdsStatus: 'PREPARING' },
  { id: 'active-2', number: 'BB-1042', createdAt: iso(5), items: [{ key: 'a2', menuItem: menuItems[9], quantity: 1, modifiers: [], unitPrice: 240 }], subtotal: 240, gst: 12, total: 252, paymentMode: 'Cash', orderType: 'Dine-In', tableId: 'T5', kdsStatus: 'PENDING' },
  { id: 'active-3', number: 'BB-1043', createdAt: iso(3), items: [{ key: 'a3', menuItem: menuItems[5], quantity: 1, modifiers: ['Sugar: No Sugar'], unitPrice: 220 }, { key: 'a4', menuItem: menuItems[11], quantity: 1, modifiers: [], unitPrice: 160 }], subtotal: 380, gst: 19, total: 399, paymentMode: 'Card', orderType: 'Takeaway', kdsStatus: 'READY' },
]

const completedTemplates = [
  ['Espresso', 140], ['Cappuccino', 210], ['Classic Cold Coffee', 220], ['Cafe Latte', 220],
  ['Paneer Tikka Sandwich', 240], ['Butter Croissant', 150], ['Mocha', 250], ['Avocado Toast', 280],
  ['Iced Caramel Latte', 260], ['Morning Coffee Combo', 320], ['Blueberry Muffin', 160], ['Iced Brew & Croissant', 340],
] as const

export const seedCompletedOrders: CafeOrder[] = completedTemplates.map(([name, price], i) => {
  const item = menuItems.find((menuItem) => menuItem.name === name)!
  return { id: `completed-${i + 1}`, number: `BB-${1029 + i}`, createdAt: iso(60 + i * 42), items: [{ key: `c${i}`, menuItem: item, quantity: 1, modifiers: [], unitPrice: price }], subtotal: price, gst: price * 0.05, total: price * 1.05, paymentMode: (['UPI', 'Cash', 'Card'] as const)[i % 3], orderType: i % 4 === 0 ? 'Takeaway' : 'Dine-In', tableId: i % 4 === 0 ? undefined : `T${(i % 6) + 1}`, kdsStatus: 'COMPLETED', completedAt: iso(55 + i * 42) }
})
