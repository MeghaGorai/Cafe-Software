import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowDownToLine,
  ChefHat,
  IndianRupee,
  Lightbulb,
  Plus,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react'
import type { CafeOrder, CafeRole } from '../types/cafe'

interface Props {
  role: CafeRole
  orders: CafeOrder[]
  onViewReceipt: (order: CafeOrder) => void
  onNewOrder: () => void
}

const CATEGORY_COLORS: Record<string, string> = {
  'Coffee & Espresso': '#2FA09B',
  'Cold Brews & Iced': '#14B8A6',
  'Bakery & Food': '#F59E0B',
  'Combos & Specials': '#3B82F6',
}

export default function DashboardView({ role, orders, onViewReceipt, onNewOrder }: Props) {
  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const aov = orders.length ? totalRevenue / orders.length : 0
    const completed = orders.filter((order) => order.kdsStatus === 'COMPLETED').length
    const preparing = orders.filter((order) => order.kdsStatus === 'PREPARING').length
    const pending = orders.filter((order) => order.kdsStatus === 'PENDING').length
    const ready = orders.filter((order) => order.kdsStatus === 'READY').length
    const activeKds = pending + preparing + ready

    const itemSales = new Map<string, { name: string; emoji: string; quantity: number; revenue: number }>()
    const categoryCounts = new Map<string, number>()
    const hourlyBuckets = new Map<number, { revenue: number; orders: number }>()
    const paymentTotals: Record<string, number> = { UPI: 0, Cash: 0, Card: 0 }

    orders.forEach((order) => {
      paymentTotals[order.paymentMode] = (paymentTotals[order.paymentMode] ?? 0) + order.total
      const hour = new Date(order.createdAt).getHours()
      const bucket = hourlyBuckets.get(hour) ?? { revenue: 0, orders: 0 }
      bucket.revenue += order.total
      bucket.orders += 1
      hourlyBuckets.set(hour, bucket)

      order.items.forEach((item) => {
        const current = itemSales.get(item.menuItem.name) ?? {
          name: item.menuItem.name,
          emoji: item.menuItem.emoji,
          quantity: 0,
          revenue: 0,
        }
        current.quantity += item.quantity
        current.revenue += item.unitPrice * item.quantity
        itemSales.set(item.menuItem.name, current)

        categoryCounts.set(
          item.menuItem.category,
          (categoryCounts.get(item.menuItem.category) ?? 0) + item.quantity
        )
      })
    })

    const topItems = [...itemSales.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5)
    const totalCategoryUnits = [...categoryCounts.values()].reduce((sum, count) => sum + count, 0)
    const categories = [...categoryCounts.entries()]
      .map(([name, value]) => ({
        name,
        value,
        color: CATEGORY_COLORS[name] ?? '#64748B',
      }))
      .sort((a, b) => b.value - a.value)

    const formatHour = (hour: number) => {
      const normalized = hour % 12 || 12
      const suffix = hour >= 12 ? 'PM' : 'AM'
      return `${normalized} ${suffix}`
    }

    const sortedHours = [...hourlyBuckets.entries()].sort((a, b) => a[0] - b[0])
    const trend = sortedHours.map(([hour, data]) => ({
      time: formatHour(hour),
      revenue: Math.round(data.revenue),
      orders: data.orders,
    }))

    const peak = trend.reduce(
      (best, entry) => (entry.revenue > best.revenue ? entry : best),
      trend[0] ?? { time: '—', revenue: 0, orders: 0 }
    )

    return {
      totalRevenue,
      aov,
      completed,
      preparing,
      pending,
      ready,
      activeKds,
      topItems,
      categories,
      totalCategoryUnits,
      trend,
      peak,
      paymentTotals,
    }
  }, [orders])

  if (role !== 'MANAGER') {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-sm rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <h2 className="text-lg font-extrabold text-slate-800">Manager Access Required</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Financial KPIs, revenue analytics, and business reports are restricted to Manager accounts.
          </p>
        </div>
      </main>
    )
  }

  const downloadCsv = () => {
    const header = 'Order #,Date,Type,Table,Taken By,Payment,Status,Subtotal,GST,Total'
    const rows = orders.map((order) =>
      [
        order.number,
        new Date(order.createdAt).toISOString(),
        order.orderType,
        order.tableId ?? '',
        order.createdBy ?? '',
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
    link.download = `bean-and-brew-orders-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const kpis = [
    {
      title: 'Total Revenue',
      value: `₹${analytics.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      meta: `${orders.length} total orders`,
      icon: IndianRupee,
      iconClass: 'bg-[#EAF6F5] text-[#2FA09B]',
    },
    {
      title: 'Total Orders',
      value: orders.length.toString(),
      meta: `${analytics.completed} completed`,
      icon: ShoppingBag,
      iconClass: 'bg-emerald-100 text-emerald-600',
    },
    {
      title: 'Active KDS Tickets',
      value: analytics.activeKds.toString(),
      meta: `${analytics.pending} pending · ${analytics.preparing} prep`,
      icon: ChefHat,
      iconClass: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Average Order Value',
      value: `₹${analytics.aov.toFixed(0)}`,
      meta: `UPI ₹${Math.round(analytics.paymentTotals.UPI ?? 0).toLocaleString('en-IN')}`,
      icon: TrendingUp,
      iconClass: 'bg-amber-100 text-amber-600',
    },
  ]

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Business Overview</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Live metrics calculated directly from cafe orders
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNewOrder}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-extrabold text-slate-700 shadow-sm transition hover:border-[#2FA09B] hover:text-[#2E8B86]"
          >
            <Plus size={15} />
            New Order
          </button>
          <button
            type="button"
            onClick={downloadCsv}
            className="flex h-10 items-center gap-2 rounded-xl bg-[#2FA09B] px-4 text-xs font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.22)] transition hover:bg-[#258E89]"
          >
            <ArrowDownToLine size={15} />
            Download CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {kpis.map(({ title, value, meta, icon: Icon, iconClass }) => (
          <section
            key={title}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]"
          >
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${iconClass}`}>
              <Icon size={19} />
            </div>
            <p className="mt-4 text-xs font-bold text-slate-400">{title}</p>
            <p className="mt-1 text-[26px] font-black leading-none text-slate-800">{value}</p>
            <p className="mt-2.5 text-[11px] font-semibold text-emerald-600">{meta}</p>
          </section>
        ))}
      </div>

      <div className="mt-4 grid gap-4 2xl:grid-cols-[1.65fr_1fr]">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div>
            <h2 className="text-base font-extrabold text-slate-800">Hourly Sales Trend</h2>
            <p className="mt-0.5 text-xs text-slate-400">Live revenue (₹) grouped by order hour</p>
          </div>
          <div className="mt-3 h-64">
            {analytics.trend.length === 0 ? (
              <div className="grid h-full place-items-center text-sm text-slate-400">No orders yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.trend} margin={{ top: 14, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2FA09B" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2FA09B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <Tooltip
                    formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                    contentStyle={{
                      border: '1px solid #F1F5F9',
                      borderRadius: '12px',
                      boxShadow: '0 8px 25px rgba(15,23,42,.08)',
                    }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#2FA09B" strokeWidth={3} fill="url(#revenueFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-2 border-t border-slate-100 pt-4 sm:grid-cols-4">
            {[
              ['Today’s Revenue', `₹${Math.round(analytics.totalRevenue).toLocaleString('en-IN')}`],
              ['Peak Hour', analytics.peak.time],
              ['Peak Revenue', `₹${analytics.peak.revenue.toLocaleString('en-IN')}`],
              ['Peak Orders', analytics.peak.orders],
            ].map(([label, value]) => (
              <div key={String(label)} className="border-r border-slate-100 px-3 last:border-0">
                <p className="text-[10px] font-bold text-slate-400">{label}</p>
                <p className="mt-1 text-sm font-black text-slate-800">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <h2 className="text-base font-extrabold text-slate-800">Items by Category</h2>
          <p className="mt-0.5 text-xs text-slate-400">Units sold from active &amp; completed orders</p>
          <div className="mt-4 flex items-center gap-3">
            <div className="relative h-44 w-[52%]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.categories}
                    dataKey="value"
                    innerRadius={54}
                    outerRadius={74}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {analytics.categories.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="text-xl font-black text-slate-800">{analytics.totalCategoryUnits}</p>
                  <p className="text-[9px] font-bold text-slate-400">UNITS SOLD</p>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-2.5">
              {analytics.categories.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
                      <i className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                      {item.name}
                    </p>
                    <p className="text-[10px] font-black text-slate-800">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-[#EAF6F5] px-3 py-2.5 text-xs">
            <p className="text-[10px] font-bold text-[#2E8B86]">Payment Breakdown</p>
            <div className="mt-1 flex justify-between font-extrabold text-slate-700">
              <span>UPI ₹{Math.round(analytics.paymentTotals.UPI ?? 0)}</span>
              <span>Cash ₹{Math.round(analytics.paymentTotals.Cash ?? 0)}</span>
              <span>Card ₹{Math.round(analytics.paymentTotals.Card ?? 0)}</span>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <h2 className="text-base font-extrabold text-slate-800">Top Selling Items</h2>
          <div className="mt-4 space-y-3">
            {analytics.topItems.length === 0 ? (
              <p className="text-xs text-slate-400">No items sold yet.</p>
            ) : (
              analytics.topItems.map((item, index) => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="w-4 text-[11px] font-black text-slate-400">{index + 1}</span>
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EAF6F5] text-xl">
                    {item.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-slate-700">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400">{item.quantity} sold</p>
                  </div>
                  <p className="text-xs font-black text-slate-800">
                    ₹{item.revenue.toLocaleString('en-IN')}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <h2 className="text-base font-extrabold text-slate-800">Order Status</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              ['Completed', analytics.completed, 'bg-emerald-100 text-emerald-700'],
              ['Ready', analytics.ready, 'bg-blue-100 text-blue-700'],
              ['Preparing', analytics.preparing, 'bg-amber-100 text-amber-700'],
              ['Pending', analytics.pending, 'bg-[#EAF6F5] text-[#2E8B86]'],
            ].map(([label, count, color]) => (
              <div key={String(label)} className="rounded-xl bg-slate-50 px-3.5 py-3">
                <p className="text-[11px] font-bold text-slate-500">{label}</p>
                <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-black ${color}`}>
                  {count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,.035)]">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#EAF6F5] text-[#2E8B86]">
              <Lightbulb size={18} />
            </div>
            <h2 className="text-base font-extrabold text-slate-800">Live Insights</h2>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ['Top Item', analytics.topItems[0]?.name ?? '—'],
              ['Best Seller', `${analytics.topItems[0]?.quantity ?? 0} sold`],
              ['Peak Hour', analytics.peak.time],
              ['Top Category', analytics.categories[0]?.name ?? '—'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-slate-100 p-3">
                <p className="text-[9px] font-bold uppercase text-slate-400">{label}</p>
                <p className="mt-1 truncate text-xs font-black text-slate-800">{value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,.035)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-800">Recent Orders</h2>
            <p className="mt-0.5 text-xs text-slate-400">Track who took each order across shifts</p>
          </div>
          <span className="rounded-full bg-[#EAF6F5] px-2.5 py-1 text-[10px] font-extrabold text-[#2FA09B]">
            {orders.length} orders
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Taken By</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 10).map((order) => (
                <tr key={order.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-3 text-sm font-extrabold text-slate-800">{order.number}</td>
                  <td className="px-5 py-3 text-sm text-slate-600">
                    {order.orderType}
                    {order.tableId ? ` · ${order.tableId}` : ''}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center rounded-full bg-[#EAF6F5] px-2.5 py-1 text-xs font-bold text-[#2E8B86]">
                      {order.createdBy ?? 'Unknown'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-sm font-semibold text-slate-600">{order.paymentMode}</td>
                  <td className="px-5 py-3">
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
                  <td className="px-5 py-3 text-sm font-black text-slate-800">₹{order.total.toFixed(0)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onViewReceipt(order)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#2FA09B] hover:bg-[#EAF6F5] hover:text-[#2E8B86]"
                    >
                      View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
