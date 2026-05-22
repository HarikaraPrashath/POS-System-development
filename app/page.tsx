'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Order, OrderItem, MenuItem } from '@/types';
import { MenuItemCard } from '@/components/menu-item-card';
import { SizeSelectorModal } from '@/components/size-selector-modal';
import { PaymentModal } from '@/components/payment-modal';
import { OrderSummary } from '@/components/order-summary';
import { OrdersList } from '@/components/orders-list';
import { BillPreview } from '@/components/bill-preview';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useIsMobile } from '@/components/ui/use-mobile';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  fetchCategories,
  fetchMenuItems,
  fetchOrders,
  createOrder as apiCreateOrder
} from '@/lib/api';

import {
  Search,
  UtensilsCrossed,
  ShoppingBag,
  Coffee,
  Cake,
  BarChart3,
  LogOut,
  History,
  Clock,
  ChevronRight
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  UtensilsCrossed,
  ShoppingBag,
  Coffee,
  Cake,
};

const FLOORS = ['Ground Floor', 'First Floor', 'Second Floor'];
const TABLES = ['T1', 'T2', 'T3', 'T4', 'T5'];

export default function POSPage() {
  const [currentOrder, setCurrentOrder] = useState<Order>({
    id: 'ORD-INIT',
    orderType: 'dine-in',
    floor: 'Ground Floor',
    table: 'T1',
    items: [],
    customerType: 'walk-in',
    discount: 0,
    discountType: '%',
    status: 'pending',
  });

  // Initialize order ID on client to avoid hydration mismatch
  useEffect(() => {
    setCurrentOrder(prev => ({
      ...prev,
      id: `ORD-${Date.now()}`
    }));
  }, []);

  const { user, logout, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const [categories, setCategories] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizeItem, setSelectedSizeItem] = useState<MenuItem | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [view, setView] = useState<'menu' | 'orders' | 'history'>('menu');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showBillPreview, setShowBillPreview] = useState(false);
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const isMobile = useIsMobile();
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fetch initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [catData, orderData] = await Promise.all([
          fetchCategories(),
          fetchOrders()
        ]);
        setCategories(catData);
        setOrders(orderData);
      } catch (error) {
        console.error('Failed to load initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Fetch menu items when category changes
  useEffect(() => {
    const loadMenuItems = async () => {
      try {
        const items = await fetchMenuItems(selectedCategory);
        setMenuItems(items);
      } catch (error) {
        console.error('Failed to load menu items:', error);
      }
    };
    loadMenuItems();
  }, [selectedCategory]);

  // Filter menu items
  const filteredItems = menuItems.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  // Add item to order
  const handleAddItem = useCallback((item: MenuItem, size?: string) => {
    setCurrentOrder(prev => {
      const existingItem = prev.items.findIndex(
        i => i.menuItem.id === item.id && i.selectedSize === size
      );

      if (existingItem >= 0) {
        const newItems = [...prev.items];
        newItems[existingItem].quantity += 1;
        return { ...prev, items: newItems };
      }

      const newItem: OrderItem = {
        menuItem: item,
        quantity: 1,
        selectedSize: size,
      };

      return { ...prev, items: [...prev.items, newItem] };
    });
  }, []);

  // Handle size selection
  const handleSelectSize = useCallback((size: string) => {
    if (selectedSizeItem) {
      handleAddItem(selectedSizeItem, size);
      setSelectedSizeItem(null);
    }
  }, [selectedSizeItem, handleAddItem]);

  // Update quantity
  const handleUpdateQuantity = useCallback((index: number, quantity: number) => {
    if (quantity < 1) return;
    setCurrentOrder(prev => {
      const newItems = [...prev.items];
      newItems[index].quantity = quantity;
      return { ...prev, items: newItems };
    });
  }, []);

  // Remove item
  const handleRemoveItem = useCallback((index: number) => {
    setCurrentOrder(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  }, []);

  // Update discount
  const handleUpdateDiscount = useCallback((discount: number, type: '%' | 'amount') => {
    setCurrentOrder(prev => ({
      ...prev,
      discount: Math.max(0, discount),
      discountType: type,
    }));
  }, []);

  // Update customer
  const handleUpdateCustomer = useCallback((name: string) => {
    setCurrentOrder(prev => ({
      ...prev,
      customerName: name,
    }));
  }, []);

  // Proceed to payment
  const handleProceedToPayment = useCallback(() => {
    setShowPayment(true);
  }, []);

  // Hold order
  const handleHoldOrder = useCallback(async () => {
    if (currentOrder.items.length === 0) return;

    const totalAmount = currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) -
      (currentOrder.discountType === '%' ? (currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * currentOrder.discount / 100) : currentOrder.discount);

    const heldOrder: Order = {
      ...currentOrder,
      status: 'pending',
    };

    try {
      await apiCreateOrder({ ...heldOrder, totalAmount });
      setOrders(prev => [heldOrder, ...prev]);
      setCurrentOrder({
        id: `ORD-${Date.now()}`,
        orderType: 'dine-in',
        floor: 'Ground Floor',
        table: 'T1',
        items: [],
        customerType: 'walk-in',
        discount: 0,
        discountType: '%',
        status: 'pending',
      });
    } catch (error) {
      console.error('Failed to hold order:', error);
    }
  }, [currentOrder]);

  // Confirm payment
  const handleConfirmPayment = useCallback(async (method: string, givenAmount?: number) => {
    if (method === 'cash' && !showBillPreview) {
      if (givenAmount) setCashGiven(givenAmount);
      setShowPayment(false);
      setShowBillPreview(true);
      return;
    }

    const totalAmount = currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) -
      (currentOrder.discountType === '%' ? (currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * currentOrder.discount / 100) : currentOrder.discount);

    const completedOrder: Order = {
      ...currentOrder,
      status: 'completed',
      paymentMethod: method as any,
    };

    try {
      await apiCreateOrder({ ...completedOrder, totalAmount });
      setOrders(prev => [completedOrder, ...prev]);
      setCurrentOrder({
        id: `ORD-${Date.now()}`,
        orderType: 'dine-in',
        floor: 'Ground Floor',
        table: 'T1',
        items: [],
        customerType: 'walk-in',
        discount: 0,
        discountType: '%',
        status: 'pending',
      });
      setShowPayment(false);
      setShowBillPreview(false);
      setCashGiven(0);
    } catch (error) {
      console.error('Failed to confirm payment:', error);
    }
  }, [currentOrder, showBillPreview]);

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-border/50 px-4 py-3 sm:px-6 sm:py-4 z-40 shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-[1800px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-primary text-white w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center font-bold shadow-lg shadow-primary/20">
              🥘
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-foreground tracking-tight leading-none uppercase">Dakshin</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest hidden sm:block">Premium POS • Active</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <nav className="hidden md:flex items-center bg-muted/50 p-1 rounded-2xl border border-border/50">
              <Button
                variant={view === 'menu' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('menu')}
                className={`gap-2 px-6 rounded-xl transition-all font-bold h-10 ${view === 'menu' ? 'shadow-lg shadow-primary/10' : 'text-muted-foreground'}`}
              >
                <UtensilsCrossed className="h-4 w-4" /> Menu
              </Button>
              <Button
                variant={view === 'orders' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('orders')}
                className={`gap-2 px-6 rounded-xl transition-all font-bold h-10 ${view === 'orders' ? 'shadow-lg shadow-primary/10' : 'text-muted-foreground'}`}
              >
                <BarChart3 className="h-4 w-4" /> Bills
                {orders.filter(o => o.status === 'pending').length > 0 && (
                  <Badge className="ml-1 bg-primary text-white border-none text-[10px] h-4 px-1.5 animate-pulse">
                    {orders.filter(o => o.status === 'pending').length}
                  </Badge>
                )}
              </Button>
              <Button
                variant={view === 'history' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('history')}
                className={`gap-2 px-6 rounded-xl transition-all font-bold h-10 ${view === 'history' ? 'shadow-lg shadow-primary/10' : 'text-muted-foreground'}`}
              >
                <History className="h-4 w-4" /> History
              </Button>
            </nav>

            <div className="flex items-center gap-3 sm:gap-4 pl-3 sm:pl-6 border-l border-border/50">
              <div className="text-right hidden sm:block">
                <p className="font-black text-sm text-foreground tracking-tight">{user?.username}</p>
                <p className="text-[10px] text-primary font-black uppercase tracking-tighter">Level: {user?.role}</p>
              </div>
              <Button variant="outline" size="icon" onClick={logout} className="rounded-2xl h-10 w-10 sm:h-11 sm:w-11 border-border/50 hover:bg-destructive/5 hover:text-destructive transition-colors">
                <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Orders List (Only in desktop orders view) */}
        {view === 'orders' && !isMobile && (
          <div className="w-80 shrink-0 border-r border-border h-full">
            <OrdersList
              orders={orders}
              onSelectOrder={setSelectedOrder}
              selectedOrderId={selectedOrder?.id}
            />
          </div>
        )}

        {/* Center - Menu or Order Details */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {view === 'menu' ? (
            <>
              {/* Order Type & Floor Selection - Fixed */}
              <div className="bg-muted/20 border-b border-border/50 p-4 sm:p-6 space-y-4 sm:space-y-6 shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-8">
                  <div className="space-y-3 w-full sm:w-auto">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Service Type</label>
                    <div className="flex bg-white p-1.5 rounded-2xl border border-border/50 shadow-sm w-full">
                      <Button
                        variant={currentOrder.orderType === 'dine-in' ? 'default' : 'ghost'}
                        className="flex-1 sm:flex-none h-12 px-6 rounded-xl font-bold gap-2"
                        onClick={() => setCurrentOrder(prev => ({ ...prev, orderType: 'dine-in' }))}
                      >
                        <UtensilsCrossed className="h-4 w-4" /> Dine In
                      </Button>
                      <Button
                        variant={currentOrder.orderType === 'takeaway' ? 'default' : 'ghost'}
                        className="flex-1 sm:flex-none h-12 px-6 rounded-xl font-bold gap-2"
                        onClick={() => setCurrentOrder(prev => ({ ...prev, orderType: 'takeaway' }))}
                      >
                        <ShoppingBag className="h-4 w-4" /> Take Away
                      </Button>
                    </div>
                  </div>

                  {currentOrder.orderType === 'dine-in' && (
                    <div className="space-y-3 flex-1 w-full">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Location / Floor</label>
                      <div className="flex gap-2 sm:gap-3 flex-wrap">
                        {FLOORS.map(floor => (
                          <Button
                            key={floor}
                            variant={currentOrder.floor === floor ? 'default' : 'outline'}
                            className={`h-12 px-4 sm:px-6 rounded-xl font-bold border-border/50 transition-all ${currentOrder.floor === floor ? 'shadow-lg shadow-primary/10 scale-105' : 'bg-white hover:bg-muted/50'
                              }`}
                            onClick={() => setCurrentOrder(prev => ({ ...prev, floor }))}
                          >
                            {floor}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {currentOrder.orderType === 'dine-in' && (
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Select Table</label>
                    <div className="flex gap-2 sm:gap-3 flex-wrap">
                      {TABLES.map(table => (
                        <Button
                          key={table}
                          variant={currentOrder.table === table ? 'default' : 'outline'}
                          className={`w-14 h-12 sm:w-16 sm:h-14 rounded-2xl font-black text-lg sm:text-xl transition-all ${currentOrder.table === table
                              ? 'shadow-xl shadow-primary/20 scale-105'
                              : 'bg-white border-border/50 hover:border-primary/50 text-muted-foreground hover:text-primary'
                            }`}
                          onClick={() => setCurrentOrder(prev => ({ ...prev, table }))}
                        >
                          {table}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Category & Search - Fixed */}
              <div className="bg-white p-4 sm:p-6 space-y-4 shrink-0 border-b border-border/50 relative z-10 shadow-[0_10px_30px_rgba(0,0,0,0.02)]">
                <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
                  <div className="relative w-full md:flex-1 group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      placeholder="Search dishes, drinks, or codes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-14 h-14 bg-muted/20 border-transparent focus:bg-white focus:border-primary rounded-[1.25rem] text-base font-bold transition-all shadow-inner w-full"
                    />
                  </div>
                  <div className="flex bg-muted/30 p-1.5 rounded-[1.25rem] border border-border/50 overflow-x-auto custom-scrollbar no-scrollbar scroll-smooth w-full md:w-auto">
                    <Button
                      variant={selectedCategory === 'all' ? 'default' : 'ghost'}
                      size="sm"
                      className={`gap-2 whitespace-nowrap rounded-xl px-6 h-11 font-black uppercase tracking-widest text-[10px] transition-all ${selectedCategory === 'all' ? 'shadow-lg shadow-primary/20 scale-105' : 'text-muted-foreground'
                        }`}
                      onClick={() => setSelectedCategory('all')}
                    >
                      All Menu
                    </Button>
                    {categories.map(cat => {
                      const Icon = ICON_MAP[cat.icon] || UtensilsCrossed;
                      return (
                        <Button
                          key={cat.id}
                          variant={selectedCategory === cat.name ? 'default' : 'ghost'}
                          size="sm"
                          className={`gap-2 whitespace-nowrap rounded-xl px-6 h-11 font-black uppercase tracking-widest text-[10px] transition-all ${selectedCategory === cat.name ? 'shadow-lg shadow-primary/20 scale-105' : 'text-muted-foreground'
                            }`}
                          onClick={() => setSelectedCategory(cat.name)}
                        >
                          <Icon className="h-4 w-4" />
                          {cat.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Menu Grid - Scrollable */}
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 pb-4">
                  {filteredItems.map(item => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      onAddToOrder={handleAddItem}
                      onSelectSize={(item) => setSelectedSizeItem(item)}
                    />
                  ))}
                </div>
                {filteredItems.length === 0 && (
                  <div className="flex items-center justify-center h-64">
                    <p className="text-muted-foreground">No items found</p>
                  </div>
                )}
              </div>
            </>
          ) : view === 'history' ? (
            <div className="flex-1 overflow-y-auto p-8 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-muted/10">
              <div className="max-w-4xl mx-auto space-y-8">
                <header>
                  <h2 className="text-3xl font-black text-foreground tracking-tight">Order History</h2>
                  <p className="text-sm font-bold text-muted-foreground mt-1 uppercase tracking-widest">Complete transaction log</p>
                </header>

                <div className="grid gap-6 pb-10">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-white border border-border/50 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500">
                      <div className="p-6 border-b border-border/50 bg-muted/10 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white ${order.status === 'completed' ? 'bg-green-500' : 'bg-orange-500'}`}>
                            <History className="h-6 w-6" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-foreground uppercase tracking-tight">Order #{order.id.split('-')[1]?.slice(-4)}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <p className="text-[10px] text-muted-foreground font-black uppercase">{new Date(order.createdAt || Date.now()).toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black text-primary tracking-tighter">₨ {order.totalAmount?.toLocaleString()}</p>
                          <Badge variant="outline" className={`text-[8px] font-black uppercase tracking-widest mt-1 ${order.status === 'completed' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                            }`}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {order.items.map((item: any, i: number) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-transparent">
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 bg-primary/10 text-primary text-[10px] font-black rounded-lg flex items-center justify-center">
                                  {item.quantity}
                                </span>
                                <div>
                                  <p className="text-xs font-black text-foreground uppercase">{item.menuItem.name}</p>
                                  {item.selectedSize && <p className="text-[8px] text-muted-foreground font-black uppercase">{item.selectedSize}</p>}
                                </div>
                              </div>
                              <p className="text-xs font-black text-muted-foreground">₨ {(item.menuItem.price * item.quantity).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-6 flex items-center justify-between px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Type:</span>
                            <span className="text-[10px] font-black text-foreground uppercase">{order.orderType === 'dine-in' ? `Table ${order.table}` : 'Takeaway'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Method:</span>
                            <span className="text-[10px] font-black text-foreground uppercase">{order.paymentMethod || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <div className="py-24 text-center bg-muted/10 rounded-[3rem] border-2 border-dashed border-border/50">
                      <History className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                      <p className="font-black text-muted-foreground uppercase text-xs tracking-widest">No order history available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden bg-muted/10">
              {isMobile ? (
                /* Mobile Orders/Bills View Flow */
                !selectedOrder ? (
                  <OrdersList
                    orders={orders}
                    onSelectOrder={setSelectedOrder}
                    selectedOrderId={selectedOrder?.id}
                  />
                ) : (
                  <div className="flex-1 flex flex-col p-4 overflow-y-auto">
                    <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
                      <div className="flex flex-col gap-4 mb-6">
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setSelectedOrder(null)}
                            className="rounded-xl h-10 w-10 shrink-0"
                          >
                            ←
                          </Button>
                          <div>
                            <h2 className="text-lg font-bold text-foreground">Order #{selectedOrder.id.split('-')[1]?.slice(-4) || selectedOrder.id}</h2>
                            <p className="text-xs text-muted-foreground">
                              {selectedOrder.orderType === 'dine-in'
                                ? `${selectedOrder.floor} - ${selectedOrder.table}`
                                : 'Take Away'}
                            </p>
                          </div>
                        </div>
                        <Badge className="w-fit text-[10px] font-bold px-3 py-1 rounded-full">
                          {selectedOrder.status.toUpperCase()}
                        </Badge>
                      </div>

                      <div className="divide-y divide-border">
                        {selectedOrder.items.map((item, idx) => (
                          <div key={idx} className="py-3 flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-xs">{item.menuItem.name}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {item.quantity} x ₨ {item.menuItem.price}
                                {item.selectedSize && ` (${item.selectedSize})`}
                              </p>
                            </div>
                            <p className="font-bold text-xs">₨ {(item.menuItem.price * item.quantity).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 pt-4 border-t border-border space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>₨ {selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0).toLocaleString()}</span>
                        </div>
                        {selectedOrder.discount > 0 && (
                          <div className="flex justify-between text-xs text-destructive">
                            <span>Discount</span>
                            <span>-₨ {selectedOrder.discountType === '%' ? (selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * selectedOrder.discount / 100).toLocaleString() : selectedOrder.discount.toLocaleString()}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-base font-bold pt-3 border-t border-border">
                          <span>Total</span>
                          <span className="text-primary">
                            ₨ {(selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) - (selectedOrder.discountType === '%' ? (selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * selectedOrder.discount / 100) : selectedOrder.discount)).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {selectedOrder.status !== 'completed' && (
                        <div className="mt-6 flex gap-4">
                          <Button
                            className="flex-1 bg-primary h-12 text-sm font-bold rounded-2xl"
                            onClick={() => {
                              setCurrentOrder(selectedOrder);
                              setView('menu');
                              setOrders(prev => prev.filter(o => o.id !== selectedOrder.id));
                              setSelectedOrder(null);
                            }}
                          >
                            Resume & Pay
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              ) : (
                /* Desktop Orders/Bills View Flow */
                selectedOrder ? (
                  <div className="flex-1 flex flex-col p-8 overflow-y-auto">
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h2 className="text-2xl font-bold text-foreground">Order {selectedOrder.id}</h2>
                          <p className="text-muted-foreground">
                            {selectedOrder.orderType === 'dine-in'
                              ? `${selectedOrder.floor} - ${selectedOrder.table}`
                              : 'Take Away'}
                          </p>
                        </div>
                        <Badge className={selectedOrder.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {selectedOrder.status.toUpperCase()}
                        </Badge>
                      </div>

                      <div className="divide-y divide-border">
                        {selectedOrder.items.map((item, idx) => (
                          <div key={idx} className="py-4 flex justify-between items-center">
                            <div>
                              <p className="font-semibold">{item.menuItem.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.quantity} x ₨ {item.menuItem.price}
                                {item.selectedSize && ` (${item.selectedSize})`}
                              </p>
                            </div>
                            <p className="font-bold">₨ {(item.menuItem.price * item.quantity).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 pt-6 border-t border-border space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>₨ {selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0).toLocaleString()}</span>
                        </div>
                        {selectedOrder.discount > 0 && (
                          <div className="flex justify-between text-sm text-destructive">
                            <span>Discount</span>
                            <span>-₨ {selectedOrder.discountType === '%' ? (selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * selectedOrder.discount / 100).toLocaleString() : selectedOrder.discount.toLocaleString()}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-xl font-bold pt-4 border-t border-border">
                          <span>Total Amount</span>
                          <span className="text-primary">
                            ₨ {(selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) - (selectedOrder.discountType === '%' ? (selectedOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * selectedOrder.discount / 100) : selectedOrder.discount)).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {selectedOrder.status !== 'completed' && (
                        <div className="mt-8 flex gap-4">
                          <Button
                            className="flex-1 bg-primary h-12 text-lg font-bold"
                            onClick={() => {
                              setCurrentOrder(selectedOrder);
                              setView('menu');
                              setOrders(prev => prev.filter(o => o.id !== selectedOrder.id));
                              setSelectedOrder(null);
                            }}
                          >
                            Resume & Pay
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="text-center p-8 border-2 border-dashed border-border rounded-xl">
                      <BarChart3 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-foreground">Select an Order</h3>
                      <p className="text-sm text-muted-foreground max-w-xs">
                        Choose an order from the list on the left to view details and process payments.
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar - Order Summary - Desktop Only */}
        {!isMobile && (
          <div className="w-96 shrink-0 border-l border-border flex flex-col overflow-hidden bg-card">
            <OrderSummary
              order={currentOrder}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onUpdateDiscount={handleUpdateDiscount}
              onUpdateCustomer={handleUpdateCustomer}
              onProceedToPayment={handleProceedToPayment}
              onHoldOrder={handleHoldOrder}
              showPaymentBtn={currentOrder.items.length > 0}
            />
          </div>
        )}
      </div>

      {/* Bottom Navigation for Mobile */}
      {isMobile && (
        <div className="h-16 bg-white border-t border-border flex items-center justify-around z-40 shrink-0 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] pb-safe">
          <button
            onClick={() => setView('menu')}
            className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
              view === 'menu' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span className="text-[9px] font-black uppercase tracking-widest">Menu</span>
          </button>
          <button
            onClick={() => setView('orders')}
            className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative transition-colors ${
              view === 'orders' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-[9px] font-black uppercase tracking-widest">Bills</span>
            {orders.filter(o => o.status === 'pending').length > 0 && (
              <span className="absolute top-2 right-6 bg-primary text-white border-none text-[8px] font-bold h-4 min-w-4 px-1 rounded-full flex items-center justify-center animate-pulse">
                {orders.filter(o => o.status === 'pending').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setView('history')}
            className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
              view === 'history' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <History className="h-5 w-5" />
            <span className="text-[9px] font-black uppercase tracking-widest">History</span>
          </button>
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative transition-colors text-muted-foreground"
          >
            <ShoppingBag className="h-5 w-5 text-primary" />
            <span className="text-[9px] font-black uppercase tracking-widest text-primary">Basket</span>
            {currentOrder.items.length > 0 && (
              <span className="absolute top-2 right-6 bg-primary text-white border-none text-[8px] font-bold h-4 min-w-4 px-1 rounded-full flex items-center justify-center shadow-md">
                {currentOrder.items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Mobile Cart Sheet */}
      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetContent side="right" className="p-0 w-full sm:max-w-md border-l-0">
          <div className="h-full flex flex-col">
            <OrderSummary
              order={currentOrder}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onUpdateDiscount={handleUpdateDiscount}
              onUpdateCustomer={handleUpdateCustomer}
              onProceedToPayment={() => {
                setIsCartOpen(false);
                handleProceedToPayment();
              }}
              onHoldOrder={() => {
                setIsCartOpen(false);
                handleHoldOrder();
              }}
              showPaymentBtn={currentOrder.items.length > 0}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <SizeSelectorModal
        item={selectedSizeItem}
        onSelectSize={handleSelectSize}
        onClose={() => setSelectedSizeItem(null)}
      />

      <PaymentModal
        total={currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) -
          (currentOrder.discountType === '%'
            ? (currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * currentOrder.discount) / 100
            : currentOrder.discount)}
        onConfirm={handleConfirmPayment}
        onClose={() => setShowPayment(false)}
        isOpen={showPayment}
      />

      <BillPreview
        order={currentOrder}
        total={currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) -
          (currentOrder.discountType === '%'
            ? (currentOrder.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0) * currentOrder.discount) / 100
            : currentOrder.discount)}
        cashGiven={cashGiven}
        onPrint={() => handleConfirmPayment('cash')}
        onClose={() => setShowBillPreview(false)}
        isOpen={showBillPreview}
      />
    </div>
  );
}

