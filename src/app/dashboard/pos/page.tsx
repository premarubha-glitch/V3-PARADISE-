
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { 
  Plus, 
  Minus, 
  Trash2, 
  ChefHat, 
  Receipt, 
  Search,
  Utensils,
  Package,
  Truck,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShoppingCart,
  Printer,
  Save,
  Ban,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

type OrderType = 'Dine-in' | 'Parcel' | 'Delivery';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
}

interface CartItem extends MenuItem {
  quantity: number;
  notes?: string;
}

const MENU_ITEMS: MenuItem[] = [
  { id: '1', name: 'Kal Dosai', price: 20, category: 'Dosai' },
  { id: '2', name: 'Kal Podi Dosai', price: 30, category: 'Dosai' },
  { id: '3', name: 'Nice Dosai', price: 40, category: 'Dosai' },
  { id: '4', name: 'Podi Nice Dosai', price: 50, category: 'Dosai' },
  { id: '5', name: 'Poondu Podi Nice Dosai', price: 50, category: 'Dosai' },
  { id: '6', name: 'Puthina Nice Dosai', price: 50, category: 'Dosai' },
  { id: '7', name: 'Murungaikeerai Podi Nice Dosai', price: 50, category: 'Dosai' },
  { id: '8', name: 'Verkadalai Podi Nice Dosai', price: 50, category: 'Dosai' },
  { id: '9', name: 'Onion Uthappam', price: 50, category: 'Dosai' },
  { id: '10', name: 'Rava Dosai', price: 60, category: 'Dosai' },
  { id: '11', name: 'Tomato Dosai', price: 40, category: 'Dosai' },
  { id: '12', name: 'Mudakathaan Dosai', price: 40, category: 'Dosai' },
  { id: '13', name: 'ABC Dosai', price: 50, category: 'Dosai' },
  { id: '14', name: 'Andhra Kaara Dosai', price: 50, category: 'Dosai' },
  { id: '15', name: 'Millet Dosai', price: 50, category: 'Dosai' },
  { id: '16', name: 'Roast', price: 60, category: 'Dosai' },
  { id: '17', name: 'Ghee Roast', price: 90, category: 'Dosai' },
  { id: '18', name: 'Paneer Cheese Dosai', price: 100, category: 'Dosai' },
  { id: '19', name: 'Idli (1 Pc)', price: 10, category: 'Night Special' },
  { id: '20', name: 'Kuzhipanniyaram', price: 30, category: 'Night Special' },
  { id: '21', name: 'Parupu Adai', price: 40, category: 'Night Special' },
  { id: '22', name: 'Chapathi (2 Pc)', price: 50, category: 'Night Special' },
];

const CATEGORIES = ['All', 'Dosai', 'Night Special'];

