"use client";

import { useState, useEffect } from 'react';
import { Utensils, Search, Filter, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatCurrency } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const MENU_ITEMS = [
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

export default function MenuManagementPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [availability, setAvailability] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('v3paradise_menu_availability');
    if (stored) {
      setAvailability(JSON.parse(stored));
    } else {
      // Default all to available
      const initial: Record<string, boolean> = {};
      MENU_ITEMS.forEach(item => initial[item.id] = true);
      setAvailability(initial);
      localStorage.setItem('v3paradise_menu_availability', JSON.stringify(initial));
    }
  }, []);

  const toggleAvailability = (id: string) => {
    const updated = { ...availability, [id]: !availability[id] };
    setAvailability(updated);
    localStorage.setItem('v3paradise_menu_availability', JSON.stringify(updated));
    
    toast({
      title: "Menu Updated",
      description: `Item status has been synchronized with POS terminal.`,
      duration: 2000,
    });
  };

  const filteredItems = MENU_ITEMS.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <Utensils className="text-primary" /> Menu Management
          </h1>
          <p className="text-muted-foreground">Control item availability and stock status across the restaurant.</p>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <Input 
            placeholder="Search dish or category..." 
            className="pl-10 h-12 bg-card/40 border-primary/10 rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card className="bg-card/20 border-primary/5">
        <CardHeader>
          <CardTitle className="font-headline text-xl">Dish Availability Terminal</CardTitle>
          <CardDescription className="text-[10px] font-black uppercase tracking-widest opacity-60">
            Toggling off an item will hide it from the POS ordering screen
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const isAvailable = availability[item.id] !== false;
              return (
                <div 
                  key={item.id} 
                  className={cn(
                    "p-4 rounded-2xl border transition-all flex items-center justify-between gap-4",
                    isAvailable ? "bg-primary/5 border-primary/10" : "bg-muted/10 border-destructive/20 opacity-80"
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-headline font-bold">{item.name}</h4>
                      {isAvailable ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-destructive" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40">{item.category}</span>
                      <span className="text-[10px] font-bold text-primary">{formatCurrency(item.price)}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-center gap-2">
                    <Switch 
                      checked={isAvailable} 
                      onCheckedChange={() => toggleAvailability(item.id)}
                      className="data-[state=checked]:bg-primary"
                    />
                    <Badge variant={isAvailable ? "outline" : "destructive"} className="text-[8px] font-black px-1.5 py-0">
                      {isAvailable ? "ACTIVE" : "OUT OF STOCK"}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
