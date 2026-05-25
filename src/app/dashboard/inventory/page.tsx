
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { 
  Package, 
  Plus, 
  ArrowDownToLine, 
  RefreshCcw,
  Search,
  Filter
} from 'lucide-react';
import { Input } from '@/components/ui/input';

const initialInventory = [
  { id: '1', name: 'Chicken Breast', category: 'Proteins', stock: 12, unit: 'kg', threshold: 5, status: 'Healthy' },
  { id: '2', name: 'Fresh Paneer', category: 'Dairy', stock: 3, unit: 'kg', threshold: 4, status: 'Low Stock' },
  { id: '3', name: 'Basmati Rice', category: 'Grains', stock: 45, unit: 'kg', threshold: 10, status: 'Healthy' },
  { id: '4', name: 'Olive Oil', category: 'Oils', stock: 2, unit: 'L', threshold: 3, status: 'Low Stock' },
  { id: '5', name: 'Tomato Puree', category: 'Vegetables', stock: 0.5, unit: 'kg', threshold: 2, status: 'Out of Stock' },
  { id: '6', name: 'Garlic Powder', category: 'Spices', stock: 5, unit: 'kg', threshold: 1, status: 'Healthy' },
];

export default function InventoryPage() {
  const [items] = useState(initialInventory);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Healthy': return <Badge className="bg-accent/20 text-accent border-accent/20">In Stock</Badge>;
      case 'Low Stock': return <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/20">Reorder Soon</Badge>;
      case 'Out of Stock': return <Badge variant="destructive">Critical</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <Package className="text-primary" /> Inventory Tracker
          </h1>
          <p className="text-muted-foreground">Manage ingredients and stock levels</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline">
            <RefreshCcw className="w-4 h-4 mr-2" />
            Sync Storage
          </Button>
          <Button className="bg-primary text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Add Stock
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-sm font-headline uppercase tracking-wider text-muted-foreground">Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search item..." className="pl-10" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Categories</label>
              <div className="grid grid-cols-1 gap-1">
                {['All', 'Proteins', 'Dairy', 'Grains', 'Vegetables', 'Oils'].map(cat => (
                  <Button key={cat} variant="ghost" size="sm" className="justify-start text-xs h-8 hover:bg-primary/10 hover:text-primary">
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader className="pb-0">
            <div className="flex justify-between items-center">
              <CardTitle className="font-headline">Stock List</CardTitle>
              <Button variant="ghost" size="sm">
                <Filter className="w-4 h-4 mr-2" /> Sort
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-muted">
                  <TableHead className="font-headline">Ingredient</TableHead>
                  <TableHead className="font-headline">Category</TableHead>
                  <TableHead className="font-headline">Current Stock</TableHead>
                  <TableHead className="font-headline">Status</TableHead>
                  <TableHead className="font-headline text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className="border-muted hover:bg-muted/30">
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{item.category}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <div className="flex justify-between text-[10px] font-bold">
                          <span>{item.stock} {item.unit}</span>
                          <span className="text-muted-foreground">Min {item.threshold} {item.unit}</span>
                        </div>
                        <Progress 
                          value={Math.min((item.stock / (item.threshold * 2)) * 100, 100)} 
                          className="h-1.5" 
                        />
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                        <Plus className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                        <ArrowDownToLine className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
