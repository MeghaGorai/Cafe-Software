import { AlertTriangle, Plus } from 'lucide-react'
import type { Ingredient } from '../types/cafe'

interface Props {
  inventory: Ingredient[]
  onRestock: (id: string, amount: number) => void
}

export default function InventoryView({ inventory, onRestock }: Props) {
  const low = inventory.filter((item) => item.quantity < item.threshold)
  const restockAmount = (item: Ingredient) => item.unit === 'litres' || item.unit === 'kg' ? 5 : item.unit === 'loaves' ? 3 : 25
  return (
    <main className="flex-1 p-4 sm:p-6">
      <div className="mb-5"><h1 className="text-2xl font-bold text-stone-900">Inventory</h1><p className="mt-1 text-sm text-stone-500">Track raw ingredients and stock levels</p></div>
      {low.length > 0 && <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><div><p className="font-bold">Low-stock alert</p><p className="mt-0.5 text-xs">{low.map((item) => item.name).join(', ')}</p></div></div>}
      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left">
          <thead className="border-b border-stone-100 bg-stone-50 text-[11px] uppercase tracking-wider text-stone-400"><tr><th className="px-5 py-3">Ingredient</th><th className="px-5 py-3">Current Stock</th><th className="px-5 py-3">Unit</th><th className="px-5 py-3">Minimum</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
          <tbody>{inventory.map((item) => { const isLow = item.quantity < item.threshold; return <tr key={item.id} className="border-b border-stone-100 last:border-0"><td className="px-5 py-4 text-sm font-bold text-stone-800">{item.name}</td><td className="px-5 py-4 text-sm font-semibold text-stone-700">{item.quantity}</td><td className="px-5 py-4 text-sm text-stone-500">{item.unit}</td><td className="px-5 py-4 text-sm text-stone-500">{item.threshold}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>{isLow ? 'LOW STOCK' : 'OK'}</span></td><td className="px-5 py-4 text-right"><button onClick={() => onRestock(item.id, restockAmount(item))} className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-2 text-xs font-bold text-stone-600 hover:border-amber-300 hover:bg-amber-50"><Plus size={13} />Restock</button></td></tr> })}</tbody>
        </table></div>
      </div>
    </main>
  )
}
