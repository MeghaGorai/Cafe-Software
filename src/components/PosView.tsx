import { useMemo, useState } from 'react'
import {
  IndianRupee,
  Minus,
  MoreHorizontal,
  Plus,
  ReceiptText,
  Search,
  ShoppingBag,
  StickyNote,
  Tag,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { drinkModifiers } from '../data/seedData'
import type {
  CafeOrder,
  CafeRole,
  CafeTable,
  CartItem,
  Customer,
  Discount,
  MenuItem,
  OrderType,
  PaymentMode,
} from '../types/cafe'
import ReceiptModal from './ReceiptModal'

interface Props {
  role: CafeRole
  menu: MenuItem[]
  orders: CafeOrder[]
  tables: CafeTable[]
  customers: Customer[]
  discounts: Discount[]
  cart: CartItem[]
  addToCart: (item: CartItem) => void
  setCartQuantity: (key: string, quantity: number) => void
  setCartNote: (key: string, note: string) => void
  clearCart: () => void
  submitOrder: (
    orderType: OrderType,
    tableId: string | undefined,
    paymentMode: PaymentMode,
    options?: { customerId?: string; discountCode?: string }
  ) => CafeOrder | null
  onUpdateTableStatus: (tableId: string, status: CafeTable['status']) => void
  selectedTable: string
  setSelectedTable: (table: string) => void
}

export default function PosView({
  role,
  menu,
  orders,
  tables,
  customers,
  discounts,
  cart,
  addToCart,
  setCartQuantity,
  setCartNote,
  clearCart,
  submitOrder,
  onUpdateTableStatus,
  selectedTable,
  setSelectedTable,
}: Props) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [modalItem, setModalItem] = useState<MenuItem | null>(null)
  const [milk, setMilk] = useState('Regular')
  const [sugar, setSugar] = useState('Regular')
  const [addons, setAddons] = useState<string[]>([])
  const [noteInputKey, setNoteInputKey] = useState<string | null>(null)
  const [orderType, setOrderType] = useState<OrderType>('Dine-In')
  const [payment, setPayment] = useState<PaymentMode>('UPI')
  const [selectedCustomerId, setSelectedCustomerId] = useState('')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromoId, setAppliedPromoId] = useState<string | null>(null)
  const [promoError, setPromoError] = useState('')
  const [receipt, setReceipt] = useState<CafeOrder | null>(null)
  const [kotToast, setKotToast] = useState<string | null>(null)

  const activeDiscounts = useMemo(() => discounts.filter((d) => d.isActive === true), [discounts])
  const appliedPromo = appliedPromoId
    ? activeDiscounts.find((d) => d.id === appliedPromoId) ?? null
    : null

  const isManager = role === 'MANAGER'
  const isWaiter = role === 'WAITER'
  const effectiveOrderType: OrderType = isWaiter ? 'Dine-In' : orderType
  const selectedTableObj = tables.find((table) => table.id === selectedTable)
  const categories = ['All', 'Coffee & Espresso', 'Cold Brews & Iced', 'Bakery & Food', 'Combos & Specials']

  const filtered = useMemo(
    () =>
      menu.filter(
        (item) =>
          (category === 'All' || item.category === category) &&
          item.name.toLowerCase().includes(search.toLowerCase()) &&
          item.available
      ),
    [menu, category, search]
  )

  const rawSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const activePromo =
    appliedPromo && appliedPromo.isActive && rawSubtotal >= appliedPromo.minOrderAmount
      ? appliedPromo
      : null
  const discountAmount = activePromo
    ? Math.min(
        rawSubtotal,
        activePromo.type === 'PERCENT' ? (rawSubtotal * activePromo.value) / 100 : activePromo.value
      )
    : 0
  const subtotal = Math.max(0, rawSubtotal - discountAmount)
  const gst = subtotal * 0.05
  const cgst = gst / 2
  const sgst = gst / 2
  const grandTotal = subtotal + gst

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0

  const kpis = [
    {
      label: 'Total Sales',
      value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      trend: '+12.8%',
      icon: IndianRupee,
    },
    {
      label: 'Orders',
      value: orders.length.toString(),
      trend: '+8.2%',
      icon: ShoppingBag,
    },
    {
      label: 'Customers',
      value: (orders.length + 112).toString(),
      trend: '+5.4%',
      icon: Users,
    },
    {
      label: 'Avg. Order Value',
      value: `₹${avgOrderValue.toFixed(0)}`,
      trend: '+3.1%',
      icon: TrendingUp,
    },
  ]

  const openItem = (item: MenuItem) => {
    if (item.station === 'Barista') {
      setModalItem(item)
      setMilk('Regular')
      setSugar('Regular')
      setAddons([])
    } else {
      addToCart({
        key: `${item.id}-${Date.now()}`,
        menuItem: item,
        quantity: 1,
        modifiers: [],
        unitPrice: item.price,
      })
    }
  }

  const addonPrice = addons.reduce(
    (sum, name) => sum + (drinkModifiers.addons.find((addon) => addon.name === name)?.price ?? 0),
    0
  )
  const milkPrice = drinkModifiers.milk.find((option) => option.name === milk)?.price ?? 0
  const modalPrice = modalItem ? modalItem.price + milkPrice + addonPrice : 0

  const addModifiedDrink = () => {
    if (!modalItem) return
    const modifiers = [
      `Milk: ${milk}`,
      `Sugar: ${sugar}`,
      ...addons.map((addon) => `Add-on: ${addon}`),
    ]
    addToCart({
      key: `${modalItem.id}-${modifiers.join('|')}`,
      menuItem: modalItem,
      quantity: 1,
      modifiers,
      unitPrice: modalPrice,
    })
    setModalItem(null)
  }

  const applyPromoCode = (explicitCode?: string) => {
    const code = (explicitCode ?? promoInput).trim().toUpperCase()
    if (!code) {
      setAppliedPromoId(null)
      setPromoError('')
      return
    }
    const found = activeDiscounts.find((d) => d.code === code)
    if (!found) {
      setAppliedPromoId(null)
      setPromoError('Invalid or inactive code.')
      return
    }
    if (rawSubtotal < found.minOrderAmount) {
      setAppliedPromoId(null)
      setPromoError(`Min order ₹${found.minOrderAmount} required.`)
      return
    }
    setPromoInput(found.code)
    setAppliedPromoId(found.id)
    setPromoError('')
  }

  const checkout = () => {
    const order = submitOrder(
      effectiveOrderType,
      effectiveOrderType === 'Dine-In' ? selectedTable : undefined,
      isWaiter ? 'Cash' : payment,
      isWaiter
        ? undefined
        : {
            customerId: selectedCustomerId || undefined,
            discountCode: activePromo?.code,
          }
    )
    if (order) {
      if (isWaiter) {
        setKotToast(`KOT ${order.number} sent to Kitchen for ${selectedTable}!`)
        setTimeout(() => setKotToast(null), 3000)
      } else {
        setReceipt(order)
      }
      setNoteInputKey(null)
      setSelectedCustomerId('')
      setPromoInput('')
      setAppliedPromoId(null)
      setPromoError('')
    }
  }

  const requestBill = () => {
    if (!selectedTable) return
    onUpdateTableStatus(selectedTable, 'BILL_REQUESTED')
    setKotToast(`Bill requested for ${selectedTable}. Cashier notified!`)
    setTimeout(() => setKotToast(null), 3000)
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      {isManager && (
        <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map(({ label, value, trend, icon: Icon }) => (
            <section
              key={label}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_6px_24px_rgba(15,23,42,.03)]"
            >
              <div className="flex items-start justify-between">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[#EAF6F5] text-[#2FA09B]">
                  <Icon size={19} />
                </div>
                <button
                  type="button"
                  aria-label={`${label} options`}
                  className="rounded-lg p-1 text-slate-300 hover:bg-slate-50 hover:text-slate-500"
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-500">{label}</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-black tracking-tight text-slate-800">{value}</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#10B981]">
                  {trend} vs yest.
                </span>
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[2fr_3fr]">
        <section className="flex flex-col rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]">
                <ReceiptText size={18} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-800">Current Sale</h2>
                <p className="text-[11px] font-medium text-slate-400">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} items selected
                </p>
              </div>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-1">
              {(isWaiter ? (['Dine-In'] as OrderType[]) : (['Dine-In', 'Takeaway', 'Delivery'] as OrderType[])).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOrderType(type)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                    effectiveOrderType === type
                      ? 'bg-white text-[#2E8B86] shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {kotToast && (
            <div className="mx-5 mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-extrabold text-emerald-700">
              {kotToast}
            </div>
          )}

          {effectiveOrderType === 'Dine-In' && (
            <div className="border-b border-slate-100 px-5 py-3">
              <select
                value={selectedTable}
                onChange={(event) => setSelectedTable(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white"
              >
                <option value="">Select dine-in table</option>
                {tables
                  .filter((table) => table.status !== 'PAID' || table.id === selectedTable)
                  .map((table) => (
                    <option key={table.id} value={table.id}>
                      {table.number} · {table.area} ({table.status.replace('_', ' ')})
                    </option>
                  ))}
              </select>
            </div>
          )}

          {!isWaiter && (
            <div className="border-b border-slate-100 px-5 py-2.5">
              <div className="relative">
                <UserCheck size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={selectedCustomerId}
                  onChange={(event) => setSelectedCustomerId(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white"
                >
                  <option value="">Walk-in Guest (optional loyalty)</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} · {customer.loyaltyPoints} pts
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="min-h-[260px] flex-1 space-y-2.5 overflow-y-auto px-5 py-4 xl:max-h-[420px]">
            {cart.length === 0 ? (
              <div className="grid h-56 place-items-center text-center text-slate-400">
                <div>
                  <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-[#EAF6F5] text-[#2FA09B]">
                    <ShoppingBag size={24} />
                  </div>
                  <p className="text-sm font-bold text-slate-600">Your cart is empty</p>
                  <p className="mt-1 text-xs text-slate-400">Tap any item on the right to start an order</p>
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.key}
                  className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:border-teal-200"
                >
                  <div className="flex items-start gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EAF6F5] text-xl">
                      {item.menuItem.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-slate-800">{item.menuItem.name}</p>
                          <p className="text-xs font-semibold text-slate-400">₹{item.unitPrice} each</p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.menuItem.name}`}
                          onClick={() => setCartQuantity(item.key, 0)}
                          className="rounded-lg p-1 text-slate-300 transition hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {item.modifiers.length > 0 && (
                        <p className="mt-1 text-[11px] font-medium text-slate-500">
                          {item.modifiers.join(' · ')}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-1.5 py-1">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => setCartQuantity(item.key, item.quantity - 1)}
                            className="grid h-6 w-6 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="min-w-5 text-center text-xs font-extrabold text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => setCartQuantity(item.key, item.quantity + 1)}
                            className="grid h-6 w-6 place-items-center rounded-full bg-[#EAF6F5] text-[#2FA09B] hover:bg-[#2FA09B] hover:text-white"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="text-sm font-black text-slate-800">
                          ₹{(item.unitPrice * item.quantity).toFixed(0)}
                        </span>
                      </div>

                      <div className="mt-2">
                        {noteInputKey === item.key ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              autoFocus
                              value={item.note ?? ''}
                              onChange={(event) => setCartNote(item.key, event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === 'Enter') setNoteInputKey(null)
                              }}
                              placeholder="e.g. Less sugar, extra hot"
                              className="min-w-0 flex-1 rounded-lg border border-teal-200 bg-white px-2.5 py-1 text-[11px] outline-none focus:border-[#2FA09B]"
                            />
                            <button
                              type="button"
                              onClick={() => setNoteInputKey(null)}
                              className="rounded-lg bg-[#2FA09B] px-2 py-1 text-[10px] font-bold text-white"
                            >
                              Done
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setNoteInputKey(item.key)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2FA09B] hover:text-[#258E89]"
                          >
                            <StickyNote size={11} />
                            {item.note ? item.note : '+ Add Note'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 px-5 py-4">
            {!isWaiter && (
              <div className="mb-3 space-y-1.5">
                {activeDiscounts.length > 0 && (
                  <select
                    aria-label="Select active promo"
                    value={activePromo?.code ?? ''}
                    onChange={(event) => {
                      const selected = event.target.value
                      if (!selected) {
                        setAppliedPromoId(null)
                        setPromoInput('')
                        setPromoError('')
                      } else {
                        applyPromoCode(selected)
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white"
                  >
                    <option value="">Select available offer ({activeDiscounts.length})</option>
                    {activeDiscounts.map((discount) => (
                      <option key={discount.id} value={discount.code}>
                        {discount.code} · {discount.type === 'PERCENT' ? `${discount.value}% OFF` : `₹${discount.value} OFF`}
                        {discount.minOrderAmount > 0 ? ` (Min ₹${discount.minOrderAmount})` : ''}
                      </option>
                    ))}
                  </select>
                )}
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <Tag size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={promoInput}
                      onChange={(event) => {
                        setPromoInput(event.target.value.toUpperCase())
                        setPromoError('')
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') applyPromoCode()
                      }}
                      placeholder="Or type promo code"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 font-mono text-[11px] font-bold uppercase text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white"
                    />
                  </div>
                  {activePromo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromoId(null)
                        setPromoInput('')
                        setPromoError('')
                      }}
                      className="rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyPromoCode()}
                      className="rounded-xl bg-[#EAF6F5] px-3 py-1.5 text-[11px] font-extrabold text-[#2E8B86] hover:bg-teal-100"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {promoError && <p className="mt-1 text-[10px] font-bold text-red-500">{promoError}</p>}
                {activePromo && (
                  <p className="mt-1 text-[10px] font-bold text-emerald-600">
                    Applied {activePromo.code}: −₹{discountAmount.toFixed(2)}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-700">₹{rawSubtotal.toFixed(2)}</span>
              </div>
              {!isWaiter && discountAmount > 0 && (
                <div className="flex justify-between text-xs font-bold text-emerald-600">
                  <span>Discount ({activePromo?.code})</span>
                  <span>−₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-slate-400">
                <span>GST (5% · CGST 2.5% + SGST 2.5%)</span>
                <span>₹{cgst.toFixed(2)} + ₹{sgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-lg font-black text-slate-800">
                <span>Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {!isWaiter && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(['UPI', 'Cash', 'Card'] as PaymentMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPayment(mode)}
                    className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                      payment === mode
                        ? 'border-[#2FA09B] bg-[#EAF6F5] text-[#2E8B86]'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  clearCart()
                  setNoteInputKey(null)
                }}
                className="rounded-xl bg-slate-100 px-4 py-3 text-xs font-extrabold text-slate-600 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Clear Cart
              </button>
              {isWaiter ? (
                <>
                  <button
                    type="button"
                    disabled={!cart.length || !selectedTable}
                    onClick={checkout}
                    className="flex-1 rounded-xl bg-[#2FA09B] px-4 py-3 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.26)] transition hover:bg-[#258E89] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Send KOT
                  </button>
                  {selectedTableObj?.status === 'OCCUPIED' && (
                    <button
                      type="button"
                      onClick={requestBill}
                      className="rounded-xl bg-amber-500 px-3.5 py-3 text-xs font-extrabold text-white transition hover:bg-amber-600"
                    >
                      Request Bill
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  disabled={!cart.length || (effectiveOrderType === 'Dine-In' && !selectedTable)}
                  onClick={checkout}
                  className="flex-1 rounded-xl bg-[#2FA09B] px-4 py-3 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.26)] transition hover:bg-[#258E89] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Pay ₹{grandTotal.toFixed(2)}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-800">Menu Catalog</h2>
              <p className="text-xs font-medium text-slate-400">Select a category or quick-add items</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search menu items..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-[#2FA09B] focus:bg-white"
              />
            </div>
          </div>

          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === item
                    ? 'bg-[#2FA09B] text-white shadow-[0_6px_14px_rgba(47,160,155,.22)]'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-200 hover:bg-[#EAF6F5] hover:text-[#2E8B86]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => openItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    openItem(item)
                  }
                }}
                className="group flex cursor-pointer flex-col rounded-2xl border border-slate-100 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-[0_12px_28px_rgba(47,160,155,.1)]"
              >
                <div className="mb-3 grid h-24 place-items-center rounded-xl bg-gradient-to-br from-[#EAF6F5] to-[#F7FAFA] text-4xl transition group-hover:scale-[1.02]">
                  {item.emoji}
                </div>
                <p className="truncate text-sm font-extrabold text-slate-800">{item.name}</p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">{item.category}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-base font-black text-slate-800">₹{item.price}</span>
                  <button
                    type="button"
                    aria-label={`Add ${item.name}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      openItem(item)
                    }}
                    className="grid h-8 w-8 place-items-center rounded-full bg-[#2FA09B] text-white shadow-[0_6px_14px_rgba(47,160,155,.24)] transition hover:bg-[#258E89]"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {modalItem && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#2FA09B]">
                  {modalItem.category}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-800">{modalItem.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-bold text-slate-500">Milk</p>
              <div className="grid grid-cols-3 gap-2">
                {drinkModifiers.milk.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => setMilk(option.name)}
                    className={`rounded-xl border p-2.5 text-xs font-bold transition ${
                      milk === option.name
                        ? 'border-[#2FA09B] bg-[#EAF6F5] text-[#2E8B86]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {option.name}
                    {option.price ? ` +₹${option.price}` : ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-slate-500">Sugar</p>
              <div className="grid grid-cols-3 gap-2">
                {drinkModifiers.sugar.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => setSugar(option.name)}
                    className={`rounded-xl border p-2.5 text-xs font-bold transition ${
                      sugar === option.name
                        ? 'border-[#2FA09B] bg-[#EAF6F5] text-[#2E8B86]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {option.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-slate-500">Add-ons</p>
              <div className="space-y-2">
                {drinkModifiers.addons.map((option) => {
                  const selected = addons.includes(option.name)
                  return (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() =>
                        setAddons((current) =>
                          selected ? current.filter((name) => name !== option.name) : [...current, option.name]
                        )
                      }
                      className={`flex w-full justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                        selected
                          ? 'border-[#2FA09B] bg-[#EAF6F5] text-[#2E8B86]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{option.name}</span>
                      <span>+₹{option.price}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={addModifiedDrink}
              className="mt-5 w-full rounded-xl bg-[#2FA09B] py-3 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.24)] hover:bg-[#258E89]"
            >
              Add to Current Sale · ₹{modalPrice}
            </button>
          </div>
        </div>
      )}

      <ReceiptModal order={receipt} onClose={() => setReceipt(null)} showSuccessBanner />
    </main>
  )
}
