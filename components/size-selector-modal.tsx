'use client';

import { MenuItem } from '@/types';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface SizeSelectorModalProps {
  item: MenuItem | null;
  onSelectSize: (size: string) => void;
  onClose: () => void;
}

export function SizeSelectorModal({ item, onSelectSize, onClose }: SizeSelectorModalProps) {
  if (!item || !item.sizes) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-lg max-w-sm w-full">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Select Portion Size</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 space-y-3">
          <p className="text-sm text-muted-foreground mb-4">
            Choose the portion size for your order
          </p>
          <p className="text-base font-medium text-foreground">{item.name}</p>
          <div className="space-y-3">
            {item.sizes.map((size, idx) => (
              <button
                key={idx}
                onClick={() => onSelectSize(size.size)}
                className="w-full p-4 border border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-colors text-left"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-foreground">{size.name}</p>
                    <p className="text-xs text-muted-foreground">{size.size === 'small' ? 'Regular size' : size.size === 'medium' ? 'Regular size' : '1.5x size'}</p>
                  </div>
                  <span className="text-primary font-bold">₨ {size.price.toLocaleString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
