"use client";

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  Clock, 
  ChefHat, 
  Timer, 
  Flame,
  CheckCheck,
  Trophy,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  notes?: string;
}

interface KDSOrder {
  id: string;
  orderType: string;
  items: OrderItem[];
  status: 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Paid';
  createdAt: string;
  orderNumber?: number;
}

function OrderPrepTimer({ startTime }: { startTime: string }) {
  const [elapsed, setElapsed] = useState<number>(0);

  useEffect(() => {
    const calculate = () => {
      const start = new Date(startTime).getTime();
      const now = Date.now();
      setElapsed(Math.floor((now - start) / (1000 * 60)));
    };
    calculate();
    const interval = setInterval(calculate, 30000);
    return () => clearInterval(interval);
  }, [startTime]);

  const colorClass = elapsed > 20 ? "text-destructive" : elapsed > 10 ? "text-orange-500" : "text-primary";

  return (
    <div className={cn("flex items-center gap-1.5 font-headline font-black text-xl tracking-tighter", colorClass)}>
      {elapsed > 15 && <AlertTriangle className="w-4 h-4 animate-pulse" />}
      <Timer className="w-4 h-4" />
      {elapsed}m
    </div>
  );
}

export default function KitchenPage() {
  const [orders, setOrders] = useState<KDSOrder[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchOrders = () => {
      const stored = localStorage.getItem('gastroflow_orders');
      if (stored) {
        try {
          setOrders(JSON.parse(stored));
        } catch (e) {}
      }
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const activeQueue = useMemo(() => 
    orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [orders]
  );

  const completedCount = useMemo(() => 
    orders.filter(o => o.status === 'Completed' || o.status === 'Paid').length,
    [orders]
  );

  const updateStatus = (orderId: string, nextStatus: KDSOrder['status']) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: nextStatus } : o);
    setOrders(updated);
    localStorage.setItem('gastroflow_orders', JSON.stringify(updated));
  };

  const getStatusConfig = (status: KDSOrder['status']) => {
    switch (status) {
      case 'Pending': return { color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', icon: Clock, label: 'Pending' };
      case 'Preparing': return { color: 'bg-orange-500/10 text-orange-500 border-orange-500/20', icon: Flame, label: 'Cooking' };
      case 'Ready': return { color: 'bg-accent/10 text-accent border-accent/20', icon: CheckCircle2, label: 'Ready' };
      default: return { color: 'bg-muted text-muted-foreground', icon: Clock, label: status };
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-10 page-entry pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-headline font-black flex items-center gap-4 tracking-tighter">
            <ChefHat className="text-primary w-10 h-10" /> Kitchen Display
          </h1>
          <p className="text-muted-foreground font-medium">Real-time prep queue for V3 Paradise</p>
        </div>
        <div className="flex gap-4">
          <Badge variant="outline" className="h-16 px-8 flex items-center gap-4 border-white/5 bg-card/60 rounded-3xl shadow-xl">
            <div className="flex flex-col items-start">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40">Queue</span>
              <span className="text-primary font-black text-2xl tracking-tighter">{activeQueue.length} Tickets</span>
            </div>
          </Badge>
          <Badge variant="outline" className="h-16 px-8 flex items-center gap-4 border-accent/10 bg-accent/5 rounded-3xl shadow-xl">
            <Trophy className="w-6 h-6 text-accent opacity-50" />
            <div className="flex flex-col items-start">
              <span className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40">Completed</span>
              <span className="text-accent font-black text-2xl tracking-tighter">{completedCount} Today</span>
            </div>
          </Badge>
        </div>
      </div>

      {activeQueue.length === 0 ? (
        <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[4rem] bg-card/20 backdrop-blur-sm animate-in fade-in duration-700">
          <div className="w-32 h-32 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-8 border border-primary/10">
            <CheckCheck className="w-16 h-16 text-primary/20" />
          </div>
          <h3 className="text-3xl font-headline font-black tracking-tight mb-2">Kitchen Clear</h3>
          <p className="text-muted-foreground font-medium max-w-xs mx-auto">All orders are served. Take a breather!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8 items-start">
          {activeQueue.map((order) => {
            const config = getStatusConfig(order.status);
            const StatusIcon = config.icon;
            
            return (
              <Card key={order.id} className={cn(
                "border-t-0 shadow-2xl transition-all duration-500 overflow-hidden rounded-[2.5rem] card-gloss bg-card/60 backdrop-blur-md animate-in slide-in-from-bottom-5",
                order.status === 'Ready' && "ring-2 ring-accent shadow-accent/10"
              )}>
                <div className={cn(
                  "h-2 w-full",
                  order.status === 'Pending' ? "bg-yellow-500" : 
                  order.status === 'Preparing' ? "bg-orange-500" : "bg-accent"
                )} />
                <CardHeader className="pb-4 pt-6 px-8 bg-muted/20">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <CardTitle className="font-headline text-4xl font-black tracking-tighter">
                        #{order.id.slice(-4).toUpperCase()}
                      </CardTitle>
                      <div className="flex items-center gap-3">
                         <Badge className={cn("text-[9px] font-black uppercase tracking-widest h-6 px-3 rounded-lg", config.color)}>
                            <StatusIcon className="w-3 h-3 mr-1.5" />
                            {config.label}
                         </Badge>
                         <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{order.orderType}</span>
                      </div>
                    </div>
                    <OrderPrepTimer startTime={order.createdAt} />
                  </div>
                </CardHeader>
                <CardContent className="p-8 pt-6 space-y-8">
                  <div className="space-y-5">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-4 items-start">
                        <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary text-lg border border-primary/5">
                          {item.quantity}
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="font-headline font-bold text-xl leading-tight tracking-tight">{item.name}</p>
                          {item.notes && (
                            <div className="flex items-center gap-2 text-[11px] text-orange-500 font-black uppercase tracking-tight bg-orange-500/5 px-2 py-0.5 rounded-lg border border-orange-500/10">
                              <AlertTriangle className="w-3 h-3" />
                              Note: {item.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-8 border-t border-white/5 space-y-3">
                    {order.status === 'Pending' && (
                      <Button 
                        className="w-full h-16 rounded-[1.25rem] bg-orange-500 hover:bg-orange-600 text-white font-headline font-black uppercase tracking-[0.2em] text-[10px] gap-3 shadow-xl shadow-orange-500/20"
                        onClick={() => updateStatus(order.id, 'Preparing')}
                      >
                        <Flame className="w-5 h-5" /> Start Cooking
                      </Button>
                    )}
                    {order.status === 'Preparing' && (
                      <Button 
                        className="w-full h-16 rounded-[1.25rem] bg-accent hover:bg-accent/90 text-accent-foreground font-headline font-black uppercase tracking-[0.2em] text-[10px] gap-3 shadow-xl shadow-accent/20"
                        onClick={() => updateStatus(order.id, 'Ready')}
                      >
                        <CheckCircle2 className="w-5 h-5" /> Dish Ready
                      </Button>
                    )}
                    {order.status === 'Ready' && (
                      <Button 
                        className="w-full h-16 rounded-[1.25rem] bg-primary text-primary-foreground font-headline font-black uppercase tracking-[0.2em] text-[10px] gap-3 shadow-xl shadow-primary/20"
                        onClick={() => updateStatus(order.id, 'Completed')}
                      >
                        <CheckCheck className="w-5 h-5" /> Order Served
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
