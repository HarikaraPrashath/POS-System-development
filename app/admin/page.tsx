'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Users, 
  Utensils, 
  LayoutDashboard, 
  LogOut, 
  Image as ImageIcon,
  ChevronRight,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  FileText,
  BarChart3,
  Calendar,
  Menu,
  X
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export default function AdminDashboard() {
  const { user, token, logout, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'menu' | 'users' | 'reports'>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const BASE_URL = API_URL.replace('/api', '');
  
  // Menu State
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState<any>(null);
  const [newItem, setNewItem] = useState({
    name: '',
    code: '',
    category: 'tiffin',
    price: '',
    sizes: [] as any[]
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Users State
  const [servants, setServants] = useState<any[]>([]);
  const [servantUsername, setServantUsername] = useState('');
  const [servantPassword, setServantPassword] = useState('');
  const [servantMsg, setServantMsg] = useState('');

  // Reports State
  const [orders, setOrders] = useState<any[]>([]);

  // Stats Animation State
  const [stats, setStats] = useState({
    revenue: 0,
    activeOrders: 0,
    totalOrders: 0,
    topCategory: 'N/A',
    customerGrowth: 0
  });

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'ADMIN') {
        router.push('/login');
      } else {
        loadMenu();
        loadServants();
        fetchStats();
        fetchOrders();
      }
    }
  }, [user, authLoading, router]);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats');
    }
  };

  const loadMenu = async () => {
    try {
      const res = await fetch(`${API_URL}/menu/items`);
      if (res.ok) {
        const data = await res.json();
        setMenuItems(data);
      }
    } catch (err) {
      console.error('Failed to load menu');
    }
  };

  const loadServants = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/servants`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setServants(data);
      }
    } catch (err) {
      console.error('Failed to load servants');
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to fetch orders');
    }
  };

  const handleCreateServant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/servants`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ username: servantUsername, password: servantPassword }),
      });
      if (res.ok) {
        setServantMsg('Servant account created successfully!');
        setServantUsername('');
        setServantPassword('');
        loadServants();
      } else {
        setServantMsg('Failed to create servant');
      }
    } catch (err) {
      setServantMsg('Error creating servant');
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', isEditing ? isEditing.name : newItem.name);
    formData.append('code', isEditing ? isEditing.code : newItem.code);
    formData.append('category', isEditing ? isEditing.category : newItem.category);
    formData.append('price', isEditing ? isEditing.price : newItem.price);
    if (selectedFile) formData.append('image', selectedFile);
    
    const sizesToSave = isEditing ? isEditing.sizes : newItem.sizes;
    formData.append('sizes', JSON.stringify(sizesToSave));

    const url = isEditing 
      ? `${API_URL}/menu/items/${isEditing.id}`
      : `${API_URL}/menu/items`;
    
    try {
      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        loadMenu();
        setIsEditing(null);
        setNewItem({ name: '', code: '', category: 'tiffin', price: '', sizes: [] });
        setSelectedFile(null);
      }
    } catch (err) {
      console.error('Failed to save item');
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await fetch(`${API_URL}/menu/items/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      loadMenu();
    } catch (err) {
      console.error('Delete failed');
    }
  };

  if (authLoading || !user) return <div className="h-screen flex items-center justify-center font-bold text-muted-foreground">Initializing Admin Central...</div>;

  return (
    <div className="h-screen bg-white flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 bg-muted/20 border-r border-border/50 flex-col shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white text-lg font-black shadow-lg shadow-primary/20">
            🥘
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight uppercase">Dakshin</h1>
            <p className="text-[9px] text-primary font-black uppercase tracking-[0.2em]">Management</p>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'ghost'}
            className={`w-full justify-start gap-3 h-12 font-black rounded-xl transition-all ${activeTab === 'overview' ? 'shadow-lg shadow-primary/20' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard className="h-4 w-4" /> Overview
          </Button>
          <Button
            variant={activeTab === 'menu' ? 'default' : 'ghost'}
            className={`w-full justify-start gap-3 h-12 font-black rounded-xl transition-all ${activeTab === 'menu' ? 'shadow-lg shadow-primary/20' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('menu')}
          >
            <Utensils className="h-4 w-4" /> Menu Manager
          </Button>
          <Button
            variant={activeTab === 'users' ? 'default' : 'ghost'}
            className={`w-full justify-start gap-3 h-12 font-black rounded-xl transition-all ${activeTab === 'users' ? 'shadow-lg shadow-primary/20' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('users')}
          >
            <Users className="h-4 w-4" /> Staff Registry
          </Button>
          <Button
            variant={activeTab === 'reports' ? 'default' : 'ghost'}
            className={`w-full justify-start gap-3 h-12 font-black rounded-xl transition-all ${activeTab === 'reports' ? 'shadow-lg shadow-primary/20' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('reports')}
          >
            <FileText className="h-4 w-4" /> Sales Reports
          </Button>
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className="bg-white border border-border/50 p-3 rounded-2xl mb-4 shadow-sm">
            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em] mb-1">Admin Session</p>
            <p className="text-xs font-black text-foreground">{user.username}</p>
          </div>
          <Button variant="outline" className="w-full h-11 rounded-xl border-border/50 font-black text-muted-foreground text-xs hover:text-destructive transition-all gap-2" onClick={logout}>
            <LogOut className="h-4 w-4" /> Log Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-border/50 bg-white/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl bg-white shadow-sm border-border/50" onClick={() => setIsMobileMenuOpen(true)}>
             <Menu className="h-5 w-5 text-foreground" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white text-sm font-black shadow-sm">
              🥘
            </div>
            <h1 className="text-sm font-black tracking-tight uppercase leading-none mt-1">Dakshin</h1>
          </div>
        </div>
        <div className="bg-muted/30 px-3 py-1.5 rounded-lg border border-border/50 flex items-center gap-2">
           <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
           <p className="text-[9px] font-black text-foreground uppercase tracking-widest">Online</p>
        </div>
      </header>

      {/* Mobile Fullscreen Menu Drawer */}
      <div className={`md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMobileMenuOpen(false)}>
        <div className={`absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-white shadow-2xl transition-transform duration-500 flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} onClick={e => e.stopPropagation()}>
           <div className="p-6 flex items-center justify-between border-b border-border/50 bg-muted/10 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-10 -mt-10" />
             <div className="flex items-center gap-3 relative z-10">
               <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-primary/20">
                 🥘
               </div>
               <div>
                 <h1 className="text-xl font-black tracking-tight uppercase">Dakshin</h1>
                 <p className="text-[10px] text-primary font-black uppercase tracking-[0.2em]">Management</p>
               </div>
             </div>
             <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white shadow-sm absolute top-4 right-4 z-10" onClick={() => setIsMobileMenuOpen(false)}>
               <X className="h-4 w-4" />
             </Button>
           </div>
           
           <nav className="flex-1 p-6 space-y-3 overflow-y-auto custom-scrollbar">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 ml-2">Main Navigation</p>
              
              <Button
                variant={activeTab === 'overview' ? 'default' : 'outline'}
                className={`w-full justify-start gap-4 h-14 font-black rounded-2xl transition-all border-2 ${activeTab === 'overview' ? 'shadow-lg shadow-primary/20 bg-primary text-white border-primary' : 'text-foreground border-transparent hover:border-border/50 bg-muted/5'}`}
                onClick={() => { setActiveTab('overview'); setIsMobileMenuOpen(false); }}
              >
                <LayoutDashboard className="h-5 w-5" /> System Dashboard
              </Button>
              <Button
                variant={activeTab === 'menu' ? 'default' : 'outline'}
                className={`w-full justify-start gap-4 h-14 font-black rounded-2xl transition-all border-2 ${activeTab === 'menu' ? 'shadow-lg shadow-primary/20 bg-primary text-white border-primary' : 'text-foreground border-transparent hover:border-border/50 bg-muted/5'}`}
                onClick={() => { setActiveTab('menu'); setIsMobileMenuOpen(false); }}
              >
                <Utensils className="h-5 w-5" /> Menu Manager
              </Button>
              <Button
                variant={activeTab === 'users' ? 'default' : 'outline'}
                className={`w-full justify-start gap-4 h-14 font-black rounded-2xl transition-all border-2 ${activeTab === 'users' ? 'shadow-lg shadow-primary/20 bg-primary text-white border-primary' : 'text-foreground border-transparent hover:border-border/50 bg-muted/5'}`}
                onClick={() => { setActiveTab('users'); setIsMobileMenuOpen(false); }}
              >
                <Users className="h-5 w-5" /> Staff Registry
              </Button>
              <Button
                variant={activeTab === 'reports' ? 'default' : 'outline'}
                className={`w-full justify-start gap-4 h-14 font-black rounded-2xl transition-all border-2 ${activeTab === 'reports' ? 'shadow-lg shadow-primary/20 bg-primary text-white border-primary' : 'text-foreground border-transparent hover:border-border/50 bg-muted/5'}`}
                onClick={() => { setActiveTab('reports'); setIsMobileMenuOpen(false); }}
              >
                <FileText className="h-5 w-5" /> Sales Reports
              </Button>
           </nav>

           <div className="p-6 border-t border-border/50 bg-muted/10">
              <div className="bg-white border border-border/50 p-4 rounded-2xl mb-4 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.1em] mb-0.5">Admin Session</p>
                  <p className="text-sm font-black text-foreground">{user.username}</p>
                </div>
              </div>
              <Button variant="destructive" className="w-full h-14 rounded-2xl font-black text-white shadow-lg shadow-destructive/20 transition-all gap-2" onClick={logout}>
                <LogOut className="h-5 w-5" /> Terminate Session
              </Button>
           </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-8 custom-scrollbar bg-muted/10 md:bg-white relative">
        {activeTab === 'overview' && (
          <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">System Dashboard</h2>
                <p className="text-muted-foreground font-bold text-sm mt-1">Real-time performance analytics</p>
              </div>
              <div className="bg-muted/30 px-4 py-2 rounded-xl border border-border/50 flex items-center gap-3">
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                 <p className="text-[10px] font-black text-foreground uppercase tracking-widest">{new Date().toLocaleDateString()}</p>
              </div>
            </header>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
              {[
                { label: 'Total Revenue', value: `₨ ${(stats.revenue || 0).toLocaleString()}`, icon: DollarSign, trend: '+0%', color: 'text-primary' },
                { label: 'Pending', value: (stats.activeOrders || 0).toString(), icon: ShoppingBag, trend: 'Active', color: 'text-orange-600' },
                { label: 'Top Category', value: stats.topCategory || 'N/A', icon: Utensils, trend: 'Trending', color: 'text-orange-500' },
                { label: 'Staff Count', value: (Array.isArray(servants) ? servants.length : 0).toString(), icon: Users, trend: 'Registry', color: 'text-orange-400' }
              ].map((stat, i) => (
                <Card key={i} className="border-none shadow-sm rounded-3xl md:rounded-[2rem] overflow-hidden bg-white md:bg-muted/20 hover:shadow-md transition-shadow">
                  <CardContent className="p-4 md:p-6 flex flex-col justify-between h-full">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 md:mb-4 gap-2">
                      <div className="w-10 h-10 md:w-12 md:h-12 bg-muted/30 md:bg-white rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm shrink-0">
                        <stat.icon className={`h-5 w-5 md:h-6 md:w-6 ${stat.color}`} />
                      </div>
                      <Badge variant="outline" className="text-[8px] md:text-[9px] font-black px-1.5 py-0.5 md:px-2 md:py-1 rounded-md md:rounded-lg bg-muted/50 md:bg-white/50 border-none self-start sm:self-auto">
                        {stat.trend}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-[8px] md:text-[9px] font-black text-muted-foreground uppercase tracking-wider md:tracking-widest leading-tight">{stat.label}</p>
                      <p className="text-lg md:text-2xl font-black text-foreground mt-1 tracking-tight tabular-nums truncate">{stat.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 rounded-[2.5rem] border-border/50 shadow-sm bg-white border">
                <CardHeader className="p-6 border-b border-border/50">
                  <CardTitle className="text-lg font-black flex items-center gap-3 tracking-tight">
                    <Utensils className="h-5 w-5 text-primary" /> Recent Menu Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {menuItems.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 md:p-4 bg-white md:bg-muted/10 rounded-2xl border border-border/30 md:border-transparent shadow-sm md:shadow-none hover:border-primary/10 transition-all">
                        <div className="flex items-center gap-3 md:gap-4">
                          <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden shadow-sm shrink-0">
                            <Image src={item.image ? (item.image.startsWith('http') ? item.image : `${BASE_URL}${item.image}`) : '/placeholder.jpg'} alt={item.name} fill className="object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-foreground">{item.name}</p>
                            <p className="text-[9px] text-primary font-black uppercase tracking-widest">{item.category}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <p className="text-lg font-black text-primary tracking-tighter">₨ {item.price}</p>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    ))}
                    {menuItems.length === 0 && <p className="text-center py-10 text-muted-foreground font-bold text-sm">No dishes added yet.</p>}
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-8">
                <Card className="rounded-[2.5rem] border-border/50 shadow-sm bg-white border overflow-hidden">
                  <CardHeader className="p-6 border-b border-border/50">
                    <CardTitle className="text-lg font-black flex items-center gap-3 tracking-tight">
                      <TrendingUp className="h-5 w-5 text-primary" /> Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3">
                    <Button className="w-full h-12 rounded-xl font-black text-sm justify-between px-6 group" onClick={() => setActiveTab('menu')}>
                      Go to Menu Manager <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                    <Button variant="outline" className="w-full h-12 rounded-xl font-black text-sm justify-between px-6 group border-border/50" onClick={() => setActiveTab('users')}>
                      Staff Registry <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <header>
                <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Menu Manager</h2>
                <p className="text-muted-foreground font-bold text-sm mt-1">Configure and manage your restaurant menu items</p>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Form Column */}
              <div className="xl:col-span-1">
                <Card className="rounded-[2.5rem] border-border/50 shadow-xl overflow-hidden sticky top-8 border-none bg-muted/10">
                  <div className="p-8 bg-primary text-white">
                    <h3 className="text-xl font-black tracking-tight">{isEditing ? 'Modify Item' : 'New Creation'}</h3>
                    <p className="text-[9px] font-black text-white/60 uppercase tracking-widest mt-1">Item Specifications</p>
                  </div>
                  <CardContent className="p-8">
                    <form onSubmit={handleSaveItem} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-2">Dish Name</label>
                        <Input 
                          placeholder="Dish name" 
                          value={isEditing ? isEditing.name : newItem.name}
                          onChange={(e) => isEditing ? setIsEditing({...isEditing, name: e.target.value}) : setNewItem({...newItem, name: e.target.value})}
                          required
                          className="h-12 bg-white border-border/50 rounded-xl font-black text-sm px-4"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-2">Code</label>
                          <Input 
                            placeholder="DAK-00" 
                            value={isEditing ? isEditing.code : newItem.code}
                            onChange={(e) => isEditing ? setIsEditing({...isEditing, code: e.target.value}) : setNewItem({...newItem, code: e.target.value})}
                            required
                            className="h-12 bg-white border-border/50 rounded-xl font-black text-sm px-4"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-2">Price (₨)</label>
                          <Input 
                            type="number"
                            placeholder="0" 
                            value={isEditing ? isEditing.price : newItem.price}
                            onChange={(e) => isEditing ? setIsEditing({...isEditing, price: e.target.value}) : setNewItem({...newItem, price: e.target.value})}
                            required
                            className="h-12 bg-white border-border/50 rounded-xl font-black text-sm px-4"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-2">Category</label>
                        <select 
                          className="w-full h-12 bg-white border border-border/50 rounded-xl px-4 font-black text-sm focus:border-primary outline-none appearance-none cursor-pointer"
                          value={isEditing ? isEditing.category : newItem.category}
                          onChange={(e) => isEditing ? setIsEditing({...isEditing, category: e.target.value}) : setNewItem({...newItem, category: e.target.value})}
                        >
                          <option value="tiffin">Tiffin</option>
                          <option value="meals">Meals</option>
                          <option value="snacks">Snacks</option>
                          <option value="beverages">Beverages</option>
                          <option value="sweets">Sweets</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-2">Photo</label>
                        <div className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-border/50">
                          <div className="relative h-16 w-16 rounded-xl bg-muted/30 border border-dashed border-border flex items-center justify-center overflow-hidden shrink-0">
                            {(selectedFile || (isEditing && isEditing.image)) ? (
                              <Image 
                                src={selectedFile ? URL.createObjectURL(selectedFile) : (isEditing.image.startsWith('http') ? isEditing.image : `${BASE_URL}${isEditing.image}`)} 
                                alt="preview" 
                                fill 
                                className="object-cover" 
                              />
                            ) : (
                              <ImageIcon className="h-6 w-6 text-muted-foreground/30" />
                            )}
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <Input 
                              type="file" 
                              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                              className="h-8 text-[10px] border-none bg-muted/20 rounded-lg file:hidden cursor-pointer"
                            />
                            <p className="text-[8px] text-muted-foreground mt-2 font-bold uppercase">PNG, JPG, WebP</p>
                          </div>
                        </div>
                      </div>
                      <div className="pt-4 flex flex-col gap-3">
                        <Button type="submit" className="w-full h-14 rounded-2xl font-black text-base bg-primary shadow-lg shadow-primary/20 active:scale-[0.98] transition-all">
                          {isEditing ? 'Update Entry' : 'Add to Menu'}
                        </Button>
                        {isEditing && (
                          <Button type="button" variant="ghost" className="w-full h-10 rounded-xl font-black text-muted-foreground text-[10px] uppercase tracking-widest hover:bg-muted" onClick={() => setIsEditing(null)}>
                            Cancel Editing
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* List Column */}
              <div className="xl:col-span-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {menuItems.map((item) => (
                    <Card key={item.id} className="rounded-3xl border-none shadow-sm overflow-hidden group hover:shadow-xl transition-all duration-500 bg-white flex flex-col aspect-square">
                      <div className="relative flex-1 w-full bg-muted overflow-hidden">
                        <Image 
                          src={item.image ? (item.image.startsWith('http') ? item.image : `${BASE_URL}${item.image}`) : '/placeholder.jpg'} 
                          alt={item.name} 
                          fill 
                          className="object-cover group-hover:scale-105 transition-transform duration-700" 
                        />
                        <div className="absolute inset-0 bg-black/20" />
                        <div className="absolute top-3 right-3 flex gap-2">
                          <Button size="icon" className="h-8 w-8 rounded-lg shadow-lg bg-white text-primary border-none" onClick={() => setIsEditing(item)}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="icon" variant="destructive" className="h-8 w-8 rounded-lg shadow-lg border-none" onClick={() => handleDeleteItem(item.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <CardContent className="p-4 flex justify-between items-end bg-white">
                        <div>
                          <h4 className="text-base font-black text-foreground tracking-tight mb-1 truncate max-w-[120px]">{item.name}</h4>
                          <Badge className="bg-primary/10 text-primary border-none text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md">
                            {item.category}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">Price</p>
                          <p className="text-lg font-black text-primary tracking-tighter leading-none">₨ {item.price}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {menuItems.length === 0 && (
                     <div className="col-span-full py-20 text-center bg-muted/10 rounded-[2rem] border-2 border-dashed border-border/50">
                        <p className="font-black text-muted-foreground uppercase text-xs tracking-widest">Menu is currently empty</p>
                     </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-right-4 duration-500 max-w-5xl mx-auto">
            <header className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Staff Registry</h2>
              <p className="text-sm text-muted-foreground font-bold">Manage credentials for your service team</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
               {/* Hire Form */}
               <Card className="rounded-[2rem] border-none shadow-lg overflow-hidden bg-white">
                 <div className="p-6 bg-muted/20 border-b border-border/50">
                   <h3 className="text-lg font-black tracking-tight">Onboard New Member</h3>
                 </div>
                 <CardContent className="p-6">
                   <form onSubmit={handleCreateServant} className="space-y-6">
                     {servantMsg && (
                       <div className={`p-4 rounded-xl font-black text-xs text-center border animate-in zoom-in-95 duration-500 ${
                         servantMsg.includes('successfully') ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'
                       }`}>
                         {servantMsg}
                       </div>
                     )}
                     <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-2">Username</label>
                          <Input 
                            placeholder="staff_01" 
                            value={servantUsername}
                            onChange={(e) => setServantUsername(e.target.value)}
                            required
                            className="h-12 bg-muted/10 border-transparent rounded-xl font-black text-sm px-4"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-2">Security Key</label>
                          <Input 
                            type="password"
                            placeholder="••••••••" 
                            value={servantPassword}
                            onChange={(e) => setServantPassword(e.target.value)}
                            required
                            className="h-12 bg-muted/10 border-transparent rounded-xl font-black text-sm px-4"
                          />
                        </div>
                     </div>
                     <Button type="submit" className="w-full h-14 text-lg font-black bg-primary rounded-2xl shadow-lg shadow-primary/20 active:scale-[0.98] transition-all">
                       Assign Credentials
                     </Button>
                   </form>
                 </CardContent>
               </Card>

               {/* Servant List */}
               <div className="space-y-6">
                  <div className="flex items-center justify-between px-2">
                     <h3 className="text-lg font-black tracking-tight uppercase">Current Roster</h3>
                     <Badge className="bg-primary text-white border-none px-3 py-1 rounded-lg font-black text-[10px]">{servants.length}</Badge>
                  </div>
                  
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                     {servants.map((servant, idx) => (
                       <div key={servant.id} className="bg-white md:bg-transparent border border-border/50 p-3 md:p-4 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-all group">
                          <div className="flex items-center gap-3 md:gap-4">
                             <div className="w-10 h-10 bg-muted/30 rounded-xl flex items-center justify-center text-xs font-black text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all">
                                {idx + 1}
                             </div>
                             <div>
                                <p className="text-sm font-black text-foreground">{servant.username}</p>
                                <p className="text-[8px] text-muted-foreground font-black uppercase tracking-widest mt-0.5">Role: Servant</p>
                             </div>
                          </div>
                          <div className="w-2 h-2 bg-green-500 rounded-full" />
                       </div>
                     ))}
                     {servants.length === 0 && (
                        <div className="text-center py-10 bg-muted/5 rounded-[2rem] border-2 border-dashed border-border/50">
                           <p className="font-bold text-muted-foreground text-xs">No active staff found.</p>
                        </div>
                     )}
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Sales Reports</h2>
                <p className="text-muted-foreground font-bold text-sm mt-1">Full transaction history and revenue tracking</p>
              </div>
              <div className="flex gap-2 md:gap-4 w-full md:w-auto">
                <div className="bg-primary/5 px-4 md:px-6 py-3 rounded-2xl border border-primary/10 text-right flex-1 md:flex-none">
                  <p className="text-[8px] md:text-[10px] font-black text-primary uppercase tracking-widest">Revenue</p>
                  <p className="text-lg md:text-2xl font-black text-primary tabular-nums">₨ {orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()}</p>
                </div>
                <div className="bg-white md:bg-muted/30 px-4 md:px-6 py-3 rounded-2xl border border-border/50 text-right flex-1 md:flex-none shadow-sm md:shadow-none">
                  <p className="text-[8px] md:text-[10px] font-black text-muted-foreground uppercase tracking-widest">Sales</p>
                  <p className="text-lg md:text-2xl font-black text-foreground tabular-nums">{orders.length}</p>
                </div>
              </div>
            </header>

            <Card className="rounded-[2.5rem] border-border/50 shadow-sm bg-white border overflow-hidden">
              <CardHeader className="p-8 border-b border-border/50 bg-muted/5 flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-black flex items-center gap-3 tracking-tight">
                  <BarChart3 className="h-5 w-5 text-primary" /> POS Transaction Ledger
                </CardTitle>
                <Badge className="bg-primary text-white border-none px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest">
                  Live Data
                </Badge>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Date & Time</th>
                        <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Order ID</th>
                        <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Type</th>
                        <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Items Sold</th>
                        <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Total Amount</th>
                        <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-muted/5 transition-colors group">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3">
                              <Calendar className="h-4 w-4 text-muted-foreground/50" />
                              <div>
                                <p className="text-sm font-black text-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                                <p className="text-[10px] text-muted-foreground font-bold">{new Date(order.createdAt).toLocaleTimeString()}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-xs font-black text-muted-foreground bg-muted/30 px-3 py-1 rounded-lg">#{order.id.split('-')[1]?.slice(-4)}</span>
                          </td>
                          <td className="px-8 py-6">
                            <Badge variant="outline" className="text-[9px] font-black px-2 py-0.5 rounded-md border-border/50 uppercase tracking-widest">
                              {order.orderType === 'dine-in' ? `Table ${order.tableNo}` : 'Takeaway'}
                            </Badge>
                          </td>
                          <td className="px-8 py-6">
                            <div className="space-y-1">
                              {order.items.map((item: any, i: number) => (
                                <p key={i} className="text-xs font-bold text-foreground">
                                  {item.quantity}x {item.menuItem.name} 
                                  {item.selectedSize && <span className="text-[9px] text-muted-foreground ml-1">({item.selectedSize})</span>}
                                </p>
                              ))}
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <p className="text-sm font-black text-primary tracking-tight">₨ {order.totalAmount.toLocaleString()}</p>
                            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">{order.paymentMethod || 'Unpaid'}</p>
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className={`inline-flex px-3 py-1 rounded-xl font-black text-[9px] uppercase tracking-widest border ${
                              order.status === 'completed' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                            }`}>
                              {order.status}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {orders.length === 0 && (
                    <div className="py-24 text-center">
                       <FileText className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                       <p className="font-black text-muted-foreground uppercase text-xs tracking-widest">No transactions recorded yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
