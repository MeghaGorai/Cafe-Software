import { useState } from 'react'
import { Check, ChefHat, Clock3, Coffee } from 'lucide-react'
import type { CafeOrder, CafeRole, KdsStatus } from '../types/cafe'

interface Props {
  role: CafeRole
  orders: CafeOrder[]
  onUpdateStatus: (orderId: string, status: KdsStatus) => void
}

export default function KdsView({ role, orders, onUpdateStatus }: Props) {
  const isWaiter = role === 'WAITER'
  const [station, setStation] = useState<'All' | 'Barista' | 'Kitchen'>('All')
  const active = orders.filter((order) => order.kdsStatus !== 'COMPLETED' && order.kdsStatus !== 'CANCELLED')
  const filtered = active.filter((order) => station === 'All' || order.items.some((item) => item.menuItem.station === station))

  const nextAction = (order: CafeOrder) => {
    if (order.kdsStatus === 'PENDING') return { label: 'Start Preparing', status: 'PREPARING' as KdsStatus }
    if (order.kdsStatus === 'PREPARING') return { label: 'Mark Ready', status: 'READY' as KdsStatus }
    return { label: 'Complete', status: 'COMPLETED' as KdsStatus }
  }

  return (
    <main className="flex-1 p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-bold text-stone-900">Kitchen / Barista Display</h1><p className="mt-1 text-sm text-stone-500">Live preparation queue</p></div><div className="flex gap-2">{(['All', 'Barista', 'Kitchen'] as const).map((item) => <button key={item} onClick={() => setStation(item)} className={`rounded-full px-3 py-2 text-xs font-bold ${station === item ? 'bg-[#2FA09B] text-white' : 'border border-stone-200 bg-white text-stone-500'}`}>{item === 'Barista' ? 'Barista (Drinks)' : item === 'Kitchen' ? 'Kitchen (Food)' : item}</button>)}</div></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((order) => {
          const action = nextAction(order)
          const badge = order.kdsStatus === 'PENDING' ? 'bg-stone-100 text-stone-600' : order.kdsStatus === 'PREPARING' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
          return <article key={order.id} className="rounded-xl border border-stone-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-stone-100 p-4"><div><p className="text-lg font-black text-stone-900">{order.number}</p><p className="mt-1 text-xs text-stone-400">{order.orderType}{order.tableId ? ` · ${order.tableId}` : ''}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${badge}`}>{order.kdsStatus}</span></div>
            <div className="min-h-32 space-y-3 p-4">{order.items.map((item) => <div key={item.key} className="flex gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-stone-100">{item.menuItem.station === 'Barista' ? <Coffee size={16} /> : <ChefHat size={16} />}</div><div><p className="text-sm font-bold text-stone-800">{item.quantity} × {item.menuItem.name}</p>{item.modifiers.length > 0 && <p className="mt-1 text-[11px] text-stone-400">{item.modifiers.join(', ')}</p>}</div></div>)}</div>
            <div className="flex items-center justify-between border-t border-stone-100 p-3"><span className="flex items-center gap-1 text-xs text-stone-400"><Clock3 size={12} />{Math.max(1, Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60_000))} min</span>{isWaiter ? <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-500">Status Only</span> : <button onClick={() => onUpdateStatus(order.id, action.status)} className="flex items-center gap-1.5 rounded-lg bg-[#2FA09B] px-3 py-2 text-xs font-bold text-white">{order.kdsStatus === 'READY' && <Check size={14} />}{action.label}</button>}</div>
          </article>
        })}
      </div>
      {filtered.length === 0 && <div className="grid h-64 place-items-center rounded-xl border border-dashed border-stone-200 text-sm text-stone-400">No active tickets</div>}
    </main>
  )
}
