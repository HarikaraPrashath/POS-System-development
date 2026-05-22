export interface MenuItem {
  id: string;
  name: string;
  code: string;
  image: string;
  category: 'tiffin' | 'meals' | 'snacks' | 'beverages' | 'sweets';
  price: number;
  sizes?: {
    name: string;
    size: string;
    price: number;
  }[];
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  selectedSize?: string;
  specialNotes?: string;
}

export interface Order {
  id: string;
  orderType: 'dine-in' | 'takeaway';
  floor?: string;
  table?: string;
  items: OrderItem[];
  customerType: 'walk-in' | 'loyalty';
  customerName?: string;
  discount: number;
  discountType: '%' | 'amount';
  status: 'pending' | 'dining' | 'waiting' | 'payment' | 'completed';
  paymentMethod?: 'cash' | 'card' | 'qr' | 'cheque';
  createdAt?: string | Date;
  totalAmount?: number;
}
