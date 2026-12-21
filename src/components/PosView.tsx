import { useMemo, useState } from 'react'
import { Minus, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { drinkModifiers, menuItems } from '../data/seedData'
import type { CafeTable, CartItem, MenuItem, OrderType, PaymentMode } from '../types/cafe'
import ReceiptModal from './ReceiptModal'
import type { CafeOrder } from '../types/cafe'

interface Props {
  tables: CafeTable[]
  cart: CartItem[]
  addToCart: (item: CartItem) => void
  setCartQuantity: (key: string, quantity: number) => void
  submitOrder: (orderType: OrderType, tableId: string | undefined, paymentMode: PaymentMode) => CafeOrder | null
  selectedTable: string
  setSelectedTable: (table: string) => void
}

export default function PosView({ tables, cart, addToCart, setCartQuantity, submitOrder, selectedTable, setSelectedTable }: Props) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [modalItem, setModalItem] = useState<MenuItem | null>(null)
  const [milk, setMilk] = useState('Regular')
  const [sugar, setSugar] = useState('Regular')
  const [addons, setAddons] = useState<string[]>([])
  const [orderType, setOrderType] = useState<OrderType>('Dine-In')
  const [payment, setPayment] = useState<PaymentMode>('UPI')
  const [receipt, setReceipt] = useState<CafeOrder | null>(null)

  const categories = ['All', 'Coffee & Espresso', 'Cold Brews & Iced', 'Bakery & Food', 'Combos & Specials']
  const filtered = useMemo(() => menuItems.filter((item) => (category === 'All' || item.category === category) && item.name.toLowerCase().includes(search.toLowerCase()) && item.available), [category, search])
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const gst = subtotal * 0.05

  const openItem = (item: MenuItem) => {
    if (item.station === 'Barista') {
      setModalItem(item)
      setMilk('Regular')
      setSugar('Regular')
      setAddons([])
    } else {
      addToCart({ key: `${item.id}-${Date.now()}`, menuItem: item, quantity: 1, modifiers: [], unitPrice: item.price })
    }
  }

  const addonPrice = addons.reduce((sum, name) => sum + (drinkModifiers.addons.find((addon) => addon.name === name)?.price ?? 0), 0)
  const milkPrice = drinkModifiers.milk.find((option) => option.name === milk)?.price ?? 0
  const modalPrice = modalItem ? modalItem.price + milkPrice + addonPrice : 0

  const addModifiedDrink = () => {
    if (!modalItem) return
    const modifiers = [`Milk: ${milk}`, `Sugar: ${sugar}`, ...addons.map((addon) => `Add-on: ${addon}`)]
    addToCart({ key: `${modalItem.id}-${modifiers.join('|')}`, menuItem: modalItem, quantity: 1, modifiers, unitPrice: modalPrice })
    setModalItem(null)
  }

  const checkout = () => {
    const order = submitOrder(orderType, orderType === 'Dine-In' ? selectedTable : undefined, payment)
    if (order) setReceipt(order)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h1 className="text-2xl font-bold text-stone-900">POS Billing</h1><p className="mt-1 text-sm text-stone-500">Create a new cafe order</p></div>
          <div className="relative w-full sm:w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search menu..." className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-amber-700" /></div>
        </div>
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold ${category === item ? 'bg-amber-900 text-white' : 'border border-stone-200 bg-white text-stone-500'}`}>{item}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((item) => (
            <button key={item.id} onClick={() => openItem(item)} className="group rounded-xl border border-stone-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
              <div className="mb-3 grid h-20 place-items-center rounded-lg bg-gradient-to-br from-amber-50 to-stone-100 text-4xl">{item.emoji}</div>
              <p className="truncate text-sm font-bold text-stone-800">{item.name}</p>
              <div className="mt-1 flex items-center justify-between"><span className="text-xs text-stone-400">{item.category}</span><span className="text-sm font-black text-amber-900">₹{item.price}</span></div>
            </button>
          ))}
        </div>
      </main>

      <aside className="w-full border-t border-stone-200 bg-white p-4 xl:w-[340px] xl:border-l xl:border-t-0">
        <div className="flex items-center justify-between"><h2 className="font-bold text-stone-900">Current Order</h2><span className="rounded-full bg-stone-100 px-2 py-1 text-xs font-bold text-stone-500">{cart.length} items</span></div>
        <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-stone-100 p-1">
          {(['Dine-In', 'Takeaway', 'Delivery'] as OrderType[]).map((type) => <button key={type} onClick={() => setOrderType(type)} className={`rounded-md py-2 text-xs font-bold ${orderType === type ? 'bg-white text-amber-900 shadow-sm' : 'text-stone-500'}`}>{type}</button>)}
        </div>
        {orderType === 'Dine-In' && <select value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)} className="mt-3 w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm outline-none"><option value="">Select table</option>{tables.filter((table) => table.status !== 'OCCUPIED' || table.id === selectedTable).map((table) => <option key={table.id} value={table.id}>{table.number} · {table.area}</option>)}</select>}
        <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
          {cart.length === 0 ? <div className="grid h-32 place-items-center text-center text-sm text-stone-400"><div><ShoppingBag className="mx-auto mb-2" size={24} />Cart is empty</div></div> : cart.map((item) => (
            <div key={item.key} className="rounded-lg border border-stone-100 p-3">
              <div className="flex justify-between gap-2 text-sm"><span className="font-bold text-stone-800">{item.menuItem.name}</span><span className="font-bold">₹{item.unitPrice * item.quantity}</span></div>
              {item.modifiers.length > 0 && <p className="mt-1 line-clamp-2 text-[10px] text-stone-400">{item.modifiers.join(', ')}</p>}
              <div className="mt-2 flex items-center gap-2"><button onClick={() => setCartQuantity(item.key, item.quantity - 1)} className="grid h-7 w-7 place-items-center rounded border border-stone-200"><Minus size={12} /></button><span className="text-xs font-bold">{item.quantity}</span><button onClick={() => setCartQuantity(item.key, item.quantity + 1)} className="grid h-7 w-7 place-items-center rounded border border-stone-200"><Plus size={12} /></button></div>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-stone-200 pt-4 text-sm">
          <div className="flex justify-between text-stone-500"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
          <div className="mt-1 flex justify-between text-stone-500"><span>GST (5%)</span><span>₹{gst.toFixed(2)}</span></div>
          <div className="mt-2 flex justify-between text-lg font-black text-stone-900"><span>Total</span><span>₹{(subtotal + gst).toFixed(2)}</span></div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">{(['UPI', 'Cash', 'Card'] as PaymentMode[]).map((mode) => <button key={mode} onClick={() => setPayment(mode)} className={`rounded-lg border py-2 text-xs font-bold ${payment === mode ? 'border-amber-800 bg-amber-50 text-amber-900' : 'border-stone-200 text-stone-500'}`}>{mode}</button>)}</div>
        <button disabled={!cart.length || (orderType === 'Dine-In' && !selectedTable)} onClick={checkout} className="mt-4 w-full rounded-lg bg-amber-900 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Send to Kitchen & Pay</button>
      </aside>

      {modalItem && <div className="fixed inset-0 z-[60] grid place-items-center bg-stone-950/40 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-xs font-bold text-amber-700">{modalItem.category}</p><h2 className="mt-1 text-xl font-bold text-stone-900">{modalItem.name}</h2></div><button onClick={() => setModalItem(null)} className="rounded-full p-2 hover:bg-stone-100"><X size={18} /></button></div>
        <div className="mt-5"><p className="mb-2 text-xs font-bold text-stone-500">Milk</p><div className="grid grid-cols-3 gap-2">{drinkModifiers.milk.map((option) => <button key={option.name} onClick={() => setMilk(option.name)} className={`rounded-lg border p-2 text-xs font-bold ${milk === option.name ? 'border-amber-800 bg-amber-50 text-amber-900' : 'border-stone-200'}`}>{option.name}{option.price ? ` +₹${option.price}` : ''}</button>)}</div></div>
        <div className="mt-4"><p className="mb-2 text-xs font-bold text-stone-500">Sugar</p><div className="grid grid-cols-3 gap-2">{drinkModifiers.sugar.map((option) => <button key={option.name} onClick={() => setSugar(option.name)} className={`rounded-lg border p-2 text-xs font-bold ${sugar === option.name ? 'border-amber-800 bg-amber-50 text-amber-900' : 'border-stone-200'}`}>{option.name}</button>)}</div></div>
        <div className="mt-4"><p className="mb-2 text-xs font-bold text-stone-500">Add-ons</p><div className="space-y-2">{drinkModifiers.addons.map((option) => { const selected = addons.includes(option.name); return <button key={option.name} onClick={() => setAddons((current) => selected ? current.filter((name) => name !== option.name) : [...current, option.name])} className={`flex w-full justify-between rounded-lg border px-3 py-2.5 text-xs font-bold ${selected ? 'border-amber-800 bg-amber-50 text-amber-900' : 'border-stone-200'}`}><span>{option.name}</span><span>+₹{option.price}</span></button> })}</div></div>
        <button onClick={addModifiedDrink} className="mt-5 w-full rounded-lg bg-amber-900 py-3 text-sm font-bold text-white">Add to Cart · ₹{modalPrice}</button>
      </div></div>}
      <ReceiptModal order={receipt} onClose={() => setReceipt(null)} />
    </div>
  )
}
