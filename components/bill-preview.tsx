'use client';

import { Order } from '@/types';
import { Button } from '@/components/ui/button';
import { X, Printer } from 'lucide-react';

interface BillPreviewProps {
  order: Order;
  total: number;
  cashGiven?: number;
  onPrint: () => void;
  onClose: () => void;
  isOpen: boolean;
}

export function BillPreview({ order, total, cashGiven, onPrint, onClose, isOpen }: BillPreviewProps) {
  if (!isOpen) return null;

  const subtotal = order.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  const discountAmount = order.discountType === '%'
    ? (subtotal * order.discount) / 100
    : order.discount;

  const handlePrint = () => {
    window.print();
    onPrint();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2rem] shadow-2xl max-w-sm w-full overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-dashed border-border flex items-center justify-between bg-muted/5">
          <h2 className="text-sm font-black text-muted-foreground uppercase tracking-widest">Bill Preview</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-white" id="printable-bill">
          <div className="text-center space-y-2 mb-8">
            <div className="w-16 h-16 bg-primary rounded-3xl flex items-center justify-center text-white mx-auto mb-4 shadow-xl shadow-primary/20">
              🥘
            </div>
            <h1 className="text-2xl font-black text-foreground tracking-tighter uppercase">Dakshin</h1>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Premium South Indian Cuisine</p>
            <div className="h-px w-24 bg-border/50 mx-auto mt-4" />
          </div>

          <div className="space-y-4 text-xs font-bold text-muted-foreground mb-8">
            <div className="flex justify-between">
              <span className="uppercase tracking-widest">Bill No</span>
              <span className="text-foreground uppercase">#{order.id.split('-')[1]?.slice(-6) || 'TEMP'}</span>
            </div>
            <div className="flex justify-between">
              <span className="uppercase tracking-widest">Date</span>
              <span className="text-foreground uppercase">{new Date().toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="uppercase tracking-widest">Table</span>
              <span className="text-foreground uppercase">{order.orderType === 'dine-in' ? `${order.floor} - ${order.table}` : 'Take Away'}</span>
            </div>
            <div className="flex justify-between">
              <span className="uppercase tracking-widest">Method</span>
              <span className="text-foreground uppercase">CASH</span>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="grid grid-cols-12 text-[10px] font-black text-muted-foreground uppercase tracking-widest pb-2 border-b border-border/50">
              <div className="col-span-6">Item</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-4 text-right">Total</div>
            </div>
            {order.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 text-xs">
                <div className="col-span-6">
                  <p className="font-black text-foreground uppercase tracking-tight">{item.menuItem.name}</p>
                  {item.selectedSize && <p className="text-[10px] text-muted-foreground uppercase">{item.selectedSize}</p>}
                </div>
                <div className="col-span-2 text-center font-bold text-muted-foreground tabular-nums">{item.quantity}</div>
                <div className="col-span-4 text-right font-black text-foreground tabular-nums">₨ {(item.menuItem.price * item.quantity).toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-4 border-t-2 border-dashed border-border/50">
            <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase">
              <span>Subtotal</span>
              <span className="text-foreground tabular-nums">₨ {subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-xs font-bold text-destructive uppercase">
                <span>Discount</span>
                <span className="tabular-nums">- ₨ {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between items-end pt-2">
              <span className="text-sm font-black text-foreground uppercase tracking-[0.2em]">Grand Total</span>
              <span className="text-2xl font-black text-primary tabular-nums tracking-tighter leading-none">
                ₨ {total.toLocaleString()}
              </span>
            </div>

            {cashGiven && cashGiven > 0 && (
              <>
                <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase pt-4 border-t border-dashed border-border/50">
                  <span>Cash Given</span>
                  <span className="text-foreground tabular-nums">₨ {cashGiven.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs font-black text-foreground uppercase">
                  <span>Balance</span>
                  <span className="tabular-nums">₨ {(cashGiven - total).toLocaleString()}</span>
                </div>
              </>
            )}
          </div>

          <div className="mt-12 text-center space-y-2">
            <div className="flex justify-center gap-1 mb-4">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="w-1 h-1 bg-border rounded-full" />
              ))}
            </div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Thank you for visiting!</p>
            <p className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-tighter italic">Visit again for more delicious meals</p>
          </div>
        </div>

        <div className="p-8 bg-muted/5 flex gap-4 shrink-0">
          <Button
            variant="outline"
            className="flex-1 h-14 rounded-2xl font-black text-xs uppercase tracking-widest border-border/50"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="flex-1 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-widest gap-2 shadow-xl shadow-primary/20"
            onClick={handlePrint}
          >
            <Printer className="h-4 w-4" /> Print Bill
          </Button>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-bill, #printable-bill * {
            visibility: visible;
          }
          #printable-bill {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm; /* Standard receipt width */
            padding: 5mm;
          }
        }
      `}</style>
    </div>
  );
}
