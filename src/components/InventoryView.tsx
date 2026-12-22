import { useState } from 'react'
import { AlertTriangle, Check, Plus, X } from 'lucide-react'
import type { Ingredient } from '../types/cafe'

interface Props {
  inventory: Ingredient[]
  onRestock: (id: string, amount: number) => void
}

export default function InventoryView({ inventory, onRestock }: Props) {
  const [restockId, setRestockId] = useState<string | null>(null)
  const [restockValue, setRestockValue] = useState('')

  const low = inventory.filter((item) => item.quantity <= item.threshold)
  const defaultAmount = (item: Ingredient) =>
    item.unit === 'litres' || item.unit === 'kg' ? 5 : item.unit === 'loaves' ? 3 : 25

  const openRestock = (item: Ingredient) => {
    setRestockId(item.id)
    setRestockValue(String(defaultAmount(item)))
  }

  const confirmRestock = (item: Ingredient) => {
    const parsed = Number(restockValue)
    if (!Number.isFinite(parsed) || parsed <= 0) return
    onRestock(item.id, parsed)
    setRestockId(null)
    setRestockValue('')
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold text-slate-800">Inventory</h1>
        <p className="mt-1 text-sm font-medium text-slate-500">
          Track raw ingredients and restock automatically deducted supplies
        </p>
      </div>

      {low.length > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <div>
            <p className="font-extrabold">Low-stock alert ({low.length})</p>
            <p className="mt-0.5 text-xs font-medium text-amber-800">
              {low.map((item) => `${item.name} (${item.quantity} ${item.unit})`).join(', ')}
            </p>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Ingredient</th>
                <th className="px-5 py-3">Current Stock</th>
                <th className="px-5 py-3">Unit</th>
                <th className="px-5 py-3">Minimum</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const isLow = item.quantity <= item.threshold
                const isEditing = restockId === item.id
                return (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 last:border-0 ${
                      isLow ? 'bg-amber-50/40' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <td className="px-5 py-4 text-sm font-extrabold text-slate-800">{item.name}</td>
                    <td className="px-5 py-4 text-sm font-bold text-slate-700">{item.quantity}</td>
                    <td className="px-5 py-4 text-sm text-slate-500">{item.unit}</td>
                    <td className="px-5 py-4 text-sm text-slate-500">{item.threshold}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                          isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isLow ? 'Low Stock' : 'OK'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            step="any"
                            autoFocus
                            value={restockValue}
                            onChange={(event) => setRestockValue(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') confirmRestock(item)
                              if (event.key === 'Escape') setRestockId(null)
                            }}
                            className="w-20 rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-[#2FA09B]"
                          />
                          <button
                            type="button"
                            aria-label="Confirm restock"
                            onClick={() => confirmRestock(item)}
                            className="grid h-8 w-8 place-items-center rounded-lg bg-[#2FA09B] text-white hover:bg-[#258E89]"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label="Cancel restock"
                            onClick={() => setRestockId(null)}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRestock(item)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#2FA09B] hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                        >
                          <Plus size={13} />
                          Restock
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