export default function POSPage() {
  const { toast } = useToast();
  const [orderType, setOrderType] = useState<OrderType>('Dine-in');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  
  const [isConfirmKitchenOpen, setIsConfirmKitchenOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    setMounted(true);
    setOrderId(`VP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`);
    const storedAvail = localStorage.getItem('v3paradise_menu_availability');
    if (storedAvail) {
      setAvailability(JSON.parse(storedAvail));
    }
  }, []);

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const addToCart = (item: MenuItem) => {
    const isAvailable = availability[item.id] !== false;
    if (!isAvailable) {
      toast({
        variant: "destructive",
        title: "Out of Stock",
        description: `${item.name} is currently unavailable.`,
      });
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === itemId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItemsCount = cart.reduce((a, b) => a + b.quantity, 0);

  const saveOrder = (status: 'Pending' | 'Paid') => {
    if (cart.length === 0) return;
    setIsSending(true);

    const newOrder = {
      id: orderId,
      orderType,
      items: cart,
      totalAmount: cartTotal,
      status: status,
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      const existing = JSON.parse(localStorage.getItem('gastroflow_orders') || '[]');
      localStorage.setItem('gastroflow_orders', JSON.stringify([...existing, newOrder]));
      
      setIsSending(false);
      setIsConfirmKitchenOpen(false);
      setIsReceiptOpen(false);
      setCart([]);
      setOrderId(`VP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`);
      
      toast({
        title: status === 'Pending' ? "Sent to Kitchen" : "Payment Successful",
        description: `Order #${newOrder.id.slice(-4)} processed.`,
      });
    }, 800);
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full pb-10">
      <div className="flex-1 space-y-6 min-w-0">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['Dine-in', 'Parcel', 'Delivery'] as OrderType[]).map((type) => (
              <Button
                key={type}
                variant={orderType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setOrderType(type)}
                className={cn(
                  "flex-1 md:flex-none rounded-xl h-10 text-[10px] font-black uppercase tracking-widest",
                  orderType === type && "shadow-lg shadow-primary/20"
                )}
              >
                {type}
              </Button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Quick Search..." 
              className="pl-12 h-12 bg-card/60 rounded-2xl border-white/5"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <ScrollArea className="w-full">
            <div className="flex space-x-2 pb-2">
              {CATEGORIES.map(cat => (
                <Button
                  key={cat}
                  variant={activeCategory === cat ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-xl px-6 h-9 font-headline font-bold text-[10px] uppercase tracking-widest",
                    activeCategory === cat ? "bg-primary" : "bg-card/40"
                  )}
                >
                  {cat}
                </Button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredItems.map(item => {
            const isAvailable = availability[item.id] !== false;
            return (
              <Card 
                key={item.id} 
                className={cn(
                  "card-gloss border-white/5 bg-card/40 hover:bg-card/60 cursor-pointer transition-all active:scale-[0.97]",
                  !isAvailable && "opacity-40 grayscale pointer-events-none"
                )}
                onClick={() => addToCart(item)}
              >
                <CardContent className="p-4 flex flex-col justify-between min-h-[140px]">
                  <div className="space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-widest text-primary/60">{item.category}</span>
                    <h3 className="font-headline font-bold text-sm leading-tight">{item.name}</h3>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-primary font-black text-xl tracking-tighter">₹{item.price}</span>
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Plus className="w-4 h-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="w-full lg:w-[400px] flex flex-col bg-card/40 border-white/5 rounded-[2rem] overflow-hidden shrink-0">
        <CardHeader className="p-6 border-b border-white/5 bg-primary/5">
          <div className="flex justify-between items-center">
            <CardTitle className="font-headline font-black text-xl tracking-tighter flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" /> Ticket
            </CardTitle>
            <Badge variant="outline" className="text-[10px] font-black">{orderType}</Badge>
          </div>
        </CardHeader>

        <ScrollArea className="flex-1">
          {cart.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground opacity-30 flex flex-col items-center gap-2">
              <ShoppingCart className="w-10 h-10" />
              <p className="text-xs font-bold uppercase">Cart Empty</p>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center group">
                  <div className="flex-1">
                    <h4 className="font-bold text-sm">{item.name}</h4>
                    <p className="text-[10px] font-bold text-primary">₹{item.price} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-muted/40 rounded-lg p-1">
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQuantity(item.id, -1)}><Minus className="w-3 h-3" /></Button>
                      <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQuantity(item.id, 1)}><Plus className="w-3 h-3" /></Button>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/40 hover:text-destructive" onClick={() => removeFromCart(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="p-6 border-t border-white/5 space-y-4 bg-muted/20">
          <div className="flex justify-between items-end">
            <span className="text-[10px] font-black uppercase text-muted-foreground">Payable</span>
            <span className="text-3xl font-headline font-black text-primary">₹{cartTotal}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" className="h-12 rounded-xl text-[10px] font-black uppercase"
              disabled={cart.length === 0}
              onClick={() => setIsConfirmKitchenOpen(true)}
            >
              Kitchen
            </Button>
            <Button 
              className="h-12 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-primary/20"
              disabled={cart.length === 0}
              onClick={() => setIsReceiptOpen(true)}
            >
              Bill
            </Button>
          </div>
        </div>
      </Card>

      {/* Confirmation Dialogs */}
      <Dialog open={isConfirmKitchenOpen} onOpenChange={setIsConfirmKitchenOpen}>
        <DialogContent className="sm:max-w-md bg-card border-white/10 rounded-[2rem]">
          <DialogHeader className="text-center pt-4">
            <DialogTitle className="font-headline text-2xl font-black">Send to Kitchen?</DialogTitle>
            <DialogDescription>Ticket #{orderId.slice(-4)} will be dispatched to preparation.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 gap-3 pt-6">
            <Button variant="outline" className="rounded-xl" onClick={() => setIsConfirmKitchenOpen(false)}>Back</Button>
            <Button className="rounded-xl shadow-lg shadow-primary/20" onClick={() => saveOrder('Pending')} disabled={isSending}>
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Dispatch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
