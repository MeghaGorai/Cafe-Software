import { useCallback, useEffect, useState } from 'react'
import { Coffee, Delete, Eye, EyeOff, ShieldCheck, Users, X } from 'lucide-react'
import type { User } from '../data/users'

interface Props {
  users: User[]
  onLogin: (user: User) => void
}

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'BACK'] as const

export default function LoginScreen({ users, onLogin }: Props) {
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [requirePin, setRequirePin] = useState(true)

  const managers = users.filter((user) => user.role === 'MANAGER')
  const cashiers = users.filter((user) => user.role === 'CASHIER')
  const waiters = users.filter((user) => user.role === 'WAITER')

  const closeModal = useCallback(() => {
    setSelectedUser(null)
    setPin('')
    setError('')
    setShowHint(false)
  }, [])

  const submitPin = useCallback(
    (candidate: string) => {
      if (!selectedUser) return
      if (candidate === selectedUser.pin) {
        onLogin(selectedUser)
        closeModal()
      } else {
        setError('Incorrect 4-digit PIN. Please try again.')
        setPin('')
      }
    },
    [selectedUser, onLogin, closeModal]
  )

  const handleDigit = useCallback(
    (digit: string) => {
      if (!selectedUser) return
      setError('')
      setPin((prev) => {
        if (prev.length >= 4) return prev
        const next = prev + digit
        if (next.length === 4) {
          queueMicrotask(() => submitPin(next))
        }
        return next
      })
    },
    [selectedUser, submitPin]
  )

  const handleKeyPress = useCallback(
    (key: (typeof KEYPAD)[number]) => {
      if (key === 'C') {
        setPin('')
        setError('')
      } else if (key === 'BACK') {
        setPin((prev) => prev.slice(0, -1))
        setError('')
      } else {
        handleDigit(key)
      }
    },
    [handleDigit]
  )

  useEffect(() => {
    if (!selectedUser) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal()
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        setPin((prev) => prev.slice(0, -1))
        setError('')
      } else if (event.key === 'Enter' && pin.length === 4) {
        submitPin(pin)
      } else if (/^\d$/.test(event.key)) {
        handleDigit(event.key)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedUser, pin, handleDigit, submitPin, closeModal])

  const openProfile = (user: User) => {
    const needsPin = requirePin && (user.role === 'MANAGER' || user.role === 'CASHIER')
    if (!needsPin) {
      onLogin(user)
      return
    }
    setSelectedUser(user)
    setPin('')
    setError('')
    setShowHint(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7FAFA] p-4 sm:p-6">
      <div className="w-full max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#2FA09B] text-white shadow-[0_12px_28px_rgba(47,160,155,.28)]">
            <Coffee size={28} />
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-800">Bean &amp; Brew</h1>
          <p className="mt-1.5 text-sm font-medium text-slate-500">
            Choose your profile to launch the Cafe Management System
          </p>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm">
            <input
              type="checkbox"
              checked={requirePin}
              onChange={(event) => setRequirePin(event.target.checked)}
              className="h-3.5 w-3.5 accent-[#2FA09B]"
            />
            Require 4-digit PIN for Cashier &amp; Manager
          </label>
        </div>

        <div className="space-y-7">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#EAF6F5] text-[#2FA09B]">
                <ShieldCheck size={16} />
              </div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Manager</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {managers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => openProfile(user)}
                  className="group flex items-center gap-4 rounded-2xl border border-teal-100 bg-white p-5 text-left shadow-[0_8px_30px_rgba(15,23,42,.04)] transition hover:-translate-y-0.5 hover:border-[#2FA09B] hover:shadow-[0_14px_34px_rgba(47,160,155,.12)]"
                >
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#2FA09B] text-lg font-black text-white shadow-[0_8px_18px_rgba(47,160,155,.24)]">
                    {user.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-[#EAF6F5] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#2FA09B]">
                      Manager
                    </span>
                    <p className="mt-1 truncate text-base font-extrabold text-slate-800">{user.name}</p>
                    <p className="truncate text-xs font-medium text-slate-500">{user.designation}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-amber-100 text-amber-700">
                <Users size={16} />
              </div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Cashier</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cashiers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => openProfile(user)}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-[0_8px_30px_rgba(15,23,42,.04)] transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-[0_14px_30px_rgba(15,23,42,.07)]"
                >
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-50 text-lg font-black text-amber-700 ring-2 ring-amber-100 transition group-hover:bg-amber-600 group-hover:text-white">
                    {user.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                      Cashier
                    </span>
                    <p className="mt-1 truncate text-base font-extrabold text-slate-800">{user.name}</p>
                    <p className="truncate text-xs font-medium text-slate-500">{user.designation}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-slate-600">
                <Users size={16} />
              </div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Waiter</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {waiters.map((user) => (
                <button
                  key={user.id}
                  onClick={() => openProfile(user)}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-[0_8px_30px_rgba(15,23,42,.04)] transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-[0_14px_30px_rgba(15,23,42,.07)]"
                >
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#EAF6F5] text-lg font-black text-[#2FA09B] ring-2 ring-teal-100 transition group-hover:bg-[#2FA09B] group-hover:text-white">
                    {user.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-600">
                      Waiter
                    </span>
                    <p className="mt-1 truncate text-base font-extrabold text-slate-800">{user.name}</p>
                    <p className="truncate text-xs font-medium text-slate-500">{user.designation}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        <p className="mt-8 text-center text-xs font-medium text-slate-400">
          Orders placed by Staff are automatically tagged with their name for Manager reporting.
        </p>
      </div>

      {selectedUser && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-xs rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`grid h-12 w-12 place-items-center rounded-full text-base font-black ${
                    selectedUser.role === 'MANAGER'
                      ? 'bg-[#2FA09B] text-white'
                      : 'bg-[#EAF6F5] text-[#2FA09B] ring-2 ring-teal-100'
                  }`}
                >
                  {selectedUser.avatarInitials}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">{selectedUser.name}</h3>
                  <p className="text-xs font-medium text-slate-500">{selectedUser.designation}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close PIN pad"
                onClick={closeModal}
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 flex flex-col items-center">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Enter 4-Digit PIN</p>
              <div className="mt-3 flex items-center gap-3">
                {[0, 1, 2, 3].map((index) => {
                  const filled = index < pin.length
                  return (
                    <span
                      key={index}
                      className={`h-4 w-4 rounded-full border-2 transition ${
                        filled
                          ? 'scale-110 border-[#2FA09B] bg-[#2FA09B]'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    />
                  )
                })}
              </div>

              {error ? (
                <p className="mt-3 min-h-4 text-center text-xs font-bold text-red-500">{error}</p>
              ) : (
                <div className="mt-3 flex min-h-4 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EAF6F5] px-2.5 py-0.5 text-[11px] font-bold text-[#2FA09B] transition hover:bg-[#EAF6F5]"
                  >
                    {showHint ? <EyeOff size={12} /> : <Eye size={12} />}
                    {showHint ? `PIN: ${selectedUser.pin}` : 'Demo PIN hint'}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {KEYPAD.map((key) => {
                if (key === 'C') {
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleKeyPress(key)}
                      className="h-12 rounded-2xl border border-slate-100 bg-slate-50 text-xs font-extrabold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 active:scale-95"
                    >
                      Clear
                    </button>
                  )
                }
                if (key === 'BACK') {
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label="Backspace"
                      onClick={() => handleKeyPress(key)}
                      className="grid h-12 place-items-center rounded-2xl border border-slate-100 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-800 active:scale-95"
                    >
                      <Delete size={18} />
                    </button>
                  )
                }
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeyPress(key)}
                    className="h-12 rounded-2xl border border-slate-100 bg-white text-lg font-extrabold text-slate-800 shadow-sm transition hover:border-teal-200 hover:bg-[#EAF6F5] hover:text-[#2FA09B] active:scale-95"
                  >
                    {key}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
