import { useState } from 'react'
import { Clock3, Printer, Plus, X } from 'lucide-react'
import type { CafeOrder, CafeTable, TableStatus } from '../types/cafe'

interface Props {
  tables: CafeTable[]
  orders: CafeOrder[]
  onSelectAvailable: (tableId: string) => void
  onUpdateStatus: (tableId: string, status: TableStatus) => void
  onAddItems: (tableId: string) => void
  onViewReceipt: (order: CafeOrder) => void
}

export default function TableGrid({ tables, orders, onSelectAvailable, onUpdateStatus, onAddItems, onViewReceipt }: Props) {
  const [drawerTable, setDrawerTable] = useState<CafeTable | null>(null)
  const activeOrder = (table: CafeTable) => orders.find((order) => order.id === table.activeOrderId)

  const elapsed = (table: CafeTable) => {
    if (!table.occupiedAt) return '0 min'
    return `${Math.max(0, Math.floor((Date.now() - new Date(table.occupiedAt).getTime()) / 60_000))} min`
  }

  const group = (area: 'Indoor' | 'Outdoor') => (
    <section>
      <div className="mb-3 flex items-center gap-2"><h2 className="font-bold text-stone-900">{area}</h2><span className="text-xs text-stone-400">{tables.filter((table) => table.area === area).length} tables</span></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {tables.filter((table) => table.area === area).map((table) => {
          const order = activeOrder(table)
          const styles = table.status === 'AVAILABLE' ? 'border-emerald-200 bg-emerald-50/40' : table.status === 'OCCUPIED' ? 'border-blue-200 bg-blue-50/40' : 'border-amber-200 bg-amber-50/50'
          return (
            <button key={table.id} onClick={() => table.status === 'AVAILABLE' ? onSelectAvailable(table.id) : setDrawerTable(table)} className={`min-h-36 rounded-xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${styles}`}>
              <div className="flex items-start justify-between"><span className="text-lg font-black text-stone-900">{table.number}</span><span className={`rounded-full px-2 py-1 text-[9px] font-black ${table.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-700' : table.status === 'OCCUPIED' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{table.status.replace('_', ' ')}</span></div>
              <p className="mt-3 text-xs text-stone-500">{table.seats} seats</p>
              {order ? <p className="mt-3 text-sm font-black text-stone-800">₹{order.total.toFixed(0)}</p> : <p className="mt-3 text-sm font-bold text-stone-300">No active order</p>}
              <div className="mt-2 flex items-center gap-1 text-xs text-stone-400"><Clock3 size={12} />{elapsed(table)}</div>
            </button>
          )
        })}
      </div>
    </section>
  )

  return (
    <main className="flex-1 p-4 sm:p-6">
      <div className="mb-6"><h1 className="text-2xl font-bold text-stone-900">Table & Floor Plan</h1><p className="mt-1 text-sm text-stone-500">Live seating and order overview</p></div>
      <div className="space-y-8">{group('Indoor')}{group('Outdoor')}</div>
      {drawerTable && <div className="fixed inset-0 z-[60] bg-stone-950/30"><div className="absolute inset-y-0 right-0 w-full max-w-sm bg-white p-5 shadow-2xl"><div className="flex items-center justify-between"><div><p className="text-xs text-stone-400">Table</p><h2 className="text-xl font-black text-stone-900">{drawerTable.number}</h2></div><button onClick={() => setDrawerTable(null)} className="rounded-full p-2 hover:bg-stone-100"><X size={18} /></button></div>
        <div className="mt-8 space-y-3"><button onClick={() => { onAddItems(drawerTable.id); setDrawerTable(null) }} className="flex w-full items-center gap-3 rounded-lg border border-stone-200 p-4 text-sm font-bold hover:bg-stone-50"><Plus size={18} />Add more items</button>
        <button onClick={() => { const order = activeOrder(drawerTable); if (order) onViewReceipt(order); setDrawerTable(null) }} className="flex w-full items-center gap-3 rounded-lg border border-stone-200 p-4 text-sm font-bold hover:bg-stone-50"><Printer size={18} />Print the bill</button>
        <button onClick={() => { onUpdateStatus(drawerTable.id, 'AVAILABLE'); setDrawerTable(null) }} className="w-full rounded-lg bg-emerald-700 p-4 text-sm font-bold text-white">Mark Cleared / Available</button></div>
      </div></div>}
    </main>
  )
}
