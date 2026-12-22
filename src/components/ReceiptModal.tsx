import { CheckCircle2, Printer, X } from 'lucide-react'
import type { CafeOrder } from '../types/cafe'

interface Props {
  order: CafeOrder | null
  onClose: () => void
  showSuccessBanner?: boolean
}

export default function ReceiptModal({ order, onClose, showSuccessBanner = false }: Props) {
  if (!order) return null
  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div className="w-full max-w-sm" onClick={(event) => event.stopPropagation()}>
        {showSuccessBanner && (
          <div className="mb-3 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 shadow-lg print:hidden">
            <CheckCircle2 size={20} className="shrink-0 text-[#10B981]" />
            <div>
              <p className="text-sm font-extrabold leading-tight">Payment Successful</p>
              <p className="text-[11px] font-medium text-emerald-700">
                Sent to Kitchen / KDS &amp; stock updated automatically.
              </p>
            </div>
          </div>
        )}

        <div id="thermal-receipt" className="mx-auto rounded-2xl bg-white p-6 text-center text-sm text-slate-800 shadow-2xl">
          <h2 className="text-lg font-black tracking-tight text-slate-800">BEAN &amp; BREW CAFE</h2>
          <p className="mt-1 text-xs font-medium text-slate-400">Indiranagar, Bengaluru</p>
          <div className="my-4 space-y-1 border-y border-dashed border-slate-300 py-3 text-left text-xs text-slate-600">
            <p><span className="font-bold text-slate-800">Receipt:</span> {order.number}</p>
            <p><span className="font-bold text-slate-800">Date:</span> {new Date(order.createdAt).toLocaleString()}</p>
            <p>
              <span className="font-bold text-slate-800">Order:</span> {order.orderType}
              {order.tableId ? ` · ${order.tableId}` : ''}
            </p>
            {order.createdBy && (
              <p><span className="font-bold text-slate-800">Taken By:</span> {order.createdBy}</p>
            )}
            {order.customerName && (
              <p><span className="font-bold text-slate-800">Customer:</span> {order.customerName}</p>
            )}
          </div>
          <div className="space-y-3 text-left">
            {order.items.map((item) => (
              <div key={item.key}>
                <div className="flex justify-between gap-2 font-semibold text-slate-800">
                  <span>{item.quantity} × {item.menuItem.name}</span>
                  <span>₹{(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
                {item.modifiers.length > 0 && (
                  <p className="text-[11px] text-slate-400">{item.modifiers.join(', ')}</p>
                )}
                {item.note && (
                  <p className="text-[11px] italic text-[#2E8B86]">Note: {item.note}</p>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1 border-t border-dashed border-slate-300 pt-3 text-left text-xs text-slate-600">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{(order.subtotal + (order.discountAmount ?? 0)).toFixed(2)}</span></div>
            {order.discountAmount && order.discountAmount > 0 && (
              <div className="flex justify-between font-bold text-emerald-600">
                <span>Discount ({order.discountCode ?? 'PROMO'})</span>
                <span>−₹{order.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between"><span>CGST (2.5%)</span><span>₹{(order.gst / 2).toFixed(2)}</span></div>
            <div className="flex justify-between"><span>SGST (2.5%)</span><span>₹{(order.gst / 2).toFixed(2)}</span></div>
            <div className="mt-2 flex justify-between text-base font-black text-slate-800">
              <span>Total</span>
              <span>₹{order.total.toFixed(2)}</span>
            </div>
            <p className="pt-1 text-xs font-semibold text-slate-500">Paid via {order.paymentMode}</p>
          </div>
          <p className="mt-6 text-xs font-medium text-slate-400">Thank you! Visit again.</p>
        </div>

        <div className="mt-3 flex gap-2 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow hover:bg-slate-50"
          >
            <X size={16} />
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2FA09B] px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(47,160,155,.28)] hover:bg-[#258E89]"
          >
            <Printer size={16} />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  )
}
