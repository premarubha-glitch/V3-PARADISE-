
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  ChefHat, 
  ClipboardList, 
  Package, 
  Users, 
  Settings,
  LogOut,
  Zap,
  TrendingUp,
  Receipt,
  ShoppingCart,
  Utensils
} from 'lucide-react';

const navItems = [
  { name: 'POS Ordering', href: '/dashboard/pos', icon: ShoppingCart },
  { name: 'Kitchen', href: '/dashboard/kitchen', icon: ChefHat },
  { name: 'Menu', href: '/dashboard/menu', icon: Utensils },
  { name: 'Orders', href: '/dashboard/orders', icon: ClipboardList },
  { name: 'Billing', href: '/dashboard/billing', icon: Receipt },
  { name: 'Inventory', href: '/dashboard/inventory', icon: Package },
  { name: 'Customers', href: '/dashboard/customers', icon: Users },
  { name: 'Reports', href: '/dashboard/reports', icon: TrendingUp },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-20 lg:w-64 bg-sidebar border-r border-sidebar-border h-screen flex-col sticky top-0 transition-all duration-300 overflow-hidden shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <Zap className="text-primary-foreground w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-xl text-primary hidden lg:block">V3 Paradise</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard/reports' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-all group",
                  isActive 
                    ? "bg-primary text-primary-foreground font-medium shadow-lg shadow-primary/20" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className={cn("w-6 h-6 shrink-0", isActive ? "" : "text-muted-foreground group-hover:text-primary")} />
                <span className="hidden lg:block">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border space-y-2">
          <Link
            href="/"
            className="flex items-center gap-4 px-4 py-3 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all group"
          >
            <LogOut className="w-6 h-6 shrink-0" />
            <span className="hidden lg:block">Logout</span>
          </Link>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-sidebar/80 backdrop-blur-lg border-t border-sidebar-border flex items-center justify-around px-2 z-50">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.name.split(' ')[0]}</span>
            </Link>
          );
        })}
        <Link
          href="/dashboard/settings"
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            pathname === '/dashboard/settings' ? "text-primary" : "text-muted-foreground"
          )}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase tracking-tighter">More</span>
        </Link>
      </div>
    </>
  );
}
