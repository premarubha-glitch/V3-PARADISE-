
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  CreditCard, 
  Banknote, 
  Smartphone, 
  Receipt,
  Clock,
  SplitSquareVertical,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription 
} from '@/components/ui/dialog';
import { 
  RadioGroup, 
  RadioGroupItem 
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  notes: string;
}

interface GastroOrder {
  id: string;
  orderType: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Paid' | 'Cancelled';
  createdAt: string;
  cancelReason?: string;
}

const CANCEL_REASONS = [
  "Customer cancelled",
  "Item not available",
  "Wrong order",
  "Payment issue",
  "Other"
];

export default function OrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<GastroOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<GastroOrder | null>(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [isProcessing, setIsProcessing] = useState(false);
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

  const activeOrders = useMemo(() => 
    orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), 
    [orders]
  );
  
  const pastOrders = useMemo(() => 
    orders.filter(o => ['Paid', 'Completed'].includes(o.status))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), 
    [orders]
  );

  const cancelledOrders = useMemo(() => 
    orders.filter(o => o.status === 'Cancelled')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders]
  );

  const handlePayment = (order: GastroOrder) => {
    setSelectedOrder(order);
    setIsPaymentOpen(true);
  };

  const handleCancelClick = (order: GastroOrder) => {
    setSelectedOrder(order);
    setCancelReason(CANCEL_REASONS[0]);
    setIsCancelOpen(true);
  };

  const completePayment = () => {
    if (!selectedOrder) return;
    setIsProcessing(true);

    const updated = orders.map(o => o.id === selectedOrder.id ? { ...o, status: 'Paid' as const } : o);
    
    setTimeout(() => {
      setOrders(updated);
      localStorage.setItem('gastroflow_orders', JSON.stringify(updated));
      setIsProcessing(false);
      setIsPaymentOpen(false);
      setSelectedOrder(null);
      toast({
        title: "Payment Processed",
        description: "Transaction completed and order closed.",
      });
    }, 800);
  };

  const confirmCancellation = () => {
    if (!selectedOrder) return;
    setIsProcessing(true);

    const updated = orders.map(o => o.id === selectedOrder.id ? { 
      ...o, 
      status: 'Cancelled' as const, 
      cancelReason 
    } : o);

    setTimeout(() => {
      setOrders(updated);
      localStorage.setItem('gastroflow_orders', JSON.stringify(updated));
      setIsProcessing(false);
      setIsCancelOpen(false);
      setSelectedOrder(null);
      toast({
        variant: "destructive",
        title: "Order Cancelled",
        description: `Order #${selectedOrder.id.slice(-4)} has been voided.`,
      });
    }, 500);
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold">Billing Central</h1>
          <p className="text-muted-foreground">Process payments and audit transactions</p>
        </div>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-2xl border border-primary/5">
          <TabsTrigger value="active" className="rounded-xl px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Active Tickets ({activeOrders.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-xl px-6">
            History ({pastOrders.length})
          </TabsTrigger>
          <TabsTrigger value="cancelled" className="rounded-xl px-6">
            Cancelled ({cancelledOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {activeOrders.map((order) => (
              <Card key={order.id} className={cn(
                "group hover:shadow-2xl transition-all duration-300 rounded-[2rem] border-primary/5",
                order.status === 'Ready' && "ring-2 ring-accent border-accent/20"
              )}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <CardTitle className="font-headline text-2xl font-black uppercase">
                        #{order.id.slice(-4)}
                      </CardTitle>
                      <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest border-primary/20">
                        {order.orderType}
                      </Badge>
                    </div>
                    <Badge className={cn(
                      "font-black text-[9px] uppercase px-2 py-0.5 rounded-lg",
                      order.status === 'Ready' ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                    )}>
                      {order.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-2xl font-headline font-black text-primary">
                      {formatCurrency(order.totalAmount)}
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-3 border-t border-primary/5">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex justify-between text-[11px] font-medium text-muted-foreground">
                        <span>{item.quantity}x {item.name}</span>
                        <span>{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="text-[9px] text-center font-bold uppercase tracking-tighter opacity-40">
                        + {order.items.length - 3} more items
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                  <Button 
                    className="w-full bg-primary text-primary-foreground font-headline font-bold rounded-xl h-12 shadow-lg shadow-primary/10"
                    onClick={() => handlePayment(order)}
                  >
                    Pay & Print
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full text-[10px] font-black uppercase tracking-widest text-destructive/50 hover:text-destructive hover:bg-destructive/10 h-8"
                    onClick={() => handleCancelClick(order)}
                  >
                    Cancel Ticket
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          {activeOrders.length === 0 && (
            <div className="py-24 text-center border-2 border-dashed border-primary/5 rounded-[3rem] bg-card/20">
              <Receipt className="w-16 h-16 mx-auto mb-6 opacity-10 text-primary" />
              <p className="text-muted-foreground font-medium">No active billing tickets found.</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="history" className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
             {pastOrders.map((order) => (
               <Card key={order.id} className="opacity-70 grayscale-[0.5] rounded-2xl border-primary/5">
                  <CardHeader className="py-4 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      <div>
                        <CardTitle className="text-sm font-black uppercase tracking-tighter">#{order.id.slice(-4)}</CardTitle>
                        <p className="text-[9px] font-bold text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="font-headline font-black text-primary">{formatCurrency(order.totalAmount)}</span>
                  </CardHeader>
               </Card>
             ))}
          </div>
          {pastOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground opacity-30">
              <Receipt className="w-16 h-16 mb-4" />
              <p className="font-headline font-bold">Transaction History Empty</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
             {cancelledOrders.map((order) => (
               <Card key={order.id} className="bg-destructive/5 border-destructive/20 rounded-2xl">
                  <CardHeader className="py-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-destructive" />
                        <CardTitle className="text-sm font-black uppercase tracking-tighter">#{order.id.slice(-4)}</CardTitle>
                      </div>
                      <span className="font-headline font-black text-destructive/80 text-xs">{formatCurrency(order.totalAmount)}</span>
                    </div>
                    <div className="p-2 bg-destructive/10 rounded-lg border border-destructive/10">
                      <p className="text-[9px] font-black uppercase tracking-widest text-destructive/60 mb-1">Reason</p>
                      <p className="text-[10px] font-bold text-destructive">{order.cancelReason || "Not specified"}</p>
                    </div>
                    <p className="text-[9px] font-medium text-muted-foreground text-right">{new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </CardHeader>
               </Card>
             ))}
          </div>
          {cancelledOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground opacity-30">
              <AlertTriangle className="w-16 h-16 mb-4" />
              <p className="font-headline font-bold">No Cancelled Records</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Payment Dialog */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-primary/20 rounded-[2.5rem]">
          <DialogHeader>
            <DialogTitle className="font-headline text-3xl font-black text-primary text-center">Process Billing</DialogTitle>
            <DialogDescription className="text-center font-medium">
              Select payment terminal for ticket #{selectedOrder?.id.slice(-4)}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-6">
            <div className="bg-primary/5 p-8 rounded-3xl border border-primary/10 text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 block mb-2">Total Payable</span>
              <span className="text-5xl font-headline font-black tracking-tight">{selectedOrder ? formatCurrency(selectedOrder.totalAmount) : formatCurrency(0)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-24 flex-col gap-3 rounded-2xl hover:border-primary hover:bg-primary/5 border-primary/10 group" onClick={completePayment}>
                <Banknote className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                <span className="font-bold text-xs">CASH</span>
              </Button>
              <Button variant="outline" className="h-24 flex-col gap-3 rounded-2xl hover:border-primary hover:bg-primary/5 border-primary/10 group" onClick={completePayment}>
                <CreditCard className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                <span className="font-bold text-xs">CARD</span>
              </Button>
              <Button variant="outline" className="h-24 flex-col gap-3 rounded-2xl hover:border-primary hover:bg-primary/5 border-primary/10 group" onClick={completePayment}>
                <Smartphone className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                <span className="font-bold text-xs">UPI/QR</span>
              </Button>
              <Button variant="outline" className="h-24 flex-col gap-3 rounded-2xl border-primary/10 opacity-50 cursor-not-allowed">
                <SplitSquareVertical className="w-8 h-8 text-muted-foreground" />
                <span className="font-bold text-xs">SPLIT</span>
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button 
              className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-headline font-black text-lg shadow-xl shadow-primary/20"
              onClick={completePayment}
              disabled={isProcessing}
            >
              {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : "COMPLETE & PRINT"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancellation Dialog */}
      <Dialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
        <DialogContent className="sm:max-w-[400px] bg-card border-destructive/20 rounded-[2.5rem]">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl font-black text-destructive text-center">Void Order</DialogTitle>
            <DialogDescription className="text-center font-medium">
              Please specify the reason for cancelling ticket #{selectedOrder?.id.slice(-4)}
            </DialogDescription>
          </DialogHeader>

          <div className="py-6 px-2">
            <RadioGroup value={cancelReason} onValueChange={setCancelReason} className="space-y-3">
              {CANCEL_REASONS.map((reason) => (
                <div key={reason} className="flex items-center space-x-3 p-3 rounded-xl border border-destructive/5 hover:bg-destructive/5 transition-colors cursor-pointer" onClick={() => setCancelReason(reason)}>
                  <RadioGroupItem value={reason} id={reason} className="border-destructive text-destructive" />
                  <Label htmlFor={reason} className="font-bold text-sm flex-1 cursor-pointer">{reason}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-12 rounded-xl" onClick={() => setIsCancelOpen(false)}>Back</Button>
            <Button 
              className="h-12 rounded-xl bg-destructive text-destructive-foreground font-headline font-black hover:bg-destructive/90"
              onClick={confirmCancellation}
              disabled={isProcessing}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "VOID ORDER"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
