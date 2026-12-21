import { Printer, X } from 'lucide-react'
import type { CafeOrder } from '../types/cafe'

interface Props {
  order: CafeOrder | null
  onClose: () => void
}

export default function ReceiptModal({ order, onClose }: Props) {
  if (!order) return null
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-stone-950/40 p-4">
      <div className="w-full max-w-sm">
        <div id="thermal-receipt" className="mx-auto bg-white p-6 text-center text-sm text-stone-800 shadow-2xl">
          <h2 className="text-lg font-black">BEAN & BREW CAFE</h2>
          <p className="mt-1 text-xs text-stone-500">Indiranagar, Bengaluru</p>
          <div className="my-4 border-y border-dashed border-stone-300 py-3 text-left text-xs">
            <p>Receipt: {order.number}</p>
            <p>{new Date(order.createdAt).toLocaleString()}</p>
            <p>{order.orderType}{order.tableId ? ` · ${order.tableId}` : ''}</p>
          </div>
          <div className="space-y-3 text-left">
            {order.items.map((item) => (
              <div key={item.key}>
                <div className="flex justify-between gap-2"><span>{item.quantity} × {item.menuItem.name}</span><span>₹{(item.unitPrice * item.quantity).toFixed(2)}</span></div>
                {item.modifiers.length > 0 && <p className="text-[11px] text-stone-500">{item.modifiers.join(', ')}</p>}
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-dashed border-stone-300 pt-3 text-left">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{order.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>CGST (2.5%)</span><span>₹{(order.gst / 2).toFixed(2)}</span></div>
            <div className="flex justify-between"><span>SGST (2.5%)</span><span>₹{(order.gst / 2).toFixed(2)}</span></div>
            <div className="mt-2 flex justify-between text-base font-black"><span>Total</span><span>₹{order.total.toFixed(2)}</span></div>
            <p className="mt-2 text-xs">Paid via {order.paymentMode}</p>
          </div>
          <p className="mt-6 text-xs text-stone-500">Thank you! Visit again.</p>
        </div>
        <div className="mt-3 flex gap-2 print:hidden">
          <button onClick={onClose} className="flex-1 rounded-lg border border-white/40 bg-white px-4 py-2.5 text-sm font-bold text-stone-700"><X size={16} className="mr-1 inline" />Close</button>
          <button onClick={() => window.print()} className="flex-1 rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-bold text-white"><Printer size={16} className="mr-1 inline" />Print Receipt</button>
        </div>
      </div>
    </div>
  )
}
