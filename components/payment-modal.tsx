'use client';

import { Button } from '@/components/ui/button';
import { X, CreditCard, Zap, Banknote, QrCode } from 'lucide-react';
import { useState } from 'react';

interface PaymentModalProps {
  total: number;
  onConfirm: (method: string, givenAmount?: number) => void;
  onClose: () => void;
  isOpen?: boolean;
}

export function PaymentModal({ total, onConfirm, onClose, isOpen = false }: PaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [givenAmount, setGivenAmount] = useState<string>('');

  if (!isOpen) return null;

  const paymentMethods = [
    { id: 'cash', label: 'Cash', icon: Banknote },
    { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
    { id: 'qr', label: 'Lanka Pay (QR)', icon: QrCode, action: 'Scan QR' },
    { id: 'cheque', label: 'Cheque', icon: Zap },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Payment</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
            <p className="text-2xl font-bold text-primary">₨ {total.toLocaleString()}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-foreground mb-3">Select Payment Method</p>
            <div className="space-y-3">
              {paymentMethods.map(method => {
                const Icon = method.icon;
                const isDisabled = method.id !== 'cash';
                return (
                  <button
                    key={method.id}
                    disabled={isDisabled}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full p-4 border-2 rounded-lg transition-all flex items-center justify-between group ${
                      isDisabled 
                        ? 'opacity-40 cursor-not-allowed border-border bg-muted/30' 
                        : selectedMethod === method.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-5 w-5 ${isDisabled ? 'text-muted-foreground' : selectedMethod === method.id ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className={selectedMethod === method.id ? 'text-foreground font-medium' : 'text-foreground'}>
                        {method.label}
                        {isDisabled && <span className="ml-2 text-[10px] font-bold text-muted-foreground uppercase">(Coming Soon)</span>}
                      </span>
                    </div>
                    {method.action && !isDisabled && (
                      <span className="text-xs text-primary font-medium">{method.action}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMethod === 'cash' && (
            <div className="animate-in fade-in slide-in-from-top-2">
              <label className="text-sm font-medium text-foreground mb-2 block">Cash Given by Customer</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₨</span>
                <input 
                  type="number" 
                  value={givenAmount}
                  onChange={(e) => setGivenAmount(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-border rounded-xl focus:border-primary focus:outline-none transition-colors font-bold text-lg"
                  placeholder="Enter amount..."
                />
              </div>
              {Number(givenAmount) > 0 && Number(givenAmount) >= total ? (
                <div className="flex justify-between items-center mt-4 p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                  <span className="text-sm font-black text-green-700 uppercase tracking-widest">Balance to Return</span>
                  <span className="text-xl font-black text-green-600 tabular-nums">₨ {(Number(givenAmount) - total).toLocaleString()}</span>
                </div>
              ) : Number(givenAmount) > 0 ? (
                <div className="mt-2 text-xs font-bold text-destructive">Amount must be greater than or equal to total (₨ {total})</div>
              ) : null}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1 h-12 rounded-xl font-bold"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground h-12 rounded-xl font-bold"
              disabled={!selectedMethod || (selectedMethod === 'cash' && (!givenAmount || Number(givenAmount) < total))}
              onClick={() => onConfirm(selectedMethod, Number(givenAmount))}
            >
              Confirm Payment
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
