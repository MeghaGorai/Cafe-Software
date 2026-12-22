import { useState, type FormEvent } from 'react'
import { Coffee, Eye, EyeOff, Pencil, Plus, RotateCcw, ShieldCheck, Trash2, Users, X } from 'lucide-react'
import type { User } from '../data/users'
import type { CafeRole } from '../types/cafe'

interface UserInput {
  name: string
  role: CafeRole
  designation: string
  pin: string
}

interface Props {
  users: User[]
  currentUserId: string
  onAddUser: (input: UserInput) => void
  onUpdateUser: (userId: string, input: UserInput) => void
  onDeleteUser: (userId: string) => void
  onReset: () => void
  onSwitchRole: () => void
}

export default function SettingsView({
  users,
  currentUserId,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onReset,
  onSwitchRole,
}: Props) {
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [showPins, setShowPins] = useState(false)
  const [name, setName] = useState('')
  const [designation, setDesignation] = useState('')
  const [role, setRole] = useState<CafeRole>('CASHIER')
  const [pin, setPin] = useState('')
  const [formError, setFormError] = useState('')

  const openAddForm = () => {
    setEditingUser(null)
    setName('')
    setDesignation('')
    setRole('CASHIER')
    setPin('')
    setFormError('')
    setShowForm(true)
  }

  const openEditForm = (user: User) => {
    setEditingUser(user)
    setName(user.name)
    setDesignation(user.designation)
    setRole(user.role)
    setPin(user.pin)
    setFormError('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingUser(null)
    setFormError('')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setFormError('Please enter a name.')
      return
    }
    if (!designation.trim()) {
      setFormError('Please enter a designation (e.g. Cashier, Barista).')
      return
    }
    if (!/^\d{4}$/.test(pin.trim())) {
      setFormError('PIN must be exactly 4 digits.')
      return
    }

    const payload: UserInput = {
      name: name.trim(),
      role,
      designation: designation.trim(),
      pin: pin.trim(),
    }

    if (editingUser) {
      onUpdateUser(editingUser.id, payload)
    } else {
      onAddUser(payload)
    }
    closeForm()
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6 xl:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-800">Settings</h1>
        <p className="mt-1 text-sm font-medium text-slate-500">Cafe profile, staff accounts, PIN management, and demo controls</p>
      </div>

      <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800">Staff &amp; Manager Profiles</h2>
              <p className="text-xs text-slate-400">Add or edit accounts saved in browser localStorage</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPins((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              {showPins ? <EyeOff size={14} /> : <Eye size={14} />}
              {showPins ? 'Hide PINs' : 'Show PINs'}
            </button>
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2FA09B] px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.18)] transition hover:bg-[#258E89]"
            >
              <Plus size={14} />
              Add Staff
            </button>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Profile</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">PIN</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-black ${
                          user.role === 'MANAGER'
                            ? 'bg-[#2FA09B] text-white'
                            : 'bg-[#EAF6F5] text-[#2FA09B] ring-1 ring-teal-100'
                        }`}
                      >
                        {user.avatarInitials}
                      </div>
                      <span className="text-sm font-extrabold text-slate-800">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-600">{user.designation}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
                        user.role === 'MANAGER'
                          ? 'bg-[#EAF6F5] text-[#2FA09B]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm font-bold text-slate-700">
                    {showPins ? user.pin : '••••'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(user)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-teal-200 hover:bg-[#EAF6F5] hover:text-[#2FA09B]"
                      >
                        <Pencil size={12} />
                        Edit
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
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid max-w-4xl gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]">
              <Coffee size={20} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800">Store Profile</h2>
              <p className="text-xs text-slate-400">Active frontend workspace</p>
            </div>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <dt className="font-semibold text-slate-500">Cafe Name</dt>
              <dd className="font-extrabold text-slate-800">Bean &amp; Brew</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <dt className="font-semibold text-slate-500">Tax Rate (GST)</dt>
              <dd className="font-extrabold text-slate-800">5%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-semibold text-slate-500">Storage Mode</dt>
              <dd className="font-extrabold text-emerald-600">Browser localStorage</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800">Session &amp; Demo Data</h2>
              <p className="text-xs text-slate-400">Switch user or restore initial orders &amp; stock</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <button
              onClick={onSwitchRole}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-[#EAF6F5] px-4 py-3 text-xs font-extrabold text-[#2FA09B] transition hover:bg-[#EAF6F5]"
            >
              Switch User / Logout
            </button>
            <button
              onClick={onReset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-extrabold text-red-600 transition hover:bg-red-100"
            >
              <RotateCcw size={14} />
              Reset Demo Data
            </button>
          </div>
        </section>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={closeForm}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">
                {editingUser ? 'Edit Profile' : 'Add Staff Profile'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeForm}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="profile-name" className="mb-1 block text-xs font-bold text-slate-600">
                  Full Name
                </label>
                <input
                  id="profile-name"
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
                <label htmlFor="profile-designation" className="mb-1 block text-xs font-bold text-slate-600">
                  Designation
                </label>
                <input
                  id="profile-designation"
                  value={designation}
                  onChange={(event) => {
                    setDesignation(event.target.value)
                    setFormError('')
                  }}
                  placeholder="e.g. Cashier, Barista, Floor Waiter"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="profile-role" className="mb-1 block text-xs font-bold text-slate-600">
                    Role
                  </label>
                  <select
                    id="profile-role"
                    value={role}
                    onChange={(event) => setRole(event.target.value as CafeRole)}
                    disabled={editingUser?.id === currentUserId}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-[#2FA09B] focus:bg-white disabled:opacity-60"
                  >
                    <option value="WAITER">Waiter</option>
                    <option value="CASHIER">Cashier</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="profile-pin" className="mb-1 block text-xs font-bold text-slate-600">
                    4-Digit PIN
                  </label>
                  <input
                    id="profile-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(event) => {
                      setPin(event.target.value.replace(/\D/g, '').slice(0, 4))
                      setFormError('')
                    }}
                    placeholder="1234"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold tracking-widest outline-none focus:border-[#2FA09B] focus:bg-white"
                  />
                </div>
              </div>

              {formError && <p className="text-xs font-bold text-red-500">{formError}</p>}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2FA09B] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.18)] hover:bg-[#258E89]"
              >
                {editingUser ? 'Save Changes' : 'Create Profile'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
