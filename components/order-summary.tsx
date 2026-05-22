'use client';

import { Order, OrderItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface OrderSummaryProps {
  order: Order;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onUpdateDiscount: (discount: number, type: '%' | 'amount') => void;
  onUpdateCustomer: (name: string) => void;
  onProceedToPayment: () => void;
  onHoldOrder?: () => void;
  showPaymentBtn?: boolean;
}

export function OrderSummary({
  order,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateDiscount,
  onUpdateCustomer,
  onProceedToPayment,
  onHoldOrder,
  showPaymentBtn = true,
}: OrderSummaryProps) {
  const subtotal = order.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  const discountAmount = order.discountType === '%' 
    ? (subtotal * order.discount) / 100 
    : order.discount;
  const total = subtotal - discountAmount;

  return (
    <div className="w-full flex flex-col h-full overflow-hidden bg-white border-l border-border/50">
      {/* Header */}
      <div className="p-4 sm:p-8 border-b border-border/50 bg-muted/10 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-black text-muted-foreground tracking-[0.2em] uppercase">Current Basket</h2>
          <div className="px-3 py-1 bg-primary text-white text-[10px] font-black rounded-full shadow-lg shadow-primary/20">
            #{order.id.split('-')[1].slice(-4)}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg font-black text-foreground tracking-tight uppercase">
            {order.orderType === 'dine-in' ? `Table :   ${order.table}` : 'Take Away'}
          </span>
          <Badge variant="outline" className="text-[10px] font-black tracking-widest bg-white border-border/50">
            {order.floor || 'Express'}
          </Badge>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 custom-scrollbar">
        {order.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-muted/30 rounded-[2rem] flex items-center justify-center mb-6">
              <ShoppingCart className="h-10 w-10 text-muted-foreground/30" />
            </div>
            <p className="text-lg font-black text-foreground/40 tracking-tight">Basket is Empty</p>
            <p className="text-xs font-bold text-muted-foreground/50 mt-2 max-w-[150px]">Choose some delicious dishes to start</p>
          </div>
        ) : (
          <div className="space-y-4">
            {order.items.map((item, idx) => (
              <div key={idx} className="group bg-white border border-border/50 rounded-2xl p-4 hover:border-primary/50 transition-all hover:shadow-xl hover:shadow-primary/5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-xs text-foreground tracking-tight uppercase truncate">{item.menuItem.name}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] font-black text-primary">₨ {item.menuItem.price}</span>
                      {item.selectedSize && (
                        <span className="text-[10px] font-bold text-muted-foreground px-2 py-0.5 bg-muted rounded-full uppercase tracking-widest">{item.selectedSize}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveItem(idx)}
                    className="w-8 h-8 flex items-center justify-center text-muted-foreground/40 hover:text-destructive hover:bg-destructive/5 transition-all rounded-xl"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-dashed border-border/50">
                  <div className="flex items-center bg-muted/50 p-1 rounded-xl">
                    <button
                      onClick={() => onUpdateQuantity(idx, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white hover:shadow-sm transition-all text-muted-foreground disabled:opacity-30"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="h-3 w-3 stroke-[3px]" />
                    </button>
                    <span className="text-sm font-black w-10 text-center tabular-nums">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white hover:shadow-sm transition-all text-primary"
                    >
                      <Plus className="h-3 w-3 stroke-[3px]" />
                    </button>
                  </div>
                  <span className="text-sm font-black text-foreground tabular-nums">
                    ₨ {(item.menuItem.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer - Totals & Payment */}
      {order.items.length > 0 && (
        <div className="bg-white border-t border-border/50 p-4 sm:p-8 space-y-4 sm:space-y-6 shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
          <div className="space-y-3">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              <span>Subtotal</span>
              <span className="tabular-nums">₨ {subtotal.toLocaleString()}</span>
            </div>
            
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 relative">
                <Input
                  type="number"
                  value={order.discount}
                  onChange={(e) => onUpdateDiscount(Number(e.target.value), order.discountType)}
                  className="h-12 pl-4 pr-12 bg-muted/30 border-transparent focus:bg-white focus:border-primary rounded-2xl text-sm font-black transition-all"
                  placeholder="DISCOUNT"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex bg-white/50 p-1 rounded-xl border border-border/50 shadow-inner">
                  <button 
                    onClick={() => onUpdateDiscount(order.discount, '%')}
                    className={`text-[10px] font-black w-8 h-8 rounded-lg flex items-center justify-center transition-all ${order.discountType === '%' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-white'}`}
                  >%</button>
                  <button 
                    onClick={() => onUpdateDiscount(order.discount, 'amount')}
                    className={`text-[10px] font-black w-8 h-8 rounded-lg flex items-center justify-center transition-all ${order.discountType === 'amount' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-white'}`}
                  >₨</button>
                </div>
              </div>
              {discountAmount > 0 && (
                <span className="text-xs font-black text-destructive tabular-nums shrink-0">- ₨ {discountAmount.toLocaleString()}</span>
              )}
            </div>
          </div>

          <div className="bg-primary/5 rounded-[2rem] p-6 flex items-center justify-between border border-primary/10">
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mb-1">Payable Amount</span>
              <span className="text-2xl font-black text-primary tracking-tighter tabular-nums leading-none">
                ₨ {total.toLocaleString()}
              </span>
            </div>
            <div className="w-14 h-14 bg-primary rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-primary/30">
              <ShoppingCart className="h-7 w-7" />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              className="w-full h-14 rounded-3xl bg-primary hover:bg-primary/90 text-white font-black text-base tracking-tight shadow-xl shadow-primary/20 active:scale-[0.98] transition-all"
              onClick={onProceedToPayment}
            >
              COMPLETE PAYMENT
            </Button>
            <Button
              variant="ghost"
              className="w-full h-12 rounded-2xl font-black text-xs text-muted-foreground uppercase tracking-widest hover:bg-muted active:scale-[0.98] transition-all"
              onClick={onHoldOrder}
            >
              SAVE AS PENDING
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}


