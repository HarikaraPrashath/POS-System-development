'use client';

import { Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, Receipt, Table as TableIcon } from 'lucide-react';

interface OrdersListProps {
  orders: Order[];
  onSelectOrder?: (order: Order) => void;
  selectedOrderId?: string;
}

export function OrdersList({ orders, onSelectOrder, selectedOrderId }: OrdersListProps) {
  const completedOrders = orders.filter(o => o.status === 'completed');
  const pendingOrders = orders.filter(o => o.status !== 'completed');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const renderOrderSection = (title: string, orderList: Order[], icon: React.ReactNode) => (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-4 py-3 sticky top-0 bg-card/90 backdrop-blur-sm z-10">
        <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
          {icon}
        </div>
        <span className="font-black text-[10px] text-muted-foreground uppercase tracking-widest">
          {title} ({orderList.length})
        </span>
      </div>
      <div className="px-2 space-y-2 pb-4">
        {orderList.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-muted-foreground/50 italic">
            No {title.toLowerCase()} bills
          </div>
        ) : (
          orderList.map(order => (
            <button
              key={order.id}
              onClick={() => onSelectOrder?.(order)}
              className={`w-full group p-4 text-left rounded-2xl transition-all border relative overflow-hidden active:scale-[0.97] ${
                selectedOrderId === order.id 
                  ? 'bg-primary/5 border-primary shadow-lg shadow-primary/10' 
                  : 'bg-card border-border hover:border-primary/30 hover:shadow-md'
              }`}
            >
              {selectedOrderId === order.id && (
                <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              )}
              
              <div className="flex items-start justify-between mb-3">
                <div className="flex flex-col">
                  <span className="font-black text-xs text-foreground tracking-tight uppercase">
                    {order.id.split('-')[1]}
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold text-muted-foreground">
                    {order.orderType === 'dine-in' ? (
                      <div className="flex items-center gap-1 text-primary">
                        <TableIcon className="h-3 w-3" />
                        <span>TABLE {order.table}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-orange-500">
                        <Receipt className="h-3 w-3" />
                        <span>TAKE AWAY</span>
                      </div>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className={`text-[9px] font-black uppercase tracking-tighter ${getStatusColor(order.status)}`}>
                  {order.status}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between mt-auto">
                <div className="flex -space-x-1">
                  {[...Array(Math.min(order.items.length, 3))].map((_, i) => (
                    <div key={i} className="w-5 h-5 rounded-full border-2 border-card bg-muted flex items-center justify-center text-[8px] font-black">
                      🍽️
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="w-5 h-5 rounded-full border-2 border-card bg-primary/10 flex items-center justify-center text-[8px] font-black text-primary">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>
                <span className="font-black text-sm text-foreground">
                  ₨ {order.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0).toLocaleString()}
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-muted/20">
      <div className="p-6 border-b border-border bg-card shrink-0">
        <h2 className="text-xl font-black text-foreground tracking-tight uppercase">ACTIVE BILLS</h2>
        <p className="text-[10px] text-muted-foreground font-bold tracking-widest mt-1">REAL-TIME MONITORING</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {renderOrderSection('Pending Orders', pendingOrders, <Clock className="h-4 w-4" />)}
        {completedOrders.length > 0 && (
          <div className="mt-4 border-t border-border">
            {renderOrderSection('Settled Bills', completedOrders, <CheckCircle className="h-4 w-4" />)}
          </div>
        )}
      </div>
    </div>
  );
}

