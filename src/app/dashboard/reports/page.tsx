
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  ShoppingBag, 
  Sparkles, 
  AlertCircle,
  Calendar,
  Download,
  TrendingDown,
  Lock,
  History,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { smartMenuPromotionRecommendations } from '@/ai/flows/smart-menu-promotion-recommendations';
import { formatCurrency } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface DaySummary {
  date: string;
  totalOrders: number;
  revenue: number;
  investment: number;
  profit: number;
}

/**
 * ReportsPage
 * Displays real-time sales metrics, AI-driven insights, and daily closing history.
 * Default values are set to 0 to ensure a "fresh" system state.
 */
export default function ReportsPage() {
  const { toast } = useToast();
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState<{ analysis: string; recommendations: string[] } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [investment, setInvestment] = useState<number>(0);
  const [daySummaries, setDaySummaries] = useState<DaySummary[]>([]);
  const [isClosingOpen, setIsClosingOpen] = useState(false);

  // Derive dynamic chart data from historical summaries or default to zeroed entries
  const salesChartData = useMemo(() => {
    if (daySummaries.length === 0) {
      return [
        { name: 'Mon', sales: 0 },
        { name: 'Tue', sales: 0 },
        { name: 'Wed', sales: 0 },
        { name: 'Thu', sales: 0 },
        { name: 'Fri', sales: 0 },
        { name: 'Sat', sales: 0 },
        { name: 'Sun', sales: 0 },
      ];
    }
    // Take the last 7 summaries and reverse for chronological display
    return [...daySummaries].slice(0, 7).reverse().map(summary => ({
      name: summary.date.split(' ').slice(0, 1)[0], // e.g., "Mon"
      sales: summary.revenue
    }));
  }, [daySummaries]);

  const todayStats = useMemo(() => {
    if (typeof window === 'undefined' || !mounted) return { revenue: 0, orders: 0, cancellations: 0 };
    const stored = localStorage.getItem('gastroflow_orders');
    if (!stored) return { revenue: 0, orders: 0, cancellations: 0 };
    try {
      const orders = JSON.parse(stored);
      const today = new Date().toDateString();
      
      const todayOrders = orders.filter((o: any) => 
        new Date(o.createdAt).toDateString() === today
      );

      const paidOrders = todayOrders.filter((o: any) => 
        (o.status === 'Paid' || o.status === 'Completed')
      );

      const cancelledOrders = todayOrders.filter((o: any) => o.status === 'Cancelled');

      const revenue = paidOrders.reduce((sum: number, o: any) => sum + o.totalAmount, 0);
      
      return { 
        revenue, 
        orders: paidOrders.length,
        cancellations: cancelledOrders.length
      };
    } catch (e) {
      return { revenue: 0, orders: 0, cancellations: 0 };
    }
  }, [mounted]);

  const netRevenue = todayStats.revenue - investment;
  const isProfit = netRevenue >= 0;

  useEffect(() => {
    setMounted(true);
    const savedInvestment = localStorage.getItem('gastroflow_today_investment');
    if (savedInvestment) {
      setInvestment(parseFloat(savedInvestment));
    }
    const savedSummaries = localStorage.getItem('gastroflow_day_summaries');
    if (savedSummaries) {
      try {
        setDaySummaries(JSON.parse(savedSummaries));
      } catch (e) {
        setDaySummaries([]);
      }
    }
  }, []);

  const handleInvestmentChange = (val: string) => {
    const num = parseFloat(val) || 0;
    setInvestment(num);
    localStorage.setItem('gastroflow_today_investment', num.toString());
  };

  const isDayAlreadyClosed = useMemo(() => {
    const todayStr = new Date().toDateString();
    return daySummaries.some(s => s.date === todayStr);
  }, [daySummaries]);

  const handleCloseDay = () => {
    const todayStr = new Date().toDateString();
    
    if (isDayAlreadyClosed) {
      toast({
        title: "Day Already Closed",
        description: "A summary for today has already been recorded.",
        variant: "destructive"
      });
      return;
    }

    const newSummary: DaySummary = {
      date: todayStr,
      totalOrders: todayStats.orders,
      revenue: todayStats.revenue,
      investment: investment,
      profit: netRevenue
    };

    const updatedSummaries = [newSummary, ...daySummaries];
    setDaySummaries(updatedSummaries);
    localStorage.setItem('gastroflow_day_summaries', JSON.stringify(updatedSummaries));
    setIsClosingOpen(false);

    toast({
      title: "Day Closed Successfully",
      description: `Summary for ${todayStr} has been saved to history.`,
    });
  };

  const generateAiInsights = async () => {
    setAiLoading(true);
    try {
      const result = await smartMenuPromotionRecommendations({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date().toISOString()
      });
      setAiInsights(result);
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold">Reporting Hub</h1>
          <p className="text-muted-foreground">Real-time performance metrics and AI insights</p>
        </div>
        <div className="flex flex-col md:flex-row items-end md:items-center gap-4">
          <div className="space-y-1 w-full md:w-48">
            <Label htmlFor="investment" className="text-[10px] font-black uppercase tracking-widest text-primary/60">Today Investment</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-bold text-xs">₹</span>
              <Input 
                id="investment"
                type="number" 
                placeholder="0.00" 
                className="pl-7 h-10 bg-card/40 border-primary/10 rounded-xl font-bold"
                value={investment || ''}
                onChange={(e) => handleInvestmentChange(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              className={cn(
                "bg-primary text-primary-foreground font-black tracking-widest uppercase text-[10px] h-10 px-6",
                isDayAlreadyClosed && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => setIsClosingOpen(true)}
              disabled={isDayAlreadyClosed}
            >
              <Lock className="w-4 h-4 mr-2" />
              {isDayAlreadyClosed ? "Day Closed" : "Close Day"}
            </Button>
            <Button variant="outline" className="h-10">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-card/50 border-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Daily Revenue</CardTitle>
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
               <span className="text-primary font-bold text-xs">₹</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-black text-primary">
              {formatCurrency(todayStats.revenue)}
            </div>
          </CardContent>
        </Card>

        <Card className={cn(
          "bg-card/50 border-2 transition-all duration-500",
          isProfit ? "border-primary/20" : "border-destructive/20"
        )}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Net Profit/Loss</CardTitle>
            {isProfit ? (
              <TrendingUp className="w-4 h-4 text-primary" />
            ) : (
              <TrendingDown className="w-4 h-4 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-headline font-black",
              isProfit ? "text-primary" : "text-destructive"
            )}>
              {formatCurrency(netRevenue)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Completed</CardTitle>
            <ShoppingBag className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-black">{todayStats.orders}</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-destructive/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cancellations</CardTitle>
            <XCircle className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-black text-destructive/80">{todayStats.cancellations}</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stock Alerts</CardTitle>
            <AlertCircle className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-black">3 Items Low</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/30 border-primary/5">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Sales Velocity</CardTitle>
            <CardDescription className="text-xs uppercase font-bold tracking-widest opacity-60">Weekly trend analysis</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#666', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#666', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#151d1a', border: '1px solid #333', borderRadius: '12px', fontSize: '10px'}}
                  itemStyle={{color: '#20d4a1', fontWeight: 'black'}}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-primary/20 overflow-hidden flex flex-col">
          <CardHeader className="bg-primary/5 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-headline flex items-center gap-2 text-xl">
                <Sparkles className="w-5 h-5 text-primary" />
                GenAI Insights
              </CardTitle>
              <CardDescription className="text-xs uppercase font-bold tracking-widest opacity-60">Dynamic menu recommendations</CardDescription>
            </div>
            <Button 
              size="sm" 
              onClick={generateAiInsights} 
              disabled={aiLoading}
              className="bg-primary text-primary-foreground font-bold"
            >
              {aiLoading ? "Analyzing..." : "Regenerate"}
            </Button>
          </CardHeader>
          <CardContent className="pt-6 space-y-4 flex-1">
            {aiInsights ? (
              <>
                <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                  <h4 className="font-headline font-black text-primary mb-2 uppercase text-[10px] tracking-widest">Performance Analysis</h4>
                  <p className="text-xs leading-relaxed opacity-80">{aiInsights.analysis}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-headline font-black text-accent mb-2 uppercase text-[10px] tracking-widest">Growth Recommendations</h4>
                  {aiInsights.recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-3 items-start p-3 bg-muted/30 rounded-lg text-xs border-l-2 border-accent">
                      <Sparkles className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                      <span className="opacity-80 font-medium">{rec}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-primary/40" />
                </div>
                <div className="max-w-xs">
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4 opacity-40">Click to unlock AI analysis</p>
                  <Button variant="outline" onClick={generateAiInsights} disabled={aiLoading}>
                    Generate Insights
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/20 border-primary/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-xl flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              Previous Closings
            </CardTitle>
            <CardDescription className="text-xs uppercase font-bold tracking-widest opacity-60">Historical daily performance logs</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {daySummaries.length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-primary/5 rounded-[2rem] opacity-30">
              <Lock className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="font-headline font-bold">No historical closings found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-primary/10">
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Date</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Orders</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Revenue</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60">Investment</th>
                    <th className="py-4 text-[10px] font-black uppercase tracking-widest text-primary/60 text-right">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {daySummaries.map((summary, idx) => (
                    <tr key={idx} className="hover:bg-primary/5 transition-colors">
                      <td className="py-4 text-xs font-black">{summary.date}</td>
                      <td className="py-4 text-xs font-medium">{summary.totalOrders}</td>
                      <td className="py-4 text-xs font-bold">{formatCurrency(summary.revenue)}</td>
                      <td className="py-4 text-xs text-muted-foreground">{formatCurrency(summary.investment)}</td>
                      <td className={cn(
                        "py-4 text-xs font-black text-right",
                        summary.profit >= 0 ? "text-primary" : "text-destructive"
                      )}>
                        {formatCurrency(summary.profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isClosingOpen} onOpenChange={setIsClosingOpen}>
        <DialogContent className="sm:max-w-md bg-card border-primary/20 rounded-[2.5rem]">
          <DialogHeader className="space-y-4">
            <DialogTitle className="font-headline text-3xl font-black text-primary text-center">Day Closing</DialogTitle>
            <DialogDescription className="text-center font-bold uppercase text-[10px] tracking-widest opacity-60">
              Review and finalize today's figures
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                <span className="text-[9px] font-black uppercase text-primary/60 block mb-1">Total Revenue</span>
                <span className="text-xl font-headline font-black">{formatCurrency(todayStats.revenue)}</span>
              </div>
              <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                <span className="text-[9px] font-black uppercase text-primary/60 block mb-1">Total Orders</span>
                <span className="text-xl font-headline font-black">{todayStats.orders}</span>
              </div>
              <div className="bg-muted/10 p-4 rounded-2xl border border-primary/5">
                <span className="text-[9px] font-black uppercase text-muted-foreground block mb-1">Investment</span>
                <span className="text-xl font-headline font-black">{formatCurrency(investment)}</span>
              </div>
              <div className={cn(
                "p-4 rounded-2xl border",
                isProfit ? "bg-primary/10 border-primary/20" : "bg-destructive/10 border-destructive/20"
              )}>
                <span className={cn(
                  "text-[9px] font-black uppercase block mb-1",
                  isProfit ? "text-primary/60" : "text-destructive/60"
                )}>Net Profit</span>
                <span className={cn(
                  "text-xl font-headline font-black",
                  isProfit ? "text-primary" : "text-destructive"
                )}>{formatCurrency(netRevenue)}</span>
              </div>
            </div>
            
            <p className="text-center text-[10px] font-bold text-muted-foreground italic mt-4">
              Closing the day will lock today's performance record.
            </p>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-12 rounded-xl" onClick={() => setIsClosingOpen(false)}>Cancel</Button>
            <Button 
              className="h-12 rounded-xl bg-primary text-primary-foreground font-black" 
              onClick={handleCloseDay}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" /> Confirm Closing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
