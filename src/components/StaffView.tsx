import { useMemo, useState, type FormEvent } from 'react'
import { Award, Clock3, Eye, EyeOff, Pencil, Plus, Trash2, Users, X } from 'lucide-react'
import type { User } from '../data/users'
import type { CafeOrder, CafeRole } from '../types/cafe'

const DESIGNATION_OPTIONS = ['Cashier', 'Barista', 'Floor Waiter', 'Kitchen Staff'] as const

interface StaffFormInput {
  name: string
  role: CafeRole
  designation: string
  pin: string
}

interface Props {
  users: User[]
  orders: CafeOrder[]
  currentUserId: string
  onAddUser: (input: StaffFormInput) => void
  onUpdateUser: (userId: string, input: StaffFormInput) => void
  onDeleteUser: (userId: string) => void
  onToggleShift: (userId: string) => void
}

export default function StaffView({
  users,
  orders,
  currentUserId,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onToggleShift,
}: Props) {
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({})
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [name, setName] = useState('')
  const [designation, setDesignation] = useState<string>(DESIGNATION_OPTIONS[0])
  const [pin, setPin] = useState('')
  const [formError, setFormError] = useState('')

  const staffProfiles = useMemo(() => users.filter((user) => user.role !== 'MANAGER'), [users])

  const statsByName = useMemo(() => {
    const map = new Map<string, { orders: number; sales: number }>()
    orders.forEach((order) => {
      const takenBy = order.createdBy?.trim()
      if (!takenBy) return
      const current = map.get(takenBy) ?? { orders: 0, sales: 0 }
      current.orders += 1
      current.sales += order.total
      map.set(takenBy, current)
    })
    return map
  }, [orders])

  const onShiftCount = staffProfiles.filter((user) => Boolean(user.onShift)).length

  const topPerformer = useMemo(() => {
    let best: { user: User; orders: number; sales: number } | null = null
    for (const user of staffProfiles) {
      const stats = statsByName.get(user.name) ?? { orders: 0, sales: 0 }
      if (
        !best ||
        stats.sales > best.sales ||
        (stats.sales === best.sales && stats.orders > best.orders)
      ) {
        best = { user, ...stats }
      }
    }
    return best
  }, [staffProfiles, statsByName])

  const togglePinVisibility = (userId: string) => {
    setRevealedPins((current) => ({ ...current, [userId]: !current[userId] }))
  }

  const openAddModal = () => {
    setEditingUser(null)
    setName('')
    setDesignation(DESIGNATION_OPTIONS[0])
    setPin('')
    setFormError('')
    setShowModal(true)
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)
    setName(user.name)
    setDesignation(user.designation)
    setPin(user.pin)
    setFormError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingUser(null)
    setFormError('')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setFormError('Please enter a full name.')
      return
    }
    if (!/^\d{4}$/.test(pin.trim())) {
      setFormError('PIN must be exactly 4 digits.')
      return
    }

    const payload: StaffFormInput = {
      name: name.trim(),
      role: editingUser ? editingUser.role : designation.toLowerCase().includes('waiter') ? 'WAITER' : 'CASHIER',
      designation,
      pin: pin.trim(),
    }

    if (editingUser) {
      onUpdateUser(editingUser.id, payload)
    } else {
      onAddUser(payload)
    }
    closeModal()
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6 xl:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Staff Management</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Track shift attendance, daily order performance, and 4-digit login PINs
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2FA09B] px-4 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] transition hover:bg-[#258E89]"
        >
          <Plus size={16} />
          Add Staff
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]">
            <Users size={19} />
          </div>
          <p className="mt-4 text-xs font-bold text-slate-400">Total Staff</p>
          <p className="mt-1 text-[26px] font-black leading-none text-slate-800">{staffProfiles.length}</p>
          <p className="mt-2 text-[11px] font-semibold text-slate-400">Active staff profiles</p>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
            <Clock3 size={19} />
          </div>
          <p className="mt-4 text-xs font-bold text-slate-400">On Shift Now</p>
          <p className="mt-1 text-[26px] font-black leading-none text-slate-800">{onShiftCount}</p>
          <p className="mt-2 text-[11px] font-semibold text-emerald-600">
            {staffProfiles.length - onShiftCount} off shift
          </p>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <Award size={19} />
          </div>
          <p className="mt-4 text-xs font-bold text-slate-400">Top Performer Today</p>
          <p className="mt-1 truncate text-[22px] font-black leading-tight text-slate-800">
            {topPerformer && topPerformer.orders > 0 ? topPerformer.user.name : 'No orders yet'}
          </p>
          <p className="mt-1.5 text-[11px] font-bold text-[#2FA09B]">
            {topPerformer && topPerformer.orders > 0
              ? `₹${topPerformer.sales.toLocaleString('en-IN', { maximumFractionDigits: 0 })} · ${topPerformer.orders} orders`
              : 'Orders appear here once tagged'}
          </p>
        </section>
      </div>

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-800">Staff Directory</h2>
            <p className="mt-0.5 text-xs text-slate-400">Click any shift pill to clock staff in or out</p>
          </div>
          <span className="rounded-full bg-[#EAF6F5] px-2.5 py-1 text-[10px] font-extrabold text-[#2FA09B]">
            {staffProfiles.length} members
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Staff Member</th>
                <th className="px-5 py-3">Shift Status</th>
                <th className="px-5 py-3">Today&apos;s Orders</th>
                <th className="px-5 py-3">Today&apos;s Sales</th>
                <th className="px-5 py-3">PIN</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staffProfiles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm font-medium text-slate-400">
                    No staff profiles yet. Click &ldquo;+ Add Staff&rdquo; to create your first team member.
                  </td>
                </tr>
              ) : (
                staffProfiles.map((user) => {
                  const stats = statsByName.get(user.name) ?? { orders: 0, sales: 0 }
                  const isOnShift = Boolean(user.onShift)
                  const isPinVisible = Boolean(revealedPins[user.id])

                  return (
                    <tr key={user.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EAF6F5] text-xs font-black text-[#2FA09B] ring-1 ring-teal-100">
                            {user.avatarInitials}
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-slate-800">{user.name}</p>
                            <p className="text-xs font-medium text-slate-500">{user.designation}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => onToggleShift(user.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                            isOnShift
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${isOnShift ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {isOnShift ? 'On Shift' : 'Off Shift'}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-sm font-bold text-slate-700">{stats.orders}</td>
                      <td className="px-5 py-3.5 text-sm font-black text-slate-800">
                        ₹{stats.sales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="inline-flex items-center gap-2">
                          <span className="w-11 font-mono text-sm font-bold tracking-widest text-slate-700">
                            {isPinVisible ? user.pin : '••••'}
                          </span>
                          <button
                            type="button"
                            aria-label={isPinVisible ? `Hide PIN for ${user.name}` : `Reveal PIN for ${user.name}`}
                            onClick={() => togglePinVisibility(user.id)}
                            className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-[#EAF6F5] hover:text-[#2FA09B]"
                          >
                            {isPinVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-teal-200 hover:bg-[#EAF6F5] hover:text-[#2FA09B]"
                          >
                            <Pencil size={12} />
                            Edit / Reset PIN
                          </button>
                          {user.id !== currentUserId && (
                            <button
                              type="button"
                              onClick={() => onDeleteUser(user.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={12} />
                              Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">
                {editingUser ? 'Edit Staff / Reset PIN' : 'Add Staff Member'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="staff-name" className="mb-1 block text-xs font-bold text-slate-600">
                  Full Name
                </label>
                <input
                  id="staff-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setFormError('')
                  }}
                  placeholder="e.g. Sneha Verma"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="staff-designation" className="mb-1 block text-xs font-bold text-slate-600">
                  Designation
                </label>
                <select
                  id="staff-designation"
                  value={designation}
                  onChange={(event) => setDesignation(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white"
                >
                  {DESIGNATION_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="staff-pin" className="mb-1 block text-xs font-bold text-slate-600">
                  4-Digit PIN
                </label>
                <input
                  id="staff-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value.replace(/\D/g, '').slice(0, 4))
                    setFormError('')
                  }}
                  placeholder="e.g. 4444"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold tracking-widest outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              {formError && <p className="text-xs font-bold text-red-500">{formError}</p>}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2FA09B] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.18)] hover:bg-[#258E89]"
              >
                {editingUser ? 'Save Changes' : 'Add Staff'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
