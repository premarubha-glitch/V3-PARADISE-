"use client";

import { Users, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <Users className="text-primary" /> Customer Directory
          </h1>
          <p className="text-muted-foreground">Manage your restaurant's guest relationships and loyalty.</p>
        </div>
        <Button className="bg-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      <Card className="bg-card/50">
        <CardContent className="pt-6">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search by name, phone or email..." className="pl-10 h-12" />
          </div>
          
          <div className="p-20 border-2 border-dashed border-muted rounded-2xl text-center text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <h3 className="text-lg font-headline font-bold mb-1">CRM Module Pending</h3>
            <p>Customer data integration with cloud storage is in progress.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
