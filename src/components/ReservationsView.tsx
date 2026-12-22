import { useMemo, useState } from 'react'
import { CalendarCheck, Check, Clock3, Globe, Phone, Plus, Users, XCircle } from 'lucide-react'
import type { CafeTable, Reservation, ReservationStatus } from '../types/cafe'

interface Props {
  reservations: Reservation[]
  tables: CafeTable[]
  onAddReservation: (input: {
    guestName: string
    phone: string
    partySize: number
    timeSlot: string
    source?: Reservation['source']
    notes?: string
  }) => void
  onAssignTable: (reservationId: string, tableId: string | undefined) => void
  onUpdateStatus: (reservationId: string, status: ReservationStatus) => void
  onSeatGuest: (reservationId: string) => void
}

const STATUS_BADGE: Record<ReservationStatus, string> = {
  Pending: 'bg-amber-100 text-amber-700',
  Confirmed: 'bg-[#EAF6F5] text-[#2E8B86]',
  Seated: 'bg-emerald-100 text-emerald-700',
  'No-Show': 'bg-slate-100 text-slate-600',
  Cancelled: 'bg-red-100 text-red-700',
}

const DEMO_NAMES = ['Riya Sen', 'Karan Malhotra', 'Nisha Iyer', 'Dev Sharma', 'Pooja Reddy'] as const
const DEMO_SLOTS = ['7:15 PM', '7:45 PM', '8:15 PM', '8:30 PM', '9:00 PM'] as const

export default function ReservationsView({
  reservations,
  tables,
  onAddReservation,
  onAssignTable,
  onUpdateStatus,
  onSeatGuest,
}: Props) {
  const [filter, setFilter] = useState<'All' | ReservationStatus>('All')

  const pendingCount = reservations.filter((item) => item.status === 'Pending').length
  const filtered = useMemo(
    () => (filter === 'All' ? reservations : reservations.filter((item) => item.status === filter)),
    [reservations, filter]
  )

  const simulateWebBooking = () => {
    const idx = reservations.length % DEMO_NAMES.length
    onAddReservation({
      guestName: DEMO_NAMES[idx],
      phone: `98${Math.floor(10000000 + Math.random() * 89999999)}`,
      partySize: 2 + (idx % 3),
      timeSlot: DEMO_SLOTS[idx],
      source: 'Website',
      notes: 'Booked online via Bean & Brew website',
    })
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-800">Website Reservations</h1>
            {pendingCount > 0 && (
              <span className="rounded-full bg-[#2FA09B] px-2.5 py-0.5 text-xs font-black text-white">
                {pendingCount} New
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Confirm incoming bookings, assign tables, and seat guests directly into POS Billing
          </p>
        </div>

        <button
          type="button"
          onClick={simulateWebBooking}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2FA09B] px-4 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] transition hover:bg-[#258E89]"
        >
          <Plus size={16} />
          Simulate Web Booking
        </button>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {(['All', 'Pending', 'Confirmed', 'Seated', 'No-Show', 'Cancelled'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
              filter === status
                ? 'bg-[#2FA09B] text-white shadow-[0_6px_14px_rgba(47,160,155,.22)]'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-200 hover:bg-[#EAF6F5]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="grid h-56 place-items-center rounded-2xl border border-dashed border-slate-200 bg-white text-sm font-medium text-slate-400">
          No reservations in this filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((res) => {
            const assignableTables = tables.filter(
              (table) =>
                table.status === 'AVAILABLE' || table.id === res.tableId || table.reservationId === res.id
            )
            const canAction = res.status === 'Pending' || res.status === 'Confirmed'

            return (
              <section
                key={res.id}
                className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-800">{res.guestName}</h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Phone size={12} /> {res.phone}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${STATUS_BADGE[res.status]}`}>
                    {res.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1">
                    <Users size={13} className="text-[#2FA09B]" /> {res.partySize} guests
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1">
                    <Clock3 size={13} className="text-[#2FA09B]" /> {res.timeSlot}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#EAF6F5] px-2.5 py-1 text-[#2E8B86]">
                    <Globe size={12} /> {res.source}
                  </span>
                </div>

                {res.notes && (
                  <p className="mt-2.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] italic text-slate-500">
                    “{res.notes}”
                  </p>
                )}

                <div className="mt-4">
                  <label className="mb-1 block text-[11px] font-bold text-slate-500">Assigned Table</label>
                  <select
                    disabled={!canAction}
                    value={res.tableId ?? ''}
                    onChange={(event) => onAssignTable(res.id, event.target.value || undefined)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white disabled:opacity-60"
                  >
                    <option value="">Unassigned (pick a table)</option>
                    {assignableTables.map((table) => (
                      <option key={table.id} value={table.id}>
                        {table.number} · {table.area} ({table.seats} seats)
                      </option>
                    ))}
                  </select>
                </div>

                {canAction && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    {res.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(res.id, 'Confirmed')}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#EAF6F5] px-3 py-2 text-xs font-extrabold text-[#2E8B86] hover:bg-teal-100"
                      >
                        <Check size={14} /> Confirm
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!res.tableId}
                      onClick={() => onSeatGuest(res.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#2FA09B] px-3 py-2 text-xs font-extrabold text-white shadow-[0_6px_14px_rgba(47,160,155,.22)] hover:bg-[#258E89] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <CalendarCheck size={14} /> Seat Guest
                    </button>
                    <button
                      type="button"
                      aria-label="Mark No-Show"
                      onClick={() => onUpdateStatus(res.id, 'No-Show')}
                      className="rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-bold text-slate-500 hover:bg-slate-100"
                    >
                      No-Show
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel booking"
                      onClick={() => onUpdateStatus(res.id, 'Cancelled')}
                      className="rounded-xl border border-red-200 px-2.5 py-2 text-red-500 hover:bg-red-50"
                    >
                      <XCircle size={15} />
                    </button>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}
    </main>
  )
}
