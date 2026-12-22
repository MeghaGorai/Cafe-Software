import { useMemo } from 'react'
import { ArrowDownToLine, CheckCircle2, Clock3, FileText, IndianRupee, Printer, ReceiptText, TrendingUp, Users } from 'lucide-react'
import type { CurrentUser } from '../data/users'
import type { AuditLogEntry, CafeOrder } from '../types/cafe'

interface Props {
  currentUser: CurrentUser
  orders: CafeOrder[]
  auditLogs: AuditLogEntry[]
  onVoidOrder: (orderId: string, reason: string) => void
  onViewReceipt: (order: CafeOrder) => void
}

export default function ReportsView({ currentUser, orders, auditLogs, onVoidOrder, onViewReceipt }: Props) {
  const isManager = currentUser.role === 'MANAGER'

  const scopedOrders = useMemo(
    () => (isManager ? orders : orders.filter((order) => order.createdBy === currentUser.name)),
    [isManager, orders, currentUser.name]
  )

  const metrics = useMemo(() => {
    const completedCount = scopedOrders.filter((order) => order.kdsStatus === 'COMPLETED').length
    const pendingCount = scopedOrders.length - completedCount
    const totalRevenue = scopedOrders.reduce((sum, order) => sum + order.total, 0)
    const totalGst = scopedOrders.reduce((sum, order) => sum + order.gst, 0)

    const paymentCounts: Record<string, number> = { UPI: 0, Cash: 0, Card: 0 }
    const paymentAmounts: Record<string, number> = { UPI: 0, Cash: 0, Card: 0 }
    scopedOrders.forEach((order) => {
      paymentCounts[order.paymentMode] = (paymentCounts[order.paymentMode] ?? 0) + 1
      paymentAmounts[order.paymentMode] = (paymentAmounts[order.paymentMode] ?? 0) + order.total
    })

    const staffMap = new Map<string, { name: string; orders: number; sales: number }>()
    if (isManager) {
      orders.forEach((order) => {
        const key = order.createdBy ?? 'Unknown'
        const current = staffMap.get(key) ?? { name: key, orders: 0, sales: 0 }
        current.orders += 1
        current.sales += order.total
        staffMap.set(key, current)
      })
    }

    const staffBreakdown = [...staffMap.values()].sort((a, b) => b.sales - a.sales)

    return { completedCount, pendingCount, totalRevenue, totalGst, paymentCounts, paymentAmounts, staffBreakdown }
  }, [scopedOrders, isManager, orders])

  const exportCsv = () => {
    const header = 'Order #,Date,Type,Table,Taken By,Customer,Payment,Status,Subtotal,GST,Total'
    const rows = scopedOrders.map((order) =>
      [
        order.number,
        new Date(order.createdAt).toISOString(),
        order.orderType,
        order.tableId ?? '',
        order.createdBy ?? '',
        order.customerName ?? '',
        order.paymentMode,
        order.kdsStatus,
        order.subtotal.toFixed(2),
        order.gst.toFixed(2),
        order.total.toFixed(2),
      ].join(',')
    )
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bean-and-brew-report-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">
            {isManager ? 'Cafe Reports & Audit Log' : 'End-of-Shift Cash Summary'}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {isManager
              ? 'Full order history, revenue summary, GST, and staff performance'
              : `Personal order activity handled by ${currentUser.name}`}
          </p>
        </div>

        {isManager && (
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <Printer size={15} />
              Print Summary
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2FA09B] px-4 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] hover:bg-[#258E89]"
            >
              <ArrowDownToLine size={15} />
              Export CSV
            </button>
          </div>
        )}
      </div>

      {isManager ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]"><IndianRupee size={19} /></div>
            <p className="mt-4 text-xs font-bold text-slate-400">Gross Revenue</p>
            <p className="mt-1 text-2xl font-black text-slate-800">₹{metrics.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
          </section>
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-600"><TrendingUp size={19} /></div>
            <p className="mt-4 text-xs font-bold text-slate-400">GST Collected (5%)</p>
            <p className="mt-1 text-2xl font-black text-slate-800">₹{metrics.totalGst.toFixed(0)}</p>
          </section>
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600"><ReceiptText size={19} /></div>
            <p className="mt-4 text-xs font-bold text-slate-400">Completed Orders</p>
            <p className="mt-1 text-2xl font-black text-slate-800">{metrics.completedCount}</p>
          </section>
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-600"><FileText size={19} /></div>
            <p className="mt-4 text-xs font-bold text-slate-400">Payment Modes</p>
            <div className="mt-1.5 space-y-1 text-xs font-bold text-slate-700">
              {(['UPI', 'Cash', 'Card'] as const).map((mode) => (
                <div key={mode} className="flex justify-between">
                  <span className="text-slate-400">{mode}</span>
                  <span>₹{(metrics.paymentAmounts[mode] ?? 0).toFixed(0)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]"><ReceiptText size={19} /></div>
            <p className="mt-4 text-xs font-bold text-slate-400">Orders Taken Today</p>
            <p className="mt-1 text-2xl font-black text-slate-800">{scopedOrders.length}</p>
          </section>
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-600"><CheckCircle2 size={19} /></div>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-600"><Clock3 size={19} /></div>
            </div>
            <p className="mt-4 text-xs font-bold text-slate-400">Completed vs. Pending</p>
            <p className="mt-1 text-2xl font-black text-slate-800">
              {metrics.completedCount} <span className="text-sm font-bold text-slate-400">/ {metrics.pendingCount} active</span>
            </p>
          </section>
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600"><FileText size={19} /></div>
            <p className="mt-4 text-xs font-bold text-slate-400">Payment Mode Split</p>
            <div className="mt-1.5 space-y-1 text-xs font-bold text-slate-700">
              {(['UPI', 'Cash', 'Card'] as const).map((mode) => (
                <div key={mode} className="flex justify-between">
                  <span className="text-slate-400">{mode}</span>
                  <span>{metrics.paymentCounts[mode] ?? 0} orders</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {isManager && metrics.staffBreakdown.length > 0 && (
        <section className="mt-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="mb-4 flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#EAF6F5] text-[#2FA09B]">
              <Users size={18} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800">Staff Performance Breakdown</h2>
              <p className="text-xs text-slate-400">Orders &amp; sales attributed via Taken By</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.staffBreakdown.map((member) => (
              <div key={member.name} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="truncate text-sm font-extrabold text-slate-800">{member.name}</p>
                <p className="mt-1 text-lg font-black text-[#2E8B86]">
                  ₹{member.sales.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </p>
                <p className="text-[11px] font-semibold text-slate-500">{member.orders} orders</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-extrabold text-slate-800">
            {isManager ? 'All Transactions' : 'Orders You Handled'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Type</th>
                {isManager && <th className="px-5 py-3">Taken By</th>}
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {scopedOrders.length === 0 ? (
                <tr>
                  <td colSpan={isManager ? 7 : 6} className="px-5 py-10 text-center text-sm font-medium text-slate-400">
                    No orders recorded yet for this view.
                  </td>
                </tr>
              ) : (
                scopedOrders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 text-sm font-extrabold text-slate-800">{order.number}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">
                      {order.orderType}
                      {order.tableId ? ` · ${order.tableId}` : ''}
                    </td>
                    {isManager && (
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-[#EAF6F5] px-2.5 py-1 text-xs font-bold text-[#2E8B86]">
                          {order.createdBy ?? 'Unknown'}
                        </span>
                      </td>
                    )}
                    <td className="px-5 py-3.5 text-sm font-semibold text-slate-600">{order.paymentMode}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-black ${
                          order.kdsStatus === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : order.kdsStatus === 'READY'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-[#EAF6F5] text-[#2E8B86]'
                        }`}
                      >
                        {order.kdsStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-black text-slate-800">₹{order.total.toFixed(2)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onViewReceipt(order)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#2FA09B] hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                        >
                          View Receipt
                        </button>
                        {isManager && order.kdsStatus !== 'CANCELLED' && (
                          <button
                            onClick={() => onVoidOrder(order.id, 'Post-KOT void by manager')}
                            className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                          >
                            Void
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isManager && (
        <section className="mt-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-extrabold text-slate-800">Audit &amp; Void Log</h2>
            <p className="text-xs text-slate-400">Manager voids, refunds, and override actions</p>
          </div>
          {auditLogs.length === 0 ? (
            <p className="px-5 py-8 text-center text-xs font-medium text-slate-400">
              No voids or overrides recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {auditLogs.map((entry) => (
                <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
                  <div>
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-black text-red-700">
                      {entry.action.replace('_', ' ')}
                    </span>
                    <span className="ml-2 font-extrabold text-slate-800">{entry.orderNumber ?? '—'}</span>
                    <span className="ml-2 text-slate-500">{entry.reason}</span>
                  </div>
                  <span className="font-semibold text-slate-400">
                    {entry.performedBy} · {new Date(entry.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  )
}
