'use client';

import Image from 'next/image';
import { MenuItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
  onAddToOrder: (item: MenuItem) => void;
  onSelectSize?: (item: MenuItem) => void;
}

export function MenuItemCard({ item, onAddToOrder, onSelectSize }: MenuItemCardProps) {
  const handleClick = () => {
    if (item.sizes && item.sizes.length > 0) {
      onSelectSize?.(item);
    } else {
      onAddToOrder(item);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="group relative w-full overflow-hidden rounded-[1.25rem] border border-border/50 bg-white hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 text-left active:scale-[0.98]"
    >
      <div className="relative h-28 w-full bg-muted overflow-hidden">
        <Image
          src={item.image ? (item.image.startsWith('/uploads/') ? `${(process.env.NEXT_PUBLIC_API_URL || '').replace('/api', '')}${item.image}` : item.image) : '/placeholder.jpg'}
          alt={item.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, 300px"
        />
        <div className="absolute top-2 left-2 flex flex-col gap-2">
          <div className="bg-primary/90 backdrop-blur-md text-[8px] text-white font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider w-fit">
            {item.category}
          </div>
        </div>
        <div className="absolute top-2 right-2">
          <div className="bg-white/90 backdrop-blur-md text-[9px] font-bold px-2 py-1 rounded-lg border border-border/50 shadow-sm uppercase tracking-wider">
            {item.code}
          </div>
        </div>
      </div>
      <div className="p-4 bg-white relative">
        <div className="mb-3">
          <h3 className="font-bold text-sm text-foreground tracking-tight leading-tight group-hover:text-primary transition-colors line-clamp-1">{item.name}</h3>
          <div className="flex items-center gap-1.5 mt-1.5">
             <span className="w-1.5 h-1.5 rounded-full border border-green-600 flex items-center justify-center p-[1px]">
               <span className="w-full h-full bg-green-600 rounded-full" />
             </span>
             <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Pure Veg</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5">Price</span>
            <span className="text-lg font-black text-primary tracking-tighter leading-none">
              ₨ {item.price}
            </span>
          </div>
          <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
            <Plus className="h-4 w-4 stroke-[3px]" />
          </div>
        </div>
      </div>
    </button>
  );
}

