"use client";

import { useState, useEffect, useMemo } from 'react';
import { 
  Receipt, 
  Search, 
  Printer, 
  Eye, 
  Calendar, 
  TrendingUp, 
  ArrowUpRight,
  Filter,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/currency';
import { cn } from '@/lib/utils';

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
  status: 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Paid';
  createdAt: string;
}

type DateFilter = 'all' | 'today' | 'week' | 'month';

export default function BillingPage() {
  const [orders, setOrders] = useState<GastroOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [selectedOrder, setSelectedOrder] = useState<GastroOrder | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchOrders = () => {
      const stored = localStorage.getItem('gastroflow_orders');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Only show completed or paid orders in Sales History
          setOrders(parsed.filter((o: GastroOrder) => ['Paid', 'Completed'].includes(o.status)));
        } catch (e) {}
      }
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const orderDate = new Date(order.createdAt);
      const now = new Date();
      
      let matchesDate = true;
      if (dateFilter === 'today') {
        matchesDate = orderDate.toDateString() === now.toDateString();
      } else if (dateFilter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = orderDate >= weekAgo;
      } else if (dateFilter === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        matchesDate = orderDate >= monthAgo;
      }

      return matchesSearch && matchesDate;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, searchQuery, dateFilter]);

  const stats = useMemo(() => {
    const totalSales = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const count = filteredOrders.length;
    const avg = count > 0 ? totalSales / count : 0;
    return { totalSales, count, avg };
  }, [filteredOrders]);

  const handleViewReceipt = (order: GastroOrder) => {
    setSelectedOrder(order);
    setIsReceiptOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <Receipt className="text-primary" /> Sales History
          </h1>
          <p className="text-muted-foreground">Audit logs and financial transaction history.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/40 border-primary/10">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-primary/60 mb-1">Total Sales ({dateFilter})</p>
                <h3 className="text-3xl font-headline font-black text-primary">{formatCurrency(stats.totalSales)}</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <TrendingUp className="text-primary w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/40 border-primary/10">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-primary/60 mb-1">Orders Count</p>
                <h3 className="text-3xl font-headline font-black">{stats.count}</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <Receipt className="text-muted-foreground w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/40 border-primary/10">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-primary/60 mb-1">Avg. Order Value</p>
                <h3 className="text-3xl font-headline font-black">{formatCurrency(stats.avg)}</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <ArrowUpRight className="text-muted-foreground w-5 h-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/20 border-primary/5">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between md:items-center">
            <CardTitle className="font-headline">Audit Ledger</CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search ID..." 
                  className="pl-10 h-10 bg-muted/20 border-primary/10" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex bg-muted/30 p-1 rounded-xl border border-primary/5">
                {(['today', 'week', 'month', 'all'] as const).map((f) => (
                  <Button
                    key={f}
                    variant={dateFilter === f ? "default" : "ghost"}
                    size="sm"
                    className={cn(
                      "h-8 px-4 text-[9px] font-black uppercase tracking-widest",
                      dateFilter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    )}
                    onClick={() => setDateFilter(f)}
                  >
                    {f}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-primary/5 rounded-3xl opacity-40">
              <Receipt className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="font-headline font-bold">No matching records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-primary/10">
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Order ID</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Date & Time</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Type</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Items</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Total</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="group hover:bg-primary/5 transition-colors">
                      <td className="py-4 font-black text-xs">#{order.id.toUpperCase()}</td>
                      <td className="py-4 text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()} • {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-4">
                        <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-tighter border-primary/20">
                          {order.orderType}
                        </Badge>
                      </td>
                      <td className="py-4 text-xs">
                        {order.items.length} items
                      </td>
                      <td className="py-4 font-headline font-black text-primary">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="py-4 text-right space-x-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-primary/20"
                          onClick={() => handleViewReceipt(order)}
                        >
                          <Eye className="w-4 h-4 text-primary" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-primary/20"
                          onClick={() => handleViewReceipt(order)}
                        >
                          <Printer className="w-4 h-4 text-primary" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Receipt Reprint Dialog */}
      <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
        <DialogContent className="sm:max-w-md bg-white text-black p-0 overflow-hidden rounded-[1.5rem] border-none">
          <DialogHeader className="p-6 border-b border-dashed border-gray-200">
            <DialogTitle className="font-headline text-center text-3xl font-black tracking-tight text-black">V3 PARADISE</DialogTitle>
            <DialogDescription className="text-center text-xs font-bold uppercase tracking-widest opacity-60">
              DUPLICATE RECEIPT
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-8 font-mono text-[12px] space-y-4 print:p-0">
            <div className="flex justify-between border-b border-dashed pb-2">
              <div className="space-y-1">
                <p>Order: <span className="font-black">#{selectedOrder?.id}</span></p>
                <p>Type: <span className="font-black uppercase">{selectedOrder?.orderType}</span></p>
              </div>
              <div className="text-right space-y-1">
                <p>{selectedOrder && new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                <p>{selectedOrder && new Date(selectedOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_40px_80px] font-black border-b border-gray-100 pb-1 uppercase text-[10px] tracking-wider">
                <span>Item</span>
                <span className="text-center">Qty</span>
                <span className="text-right">Total</span>
              </div>
              {selectedOrder?.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_40px_80px] py-1 items-start">
                  <div className="flex flex-col">
                    <span className="font-bold">{item.name}</span>
                    <span className="text-[10px] opacity-60">{formatCurrency(item.price)} each</span>
                  </div>
                  <span className="text-center font-bold">x{item.quantity}</span>
                  <span className="text-right font-black">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t-2 border-dashed pt-4 space-y-2">
              <div className="flex justify-between text-lg font-black tracking-tighter">
                <span>TOTAL PAID</span>
                <span>{selectedOrder ? formatCurrency(selectedOrder.totalAmount) : formatCurrency(0)}</span>
              </div>
              <p className="text-center text-[10px] opacity-40 italic mt-6">
                Duplicate Copy • Thank you!
              </p>
            </div>
          </div>

          <DialogFooter className="p-6 bg-gray-50 flex flex-col sm:flex-row gap-2 border-t">
            <Button variant="outline" className="w-full bg-white text-black border-gray-300" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" /> Reprint Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
