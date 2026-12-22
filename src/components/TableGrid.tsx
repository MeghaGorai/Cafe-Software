import { useState } from 'react'
import { Clock3, Plus, Printer, Users, X } from 'lucide-react'
import type { CafeOrder, CafeRole, CafeTable, TableStatus } from '../types/cafe'

interface Props {
  role: CafeRole
  tables: CafeTable[]
  orders: CafeOrder[]
  onSelectAvailable: (tableId: string) => void
  onUpdateStatus: (tableId: string, status: TableStatus) => void
  onAddItems: (tableId: string) => void
  onViewReceipt: (order: CafeOrder) => void
}

export default function TableGrid({
  role,
  tables,
  orders,
  onSelectAvailable,
  onUpdateStatus,
  onAddItems,
  onViewReceipt,
}: Props) {
  const isWaiter = role === 'WAITER'
  const [drawerTableId, setDrawerTableId] = useState<string | null>(null)
  const drawerTable = drawerTableId ? tables.find((table) => table.id === drawerTableId) ?? null : null
  const activeOrder = (table: CafeTable) => orders.find((order) => order.id === table.activeOrderId)

  const elapsed = (table: CafeTable) => {
    if (!table.occupiedAt) return '0 min'
    return `${Math.max(0, Math.floor((Date.now() - new Date(table.occupiedAt).getTime()) / 60_000))} min`
  }

  const group = (area: 'Indoor' | 'Outdoor') => (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-base font-extrabold text-slate-800">{area}</h2>
        <span className="rounded-full bg-[#EAF6F5] px-2.5 py-0.5 text-[11px] font-bold text-[#2E8B86]">
          {tables.filter((table) => table.area === area).length} tables
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {tables
          .filter((table) => table.area === area)
          .map((table) => {
            const order = activeOrder(table)
            const styles =
              table.status === 'AVAILABLE'
                ? 'border-emerald-200 bg-white hover:border-emerald-400'
                : table.status === 'RESERVED'
                  ? 'border-purple-200 bg-purple-50/50 hover:border-purple-400'
                  : table.status === 'OCCUPIED'
                    ? 'border-teal-200 bg-[#EAF6F5]/60 hover:border-[#2FA09B]'
                    : table.status === 'BILL_REQUESTED'
                      ? 'border-amber-200 bg-amber-50/50 hover:border-amber-400'
                      : 'border-blue-200 bg-blue-50/50 hover:border-blue-400'
            const badge =
              table.status === 'AVAILABLE'
                ? 'bg-emerald-100 text-emerald-700'
                : table.status === 'RESERVED'
                  ? 'bg-purple-100 text-purple-700'
                  : table.status === 'OCCUPIED'
                    ? 'bg-[#2FA09B]/15 text-[#2E8B86]'
                    : table.status === 'BILL_REQUESTED'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-blue-100 text-blue-700'

            return (
              <button
                key={table.id}
                onClick={() =>
                  table.status === 'AVAILABLE' ? onSelectAvailable(table.id) : setDrawerTableId(table.id)
                }
                className={`min-h-36 rounded-2xl border p-4 text-left shadow-[0_6px_22px_rgba(15,23,42,.03)] transition hover:-translate-y-0.5 hover:shadow-md ${styles}`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-lg font-black text-slate-800">{table.number}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${badge}`}>
                    {table.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-3 flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Users size={12} />
                  {table.seats} seats
                </p>
                {table.status === 'RESERVED' ? (
                  <div className="mt-2.5">
                    <p className="truncate text-xs font-extrabold text-purple-800">
                      {table.reservedGuestName ?? 'Reserved Guest'}
                    </p>
                    <p className="text-[11px] font-semibold text-purple-600">
                      Arrives {table.reservedTime ?? 'soon'}
                    </p>
                  </div>
                ) : order ? (
                  <p className="mt-3 text-base font-black text-slate-800">₹{order.total.toFixed(0)}</p>
                ) : (
                  <p className="mt-3 text-xs font-bold text-slate-300">Tap to start order</p>
                )}
                {table.status !== 'RESERVED' && (
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <Clock3 size={12} />
                    {elapsed(table)}
                  </div>
                )}
              </button>
            )
          })}
      </div>
    </section>
  )

  const drawerOrder = drawerTable ? activeOrder(drawerTable) : undefined

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-800">Table &amp; Floor Plan</h1>
        <p className="mt-1 text-sm font-medium text-slate-500">
          Live seating, active orders, and bill status
        </p>
      </div>
      <div className="space-y-8">
        {group('Indoor')}
        {group('Outdoor')}
      </div>

      {drawerTable && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/35 backdrop-blur-[2px]"
          onClick={() => setDrawerTableId(null)}
        >
          <div
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2FA09B]">
                  {drawerTable.area} Table
                </p>
                <h2 className="mt-0.5 text-2xl font-black text-slate-800">{drawerTable.number}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock3 size={12} /> Seated {elapsed(drawerTable)} ago · {drawerTable.seats} seats
                </p>
              </div>
              <button
                onClick={() => setDrawerTableId(null)}
                aria-label="Close drawer"
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto">
              {drawerOrder ? (
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
                    <div>
                      <p className="text-sm font-extrabold text-slate-800">{drawerOrder.number}</p>
                      {drawerOrder.createdBy && (
                        <p className="text-[11px] font-medium text-slate-500">
                          Taken by {drawerOrder.createdBy}
                        </p>
                      )}
                    </div>
                    <span className="rounded-full bg-[#EAF6F5] px-2.5 py-1 text-[10px] font-black text-[#2E8B86]">
                      {drawerOrder.kdsStatus}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {drawerOrder.items.map((item) => (
                      <div key={item.key} className="flex justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-slate-800">
                            {item.quantity} × {item.menuItem.name}
                          </p>
                          {item.modifiers.length > 0 && (
                            <p className="text-[10px] text-slate-400">{item.modifiers.join(', ')}</p>
                          )}
                          {item.note && (
                            <p className="text-[10px] italic text-[#2E8B86]">Note: {item.note}</p>
                          )}
                        </div>
                        <span className="font-bold text-slate-700">
                          ₹{(item.unitPrice * item.quantity).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-300 pt-3 text-base font-black text-slate-800">
                    <span>Total</span>
                    <span>₹{drawerOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs font-medium text-slate-400">
                  No active order linked to this table.
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
              {drawerTable.status === 'RESERVED' ? (
                isWaiter ? (
                  <div className="rounded-xl border border-purple-200 bg-purple-50 p-3.5 text-center text-xs font-bold text-purple-800">
                    Reserved for {drawerTable.reservedGuestName ?? 'guest'} ({drawerTable.reservedTime ?? 'upcoming'}). Do not seat walk-ins here.
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        onUpdateStatus(drawerTable.id, 'OCCUPIED')
                        onAddItems(drawerTable.id)
                        setDrawerTableId(null)
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2FA09B] p-3.5 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] hover:bg-[#258E89]"
                    >
                      Seat Guest &amp; Open POS
                    </button>
                    <button
                      onClick={() => {
                        onUpdateStatus(drawerTable.id, 'AVAILABLE')
                        setDrawerTableId(null)
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Release Reservation
                    </button>
                  </>
                )
              ) : (
                <>
                  <button
                    onClick={() => {
                      onAddItems(drawerTable.id)
                      setDrawerTableId(null)
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-bold text-slate-700 transition hover:border-[#2FA09B] hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                  >
                    <Plus size={17} />
                    Add More Items
                  </button>
                  {isWaiter ? (
                    <button
                      disabled={drawerTable.status === 'BILL_REQUESTED' || drawerTable.status === 'PAID'}
                      onClick={() => {
                        onUpdateStatus(drawerTable.id, 'BILL_REQUESTED')
                        setDrawerTableId(null)
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 p-3.5 text-sm font-extrabold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {drawerTable.status === 'BILL_REQUESTED' ? 'Bill Already Requested' : 'Request Bill'}
                    </button>
                  ) : (
                    <>
                      <button
                        disabled={!drawerOrder}
                        onClick={() => {
                          if (!drawerOrder) return
                          onUpdateStatus(drawerTable.id, 'PAID')
                          onViewReceipt(drawerOrder)
                          setDrawerTableId(null)
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2FA09B] p-3.5 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] transition hover:bg-[#258E89] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Printer size={17} />
                        Collect Payment &amp; Print Bill
                      </button>
                      <button
                        onClick={() => {
                          onUpdateStatus(drawerTable.id, 'AVAILABLE')
                          setDrawerTableId(null)
                        }}
                        className="w-full rounded-xl bg-emerald-600 p-3.5 text-sm font-extrabold text-white transition hover:bg-emerald-700"
                      >
                        Clear Table / Mark Available
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
