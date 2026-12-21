import { Coffee, LayoutDashboard, Package, ReceiptText, RotateCcw, Table2, UtensilsCrossed } from 'lucide-react'

export type ViewName = 'pos' | 'tables' | 'kds' | 'inventory' | 'dashboard'

interface Props {
  active: ViewName
  onChange: (view: ViewName) => void
  onReset: () => void
  mobileOpen: boolean
  onClose: () => void
}

const items = [
  { id: 'pos' as const, label: 'POS Billing', icon: ReceiptText },
  { id: 'tables' as const, label: 'Tables', icon: Table2 },
  { id: 'kds' as const, label: 'Kitchen / KDS', icon: UtensilsCrossed },
  { id: 'inventory' as const, label: 'Inventory', icon: Package },
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
]

export default function Sidebar({ active, onChange, onReset, mobileOpen, onClose }: Props) {
  return (
    <>
      {mobileOpen && <button aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-40 bg-black/30 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-stone-200 bg-[#fcfbf8] transition-transform lg:static lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-20 items-center gap-3 px-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-900 text-white shadow-sm"><Coffee size={21} /></div>
          <div><h1 className="text-[15px] font-bold leading-tight text-stone-900">Bean & Brew</h1><p className="text-xs text-stone-400">Cafe Management</p></div>
        </div>
        <nav className="mt-5 space-y-1 px-3">
          {items.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { onChange(id); onClose() }} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${active === id ? 'bg-amber-100 text-amber-950' : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'}`}>
              <Icon size={18} strokeWidth={2} />{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto p-4">
          <button onClick={onReset} className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-200 px-3 py-2.5 text-xs font-semibold text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
            <RotateCcw size={14} /> Reset Demo Data
          </button>
        </div>
      </aside>
    </>
  )
}
