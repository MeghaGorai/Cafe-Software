import { useState } from 'react'
import { Menu } from 'lucide-react'
import Sidebar, { type ViewName } from './components/Sidebar'
import PosView from './components/PosView'
import TableGrid from './components/TableGrid'
import KdsView from './components/KdsView'
import InventoryView from './components/InventoryView'
import DashboardView from './components/DashboardView'
import ReceiptModal from './components/ReceiptModal'
import { useCafeStore } from './hooks/useCafeStore'
import type { CafeOrder } from './types/cafe'

export default function App() {
  const store = useCafeStore()
  const [active, setActive] = useState<ViewName>('pos')
  const [selectedTable, setSelectedTable] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [receipt, setReceipt] = useState<CafeOrder | null>(null)

  const selectTable = (tableId: string) => {
    setSelectedTable(tableId)
    setActive('pos')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f7f5]">
      <Sidebar active={active} onChange={setActive} onReset={store.reset} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center border-b border-stone-200 bg-white px-4 lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 hover:bg-stone-100"><Menu size={20} /></button>
          <p className="ml-2 font-black text-stone-800">Bean & Brew</p>
        </header>
        {active === 'pos' && <PosView tables={store.tables} cart={store.cart} addToCart={store.addToCart} setCartQuantity={store.setCartQuantity} submitOrder={store.submitOrder} selectedTable={selectedTable} setSelectedTable={setSelectedTable} />}
        {active === 'tables' && <TableGrid tables={store.tables} orders={store.orders} onSelectAvailable={selectTable} onUpdateStatus={store.updateTableStatus} onAddItems={selectTable} onViewReceipt={setReceipt} />}
        {active === 'kds' && <KdsView orders={store.orders} onUpdateStatus={store.updateKdsStatus} />}
        {active === 'inventory' && <InventoryView inventory={store.inventory} onRestock={store.restock} />}
        {active === 'dashboard' && <DashboardView orders={store.orders} onViewReceipt={setReceipt} />}
      </div>
      <ReceiptModal order={receipt} onClose={() => setReceipt(null)} />
    </div>
  )
}
