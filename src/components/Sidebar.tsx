import {
  CalendarCheck,
  ChefHat,
  Coffee,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Package,
  Percent,
  RotateCcw,
  Settings,
  ShoppingBag,
  UserCheck,
  Users,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { getInitials, type CurrentUser } from '../data/users'
import { ALLOWED_ROLES_BY_VIEW, type CafeRole, type ViewName } from '../types/cafe'

interface Props {
  active: ViewName
  role: CafeRole
  currentUser: CurrentUser
  pendingReservationsCount: number
  onChange: (view: ViewName) => void
  onReset: () => void
  onSwitchRole: () => void
  mobileOpen: boolean
  onClose: () => void
}

interface NavItem {
  id: ViewName
  label: string
  icon: ComponentType<{ size?: number; strokeWidth?: number }>
  allowedRoles: CafeRole[]
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, allowedRoles: ALLOWED_ROLES_BY_VIEW.dashboard },
  { id: 'pos', label: 'POS Billing', icon: ShoppingBag, allowedRoles: ALLOWED_ROLES_BY_VIEW.pos },
  { id: 'tables', label: 'Tables', icon: LayoutGrid, allowedRoles: ALLOWED_ROLES_BY_VIEW.tables },
  { id: 'reservations', label: 'Reservations', icon: CalendarCheck, allowedRoles: ALLOWED_ROLES_BY_VIEW.reservations },
  { id: 'kds', label: 'Kitchen / KDS', icon: ChefHat, allowedRoles: ALLOWED_ROLES_BY_VIEW.kds },
  { id: 'customers', label: 'Customers', icon: UserCheck, allowedRoles: ALLOWED_ROLES_BY_VIEW.customers },
  { id: 'discounts', label: 'Discounts', icon: Percent, allowedRoles: ALLOWED_ROLES_BY_VIEW.discounts },
  { id: 'reports', label: 'Reports', icon: FileText, allowedRoles: ALLOWED_ROLES_BY_VIEW.reports },
  { id: 'inventory', label: 'Inventory', icon: Package, allowedRoles: ALLOWED_ROLES_BY_VIEW.inventory },
  { id: 'staff', label: 'Staff / Users', icon: Users, allowedRoles: ALLOWED_ROLES_BY_VIEW.staff },
  { id: 'settings', label: 'Settings', icon: Settings, allowedRoles: ALLOWED_ROLES_BY_VIEW.settings },
]

export default function Sidebar({
  active,
  role,
  currentUser,
  pendingReservationsCount,
  onChange,
  onReset,
  onSwitchRole,
  mobileOpen,
  onClose,
}: Props) {
  const visibleItems = NAV_ITEMS.filter((item) => item.allowedRoles.includes(role))
  const isManager = role === 'MANAGER'

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-gradient-to-b from-[#389B96] to-[#2E8B86] text-white transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center gap-3 px-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/25">
            <Coffee size={21} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-extrabold leading-tight tracking-tight text-white">
              Bean &amp; Brew
            </h1>
            <p className="text-[11px] font-medium text-teal-100/90">Cafe POS Suite</p>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3">
          {visibleItems.map(({ id, label, icon: Icon }) => {
            const isActive = active === id
            return (
              <button
                key={id}
                onClick={() => {
                  onChange(id)
                  onClose()
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                  isActive
                    ? 'bg-white text-[#2E8B86] shadow-[0_8px_20px_rgba(15,23,42,.12)]'
                    : 'text-white/85 hover:bg-white/12 hover:text-white'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span className="flex-1 text-left">{label}</span>
                {id === 'reservations' && pendingReservationsCount > 0 && (
                  <span
                    className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-black ${
                      isActive ? 'bg-[#2FA09B] text-white' : 'bg-white text-[#2E8B86]'
                    }`}
                  >
                    {pendingReservationsCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3 p-4">
          <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15">
            <div className="flex items-center gap-2 text-white">
              <HelpCircle size={15} />
              <p className="text-xs font-extrabold">Need Help?</p>
            </div>
            <p className="mt-1 text-[11px] leading-4 text-teal-50/85">
              Switch profiles anytime to test Staff POS and Manager sync.
            </p>
          </div>

          <div className="rounded-2xl bg-white/12 p-3 ring-1 ring-white/15">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-xs font-black text-[#2E8B86]">
                {getInitials(currentUser.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-white">{currentUser.name}</p>
                <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${
                  role === 'MANAGER'
                    ? 'bg-white text-[#2E8B86]'
                    : role === 'CASHIER'
                      ? 'bg-amber-300/90 text-slate-900'
                      : 'bg-white/25 text-white'
                }`}>
                  {role}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                onSwitchRole()
                onClose()
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#2E8B86] transition hover:bg-teal-50"
            >
              <LogOut size={13} />
              Switch User / Logout
            </button>
          </div>

          {isManager && (
            <button
              onClick={onReset}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-[11px] font-bold text-teal-50/90 transition hover:bg-white/10 hover:text-white"
            >
              <RotateCcw size={13} />
              Reset Demo Data
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
