import { useMemo, useState, type FormEvent } from 'react'
import { Award, Phone, Plus, Search, UserCheck, X } from 'lucide-react'
import { getInitials } from '../data/users'
import type { Customer } from '../types/cafe'

interface Props {
  customers: Customer[]
  onAddCustomer: (input: { name: string; phone: string }) => void
}

function getTier(points: number): { label: 'VIP' | 'Gold' | 'Regular'; className: string } {
  if (points >= 500) return { label: 'VIP', className: 'bg-purple-100 text-purple-700' }
  if (points >= 200) return { label: 'Gold', className: 'bg-amber-100 text-amber-700' }
  return { label: 'Regular', className: 'bg-[#EAF6F5] text-[#2E8B86]' }
}

export default function CustomersView({ customers, onAddCustomer }: Props) {
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(q) || customer.phone.toLowerCase().includes(q)
    )
  }, [customers, search])

  const totalPoints = customers.reduce((sum, customer) => sum + customer.loyaltyPoints, 0)
  const vipCount = customers.filter((customer) => customer.loyaltyPoints >= 500).length

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Please enter customer name.')
      return
    }
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }
    onAddCustomer({ name: name.trim(), phone: phone.replace(/\D/g, '') })
    setName('')
    setPhone('')
    setError('')
    setShowModal(false)
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Customers</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Loyalty directory, visit history, and walk-in registration
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowModal(true)
            setError('')
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2FA09B] px-4 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] transition hover:bg-[#258E89]"
        >
          <Plus size={16} />
          Add Customer
        </button>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[#EAF6F5] text-[#2FA09B]">
            <UserCheck size={19} />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-400">Total Members</p>
          <p className="mt-1 text-2xl font-black text-slate-800">{customers.length}</p>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-purple-100 text-purple-600">
            <Award size={19} />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-400">VIP Members</p>
          <p className="mt-1 text-2xl font-black text-slate-800">{vipCount}</p>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-amber-100 text-amber-600">
            <Phone size={19} />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-400">Loyalty Points Issued</p>
          <p className="mt-1 text-2xl font-black text-slate-800">{totalPoints.toLocaleString('en-IN')}</p>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-extrabold text-slate-800">Customer Directory</h2>
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or phone..."
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs font-medium outline-none focus:border-[#2FA09B] focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Tier</th>
                <th className="px-5 py-3">Visits</th>
                <th className="px-5 py-3">Total Spent</th>
                <th className="px-5 py-3">Points</th>
                <th className="px-5 py-3 text-right">Last Visit</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm font-medium text-slate-400">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => {
                  const tier = getTier(customer.loyaltyPoints)
                  return (
                    <tr key={customer.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#EAF6F5] text-xs font-black text-[#2E8B86]">
                            {getInitials(customer.name)}
                          </div>
                          <span className="text-sm font-extrabold text-slate-800">{customer.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-600">
                        {customer.phone}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${tier.className}`}>
                          {tier.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-bold text-slate-700">{customer.visits}</td>
                      <td className="px-5 py-3.5 text-sm font-black text-slate-800">
                        ₹{customer.totalSpent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-extrabold text-[#2E8B86]">
                        {customer.loyaltyPoints} pts
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs font-medium text-slate-500">
                        {new Date(customer.lastVisit).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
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
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">Add Customer</h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="customer-name" className="mb-1 block text-xs font-bold text-slate-600">
                  Full Name
                </label>
                <input
                  id="customer-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setError('')
                  }}
                  placeholder="e.g. Aarav Mehta"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="customer-phone" className="mb-1 block text-xs font-bold text-slate-600">
                  Phone Number (10 digits)
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
                    setError('')
                  }}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              {error && <p className="text-xs font-bold text-red-500">{error}</p>}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#2FA09B] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] hover:bg-[#258E89]"
              >
                Register Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
