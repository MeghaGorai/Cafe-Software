import { Banknote, CreditCard, IndianRupee, ReceiptText, Smartphone } from 'lucide-react'
import type { CafeOrder, PaymentMode } from '../types/cafe'

interface Props {
  orders: CafeOrder[]
  onViewReceipt: (order: CafeOrder) => void
}

export default function DashboardView({ orders, onViewReceipt }: Props) {
  const completed = orders.filter((order) => order.kdsStatus === 'COMPLETED')
  const active = orders.filter((order) => order.kdsStatus !== 'COMPLETED')
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
  const aov = completed.length ? completed.reduce((sum, order) => sum + order.total, 0) / completed.length : 0
  const paymentTotals: Record<PaymentMode, number> = { UPI: 0, Cash: 0, Card: 0 }
  orders.forEach((order) => { paymentTotals[order.paymentMode] += order.total })

  const itemSales = new Map<string, { name: string; quantity: number; revenue: number }>()
  orders.forEach((order) => order.items.forEach((item) => {
    const current = itemSales.get(item.menuItem.name) ?? { name: item.menuItem.name, quantity: 0, revenue: 0 }
    current.quantity += item.quantity
    current.revenue += item.unitPrice * item.quantity
    itemSales.set(item.menuItem.name, current)
  }))
  const topItems = [...itemSales.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5)
  const paymentMax = Math.max(...Object.values(paymentTotals), 1)
  const hourly = [18, 32, 24, 46, 38, 62, 54, 72, 48, 84]

  const kpis = [
    { label: "Today's Revenue", value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: IndianRupee, color: 'bg-amber-100 text-amber-800' },
    { label: 'Total Orders', value: orders.length.toString(), icon: ReceiptText, color: 'bg-blue-100 text-blue-700' },
    { label: 'Average Order Value', value: `₹${aov.toFixed(0)}`, icon: Banknote, color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Active KDS Tickets', value: active.length.toString(), icon: CreditCard, color: 'bg-violet-100 text-violet-700' },
  ]

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-5"><h1 className="text-2xl font-bold text-stone-900">Today's Sales</h1><p className="mt-1 text-sm text-stone-500">Performance and recent activity</p></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(({ label, value, icon: Icon, color }) => <div key={label} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"><div className={`grid h-9 w-9 place-items-center rounded-lg ${color}`}><Icon size={18} /></div><p className="mt-4 text-xs font-semibold text-stone-400">{label}</p><p className="mt-1 text-2xl font-black text-stone-900">{value}</p></div>)}</div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl border border-stone-200 bg-white p-5"><div className="flex items-center justify-between"><h2 className="font-bold text-stone-900">Hourly Sales</h2><span className="text-xs text-stone-400">Today</span></div><div className="mt-6 flex h-52 items-end gap-2">{hourly.map((height, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end gap-2"><div title={`₹${height * 100}`} className="rounded-t-md bg-amber-700 transition hover:bg-amber-900" style={{ height: `${height}%` }} /><span className="text-center text-[9px] text-stone-400">{i + 8}</span></div>)}</div></section>
        <section className="rounded-xl border border-stone-200 bg-white p-5"><h2 className="font-bold text-stone-900">Payment Methods</h2><div className="mt-5 space-y-5">{(['UPI', 'Cash', 'Card'] as PaymentMode[]).map((mode, i) => { const Icon = mode === 'UPI' ? Smartphone : mode === 'Cash' ? Banknote : CreditCard; return <div key={mode}><div className="mb-2 flex items-center justify-between text-sm"><span className="flex items-center gap-2 font-semibold text-stone-600"><Icon size={15} />{mode}</span><span className="font-black text-stone-900">₹{paymentTotals[mode].toFixed(0)}</span></div><div className="h-2 overflow-hidden rounded-full bg-stone-100"><div className={`h-full rounded-full ${i === 0 ? 'bg-amber-700' : i === 1 ? 'bg-emerald-600' : 'bg-blue-600'}`} style={{ width: `${(paymentTotals[mode] / paymentMax) * 100}%` }} /></div></div> })}</div></section>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.4fr]">
        <section className="rounded-xl border border-stone-200 bg-white p-5"><h2 className="font-bold text-stone-900">Top-Selling Items</h2><div className="mt-4 space-y-3">{topItems.map((item, i) => <div key={item.name} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-stone-100 text-xs font-black text-stone-500">{i + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-stone-700">{item.name}</p><p className="text-[11px] text-stone-400">{item.quantity} sold</p></div><span className="text-sm font-black text-stone-800">₹{item.revenue}</span></div>)}</div></section>
        <section className="overflow-hidden rounded-xl border border-stone-200 bg-white"><div className="border-b border-stone-100 p-5"><h2 className="font-bold text-stone-900">Recent Orders</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left"><thead className="text-[10px] uppercase text-stone-400"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Payment</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Total</th><th className="px-5 py-3"></th></tr></thead><tbody>{orders.slice(0, 8).map((order) => <tr key={order.id} className="border-t border-stone-100 text-sm"><td className="px-5 py-3 font-bold">{order.number}</td><td className="px-5 py-3 text-stone-500">{order.orderType}</td><td className="px-5 py-3 text-stone-500">{order.paymentMode}</td><td className="px-5 py-3"><span className={`rounded-full px-2 py-1 text-[9px] font-black ${order.kdsStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{order.kdsStatus}</span></td><td className="px-5 py-3 font-bold">₹{order.total.toFixed(0)}</td><td className="px-5 py-3 text-right"><button onClick={() => onViewReceipt(order)} className="text-xs font-bold text-amber-800 hover:underline">View Receipt</button></td></tr>)}</tbody></table></div></section>
      </div>
    </main>
  )
}
