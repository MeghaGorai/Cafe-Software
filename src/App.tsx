import { useEffect, useRef, useState } from 'react'
import { Bell, Menu, Search, ShoppingCart } from 'lucide-react'
import Sidebar from './components/Sidebar'
import LoginScreen from './components/LoginScreen'
import PosView from './components/PosView'
import TableGrid from './components/TableGrid'
import ReservationsView from './components/ReservationsView'
import KdsView from './components/KdsView'
import InventoryView from './components/InventoryView'
import StaffView from './components/StaffView'
import CustomersView from './components/CustomersView'
import DashboardView from './components/DashboardView'
import ReportsView from './components/ReportsView'
import DiscountsView from './components/DiscountsView'
import SettingsView from './components/SettingsView'
import ReceiptModal from './components/ReceiptModal'
import { useCafeStore } from './hooks/useCafeStore'
import type { CurrentUser, User } from './data/users'
import { ALLOWED_ROLES_BY_VIEW, type CafeOrder, type ViewName } from './types/cafe'

function defaultViewForUser(user: CurrentUser): ViewName {
  if (user.role === 'MANAGER') return 'pos'
  return user.designation === 'Barista' ? 'kds' : 'pos'
}

export default function App() {
  const store = useCafeStore()
  const [active, setActive] = useState<ViewName>(() =>
    store.currentUser ? defaultViewForUser(store.currentUser) : 'pos'
  )
  const [selectedTable, setSelectedTable] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [receipt, setReceipt] = useState<CafeOrder | null>(null)
  const [globalQuery, setGlobalQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
        setSearchFocused(true)
      } else if (event.key === 'Escape') {
        setSearchFocused(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleLogin = (user: User) => {
    const sessionUser = store.login(user)
    setActive(defaultViewForUser(sessionUser))
    setMobileOpen(false)
  }

  const handleSwitchUser = () => {
    store.logout()
    setSelectedTable('')
    setReceipt(null)
    setMobileOpen(false)
  }

  const handleViewChange = (nextView: ViewName) => {
    if (!store.role) return
    if (!ALLOWED_ROLES_BY_VIEW[nextView].includes(store.role)) {
      setActive('pos')
      return
    }
    setActive(nextView)
  }

  if (!store.currentUser || !store.role) {
    return <LoginScreen users={store.users} onLogin={handleLogin} />
  }

  const isManager = store.role === 'MANAGER'
  const effectiveView: ViewName =
    !ALLOWED_ROLES_BY_VIEW[active].includes(store.role) ? 'pos' : active

  const lowStockCount = isManager
    ? store.inventory.filter((item) => item.quantity < item.threshold).length
    : 0
  const cartCount = store.cart.reduce((sum, item) => sum + item.quantity, 0)
  const pendingReservationsCount = store.reservations.filter((res) => res.status === 'Pending').length

  const selectTable = (tableId: string) => {
    setSelectedTable(tableId)
    setActive('pos')
  }

  const handleSeatReservation = (reservationId: string) => {
    const tableId = store.seatReservation(reservationId)
    if (tableId) {
      setSelectedTable(tableId)
      setActive('pos')
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7FAFA] text-slate-800">
      <Sidebar
        active={effectiveView}
        role={store.role}
        currentUser={store.currentUser}
        pendingReservationsCount={pendingReservationsCount}
        onChange={handleViewChange}
        onReset={store.reset}
        onSwitchRole={handleSwitchUser}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 lg:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-label="Toggle menu"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-100 p-2.5 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={19} />
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-base font-extrabold text-slate-800 sm:text-lg">
                Welcome back, {store.currentUser.name}! <span>👋</span>
              </h2>
              <p className="hidden truncate text-xs font-medium text-slate-500 sm:block">
                Here&apos;s what&apos;s happening with your cafe today.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block">
              <label className="flex h-10 w-64 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-slate-400 xl:w-72">
                <Search size={15} />
                <input
                  ref={searchInputRef}
                  value={globalQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  onChange={(event) => setGlobalQuery(event.target.value)}
                  className="min-w-0 flex-1 border-0 bg-transparent text-xs font-medium text-slate-700 outline-none placeholder:text-slate-400"
                  placeholder="Search anything..."
                />
                <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
                  ⌘ K
                </kbd>
              </label>
              {searchFocused && globalQuery.trim().length > 0 && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
                  {(() => {
                    const q = globalQuery.trim().toLowerCase()
                    const matchedMenu = store.menu
                      .filter((item) => item.name.toLowerCase().includes(q))
                      .slice(0, 4)
                    const matchedOrders = store.orders
                      .filter(
                        (order) =>
                          order.number.toLowerCase().includes(q) ||
                          (order.createdBy ?? '').toLowerCase().includes(q)
                      )
                      .slice(0, 4)
                    if (!matchedMenu.length && !matchedOrders.length) {
                      return <p className="p-4 text-xs font-medium text-slate-400">No matches found</p>
                    }
                    return (
                      <div className="divide-y divide-slate-100">
                        {matchedMenu.length > 0 && (
                          <div className="p-2">
                            <p className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                              Menu Items
                            </p>
                            {matchedMenu.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setActive('pos')
                                  setGlobalQuery('')
                                  setSearchFocused(false)
                                }}
                                className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left text-xs font-bold text-slate-700 hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                              >
                                <span>{item.emoji} {item.name}</span>
                                <span>₹{item.price}</span>
                              </button>
                            ))}
                          </div>
                        )}
                        {matchedOrders.length > 0 && (
                          <div className="p-2">
                            <p className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                              Orders
                            </p>
                            {matchedOrders.map((order) => (
                              <button
                                key={order.id}
                                type="button"
                                onClick={() => {
                                  setReceipt(order)
                                  setGlobalQuery('')
                                  setSearchFocused(false)
                                }}
                                className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left text-xs font-bold text-slate-700 hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                              >
                                <span>{order.number} · {order.createdBy ?? 'Unknown'}</span>
                                <span>₹{order.total.toFixed(0)}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>

            {isManager && (
              <button
                aria-label="Notifications"
                onClick={() => handleViewChange(lowStockCount > 0 ? 'inventory' : 'dashboard')}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-slate-100 bg-slate-50 text-slate-600 transition hover:bg-[#EAF6F5] hover:text-[#2FA09B]"
              >
                <Bell size={18} />
                {lowStockCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#2FA09B] px-1 text-[9px] font-black text-white">
                    {lowStockCount}
                  </span>
                )}
              </button>
            )}

            <button
              aria-label="Open cart"
              onClick={() => handleViewChange('pos')}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-slate-100 bg-slate-50 text-slate-600 transition hover:bg-[#EAF6F5] hover:text-[#2FA09B]"
            >
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#2FA09B] px-1 text-[9px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {effectiveView === 'pos' && (
          <PosView
            role={store.role}
            menu={store.menu}
            orders={store.orders}
            tables={store.tables}
            customers={store.customers}
            discounts={store.discounts}
            cart={store.cart}
            addToCart={store.addToCart}
            setCartQuantity={store.setCartQuantity}
            setCartNote={store.setCartNote}
            clearCart={store.clearCart}
            submitOrder={store.submitOrder}
            onUpdateTableStatus={store.updateTableStatus}
            selectedTable={selectedTable}
            setSelectedTable={setSelectedTable}
          />
        )}
        {effectiveView === 'tables' && (
          <TableGrid
            role={store.role}
            tables={store.tables}
            orders={store.orders}
            onSelectAvailable={selectTable}
            onUpdateStatus={store.updateTableStatus}
            onAddItems={selectTable}
            onViewReceipt={setReceipt}
          />
        )}
        {effectiveView === 'reservations' && (
          <ReservationsView
            reservations={store.reservations}
            tables={store.tables}
            onAddReservation={store.addReservation}
            onAssignTable={store.assignReservationTable}
            onUpdateStatus={store.updateReservationStatus}
            onSeatGuest={handleSeatReservation}
          />
        )}
        {effectiveView === 'kds' && (
          <KdsView role={store.role} orders={store.orders} onUpdateStatus={store.updateKdsStatus} />
        )}
        {effectiveView === 'customers' && (
          <CustomersView customers={store.customers} onAddCustomer={store.addCustomer} />
        )}
        {effectiveView === 'discounts' && (
          <DiscountsView
            role={store.role}
            discounts={store.discounts}
            onAddDiscount={store.addDiscount}
            onUpdateDiscount={store.updateDiscount}
            onToggleDiscount={store.toggleDiscount}
            onDeleteDiscount={store.deleteDiscount}
          />
        )}
        {effectiveView === 'reports' && (
          <ReportsView
            currentUser={store.currentUser}
            orders={store.orders}
            auditLogs={store.auditLogs}
            onVoidOrder={store.voidOrder}
            onViewReceipt={setReceipt}
          />
        )}
        {isManager && effectiveView === 'inventory' && (
          <InventoryView inventory={store.inventory} onRestock={store.restock} />
        )}
        {isManager && effectiveView === 'staff' && (
          <StaffView
            users={store.users}
            orders={store.orders}
            currentUserId={store.currentUser.id}
            onAddUser={store.addUser}
            onUpdateUser={store.updateUser}
            onDeleteUser={store.deleteUser}
            onToggleShift={store.toggleShift}
          />
        )}
        {isManager && effectiveView === 'dashboard' && (
          <DashboardView
            role={store.role}
            orders={store.orders}
            onViewReceipt={setReceipt}
            onNewOrder={() => setActive('pos')}
          />
        )}
        {isManager && effectiveView === 'settings' && (
          <SettingsView
            users={store.users}
            currentUserId={store.currentUser.id}
            onAddUser={store.addUser}
            onUpdateUser={store.updateUser}
            onDeleteUser={store.deleteUser}
            onReset={store.reset}
            onSwitchRole={handleSwitchUser}
          />
        )}
      </div>
      <ReceiptModal order={receipt} onClose={() => setReceipt(null)} />
    </div>
  )
}
