import { useState, type FormEvent } from 'react'
import { Check, Copy, Pencil, Percent, Plus, Tag, Trash2, X } from 'lucide-react'
import type { CafeRole, Discount } from '../types/cafe'

interface DiscountInput {
  code: string
  title: string
  type: 'PERCENT' | 'FLAT'
  value: number
  minOrderAmount: number
  isActive: boolean
  validity?: string
}

interface Props {
  role: CafeRole
  discounts: Discount[]
  onAddDiscount: (input: DiscountInput) => void
  onUpdateDiscount: (discountId: string, input: DiscountInput) => void
  onToggleDiscount: (discountId: string) => void
  onDeleteDiscount: (discountId: string) => void
}

export default function DiscountsView({
  role,
  discounts,
  onAddDiscount,
  onUpdateDiscount,
  onToggleDiscount,
  onDeleteDiscount,
}: Props) {
  const isManager = role === 'MANAGER'
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingDiscount, setEditingDiscount] = useState<Discount | null>(null)
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [type, setType] = useState<'PERCENT' | 'FLAT'>('PERCENT')
  const [value, setValue] = useState('10')
  const [minOrderAmount, setMinOrderAmount] = useState('0')
  const [validity, setValidity] = useState('Valid all day')
  const [isActive, setIsActive] = useState(true)
  const [error, setError] = useState('')

  const visibleDiscounts = isManager ? discounts : discounts.filter((item) => item.isActive)

  const copyCode = async (discount: Discount) => {
    try {
      await navigator.clipboard.writeText(discount.code)
    } catch {
      // Ignore clipboard permission errors in restricted contexts.
    }
    setCopiedId(discount.id)
    setTimeout(() => setCopiedId((prev) => (prev === discount.id ? null : prev)), 1500)
  }

  const openAddModal = () => {
    setEditingDiscount(null)
    setCode('')
    setTitle('')
    setType('PERCENT')
    setValue('10')
    setMinOrderAmount('0')
    setValidity('Valid all day')
    setIsActive(true)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (discount: Discount) => {
    setEditingDiscount(discount)
    setCode(discount.code)
    setTitle(discount.title)
    setType(discount.type)
    setValue(String(discount.value))
    setMinOrderAmount(String(discount.minOrderAmount))
    setValidity(discount.validity ?? '')
    setIsActive(discount.isActive)
    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingDiscount(null)
    setError('')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, '')
    const numericValue = Number(value)
    const numericMin = Number(minOrderAmount)

    if (!cleanCode) {
      setError('Please enter a coupon code.')
      return
    }
    if (!title.trim()) {
      setError('Please enter a promo title.')
      return
    }
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setError('Discount value must be greater than 0.')
      return
    }
    if (type === 'PERCENT' && numericValue > 90) {
      setError('Percentage discount must be 90% or less.')
      return
    }

    const payload: DiscountInput = {
      code: cleanCode,
      title: title.trim(),
      type,
      value: numericValue,
      minOrderAmount: Number.isFinite(numericMin) && numericMin >= 0 ? numericMin : 0,
      isActive,
      validity: validity.trim() || undefined,
    }

    if (editingDiscount) {
      onUpdateDiscount(editingDiscount.id, payload)
    } else {
      onAddDiscount(payload)
    }
    closeModal()
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Discounts &amp; Coupons</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {isManager
              ? 'Create, edit, toggle, or delete promos—changes sync live to every Staff portal'
              : 'Live active promo codes synced from the Manager portal'}
          </p>
        </div>
        {isManager && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2FA09B] px-4 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] transition hover:bg-[#258E89]"
          >
            <Plus size={16} />
            Add Promo Code
          </button>
        )}
      </div>

      {visibleDiscounts.length === 0 ? (
        <div className="grid h-56 place-items-center rounded-2xl border border-dashed border-slate-200 bg-white text-sm font-medium text-slate-400">
          No active discount codes right now.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleDiscounts.map((discount) => (
            <section
              key={discount.id}
              className={`rounded-2xl border bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)] transition ${
                discount.isActive ? 'border-slate-100' : 'border-slate-200 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[#EAF6F5] text-[#2FA09B]">
                  <Percent size={20} />
                </div>
                {isManager ? (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      onToggleDiscount(discount.id)
                    }}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase transition ${
                      discount.isActive
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {discount.isActive ? 'Active' : 'Inactive'}
                  </button>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase text-[#10B981]">
                    Active
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-base font-extrabold text-slate-800">{discount.title}</h2>
              <p className="mt-1 text-2xl font-black text-[#2E8B86]">
                {discount.type === 'PERCENT' ? `${discount.value}% OFF` : `₹${discount.value} OFF`}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-500">
                {discount.minOrderAmount > 0 ? `Min order ₹${discount.minOrderAmount}` : 'No minimum order'}
                {discount.validity ? ` · ${discount.validity}` : ''}
              </p>
              <p className="mt-1 text-[10px] font-semibold text-slate-400">
                Added by {discount.createdBy}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => copyCode(discount)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF6F5] px-2.5 py-1.5 font-mono text-xs font-extrabold text-[#2E8B86] transition hover:bg-teal-100"
                >
                  <Tag size={12} />
                  {discount.code}
                  {copiedId === discount.id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                </button>

                {isManager && (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${discount.code}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        openEditModal(discount)
                      }}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${discount.code}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        onDeleteDiscount(discount.id)
                      }}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {isManager && showModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">
                {editingDiscount ? 'Edit Promo Code' : 'Add Promo Code'}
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

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="promo-code" className="mb-1 block text-xs font-bold text-slate-600">
                  Code
                </label>
                <input
                  id="promo-code"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.toUpperCase())
                    setError('')
                  }}
                  placeholder="e.g. FESTIVE20"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold uppercase outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="promo-title" className="mb-1 block text-xs font-bold text-slate-600">
                  Title
                </label>
                <input
                  id="promo-title"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    setError('')
                  }}
                  placeholder="e.g. Festive Coffee Offer"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2FA09B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="promo-type" className="mb-1 block text-xs font-bold text-slate-600">
                    Type
                  </label>
                  <select
                    id="promo-type"
                    value={type}
                    onChange={(event) => setType(event.target.value as 'PERCENT' | 'FLAT')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#2FA09B] focus:bg-white"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="promo-value" className="mb-1 block text-xs font-bold text-slate-600">
                    Value
                  </label>
                  <input
                    id="promo-value"
                    type="number"
                    min={1}
                    value={value}
                    onChange={(event) => {
                      setValue(event.target.value)
                      setError('')
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#2FA09B] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="promo-min" className="mb-1 block text-xs font-bold text-slate-600">
                    Min Order (₹)
                  </label>
                  <input
                    id="promo-min"
                    type="number"
                    min={0}
                    value={minOrderAmount}
                    onChange={(event) => setMinOrderAmount(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#2FA09B] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="promo-validity" className="mb-1 block text-xs font-bold text-slate-600">
                    Validity Label
                  </label>
                  <input
                    id="promo-validity"
                    value={validity}
                    onChange={(event) => setValidity(event.target.value)}
                    placeholder="Valid all day"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#2FA09B] focus:bg-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs font-bold text-slate-600">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="h-4 w-4 rounded accent-[#2FA09B]"
                />
                Active immediately in Staff portals &amp; POS checkout
              </label>

              {error && <p className="text-xs font-bold text-red-500">{error}</p>}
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
                className="rounded-xl bg-[#2FA09B] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] hover:bg-[#258E89]"
              >
                {editingDiscount ? 'Save Changes' : 'Create Promo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
