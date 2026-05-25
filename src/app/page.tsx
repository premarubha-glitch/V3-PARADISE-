import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChefHat, LayoutDashboard, ShoppingCart, MonitorPlay, Zap } from 'lucide-react';

export default function Home() {
  const roles = [
    { name: 'Admin', icon: LayoutDashboard, href: '/dashboard/reports', desc: 'Analytics & Growth' },
    { name: 'Waiter', icon: ShoppingCart, href: '/dashboard/pos', desc: 'Quick Ordering' },
    { name: 'Kitchen', icon: ChefHat, href: '/dashboard/kitchen', desc: 'Order Preparation' },
    { name: 'Cashier', icon: MonitorPlay, href: '/dashboard/orders', desc: 'Billing & Payouts' },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background page-entry">
      <div className="text-center mb-16 space-y-6">
        <div className="inline-flex items-center gap-3 bg-primary/10 px-6 py-2 rounded-full border border-primary/20 mb-4 animate-in fade-in slide-in-from-top-4 duration-1000">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Version 2.1 Enterprise</span>
        </div>
        <h1 className="text-7xl font-headline font-black text-white tracking-tighter sm:text-8xl">
          V3 <span className="text-primary">Paradise</span>
        </h1>
        <p className="text-muted-foreground text-xl max-w-lg mx-auto font-medium">
          Modern restaurant operations, streamlined. Tablet-optimized for peak efficiency.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-7xl px-4">
        {roles.map((role, idx) => (
          <Link key={role.name} href={role.href} className="group h-full">
            <Card className="h-full border-white/5 bg-card/40 backdrop-blur-md hover:border-primary/50 hover:bg-card/60 transition-all duration-500 hover:-translate-y-2 card-gloss group">
              <CardHeader className="text-center pt-10">
                <div className="mx-auto bg-muted/50 p-6 rounded-3xl group-hover:bg-primary/20 transition-all duration-500 group-hover:rotate-6 mb-6 border border-white/5 shadow-inner">
                  <role.icon className="w-10 h-10 text-primary transition-all duration-500 group-hover:scale-110" />
                </div>
                <CardTitle className="font-headline text-3xl font-black tracking-tight">{role.name}</CardTitle>
                <CardDescription className="text-xs uppercase font-bold tracking-widest opacity-60 mt-2">{role.desc}</CardDescription>
              </CardHeader>
              <CardContent className="text-center pb-10">
                <Button variant="outline" className="w-full rounded-2xl h-14 border-white/10 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all duration-500 font-headline font-black tracking-widest text-[10px] uppercase">
                  Launch {role.name} Terminal
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="mt-20 flex items-center gap-6 text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] opacity-40">
        <span>Tablet Ready</span>
        <div className="w-1 h-1 bg-muted rounded-full" />
        <span>Offline Sync</span>
        <div className="w-1 h-1 bg-muted rounded-full" />
        <span>V3 Paradigm</span>
      </div>
    </div>
  );
}
