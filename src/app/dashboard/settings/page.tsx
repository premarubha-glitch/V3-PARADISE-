"use client";

import { useState, useRef } from 'react';
import { 
  Settings as SettingsIcon, 
  Download, 
  Upload, 
  Trash2, 
  Database,
  ShieldCheck,
  AlertCircle,
  FileJson,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const STORAGE_KEYS = [
  'gastroflow_orders',
  'gastroflow_day_summaries',
  'gastroflow_today_investment',
  'v3paradise_menu_availability'
];

export default function SettingsPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    try {
      const backupData: Record<string, any> = {};
      
      STORAGE_KEYS.forEach(key => {
        const val = localStorage.getItem(key);
        backupData[key] = val ? JSON.parse(val) : null;
      });

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      
      link.href = url;
      link.download = `v3-paradise-backup-${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export Successful",
        description: "Your system backup has been downloaded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "Could not create backup file.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        // Basic validation: Check if at least one of our expected keys exists in the object
        const hasRequiredKeys = STORAGE_KEYS.some(key => key in data);
        if (!hasRequiredKeys) {
          throw new Error("Invalid backup format");
        }

        // Apply data
        Object.entries(data).forEach(([key, value]) => {
          if (STORAGE_KEYS.includes(key)) {
            if (value === null) {
              localStorage.removeItem(key);
            } else {
              localStorage.setItem(key, JSON.stringify(value));
            }
          }
        });

        toast({
          title: "Restore Successful",
          description: "System data has been updated. Refreshing the dashboard...",
        });

        setTimeout(() => window.location.reload(), 1500);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: "The file is invalid or corrupted. Please use a valid V3 Paradise backup file.",
        });
      }
    };
    reader.readAsText(file);
    // Reset input to allow re-uploading same file if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearData = () => {
    STORAGE_KEYS.forEach(key => localStorage.removeItem(key));
    toast({
      title: "Data Cleared",
      description: "All local records have been removed. The system is now reset.",
    });
    setTimeout(() => window.location.reload(), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold flex items-center gap-3">
            <SettingsIcon className="text-primary" /> System Settings
          </h1>
          <p className="text-muted-foreground">Manage your V3 Paradise POS data and configuration.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card/40 border-primary/10 rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-primary/5 pb-6">
            <div className="flex items-center gap-3">
              <Database className="text-primary w-5 h-5" />
              <div>
                <CardTitle className="font-headline text-xl">Data Backup & Restore</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest opacity-60">Maintain your records locally</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-muted/20 border border-primary/5 space-y-2">
                <div className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Secure Local Backup</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Generate a portable JSON file containing all orders, reports, and menu settings. You can use this file to restore your data on this or another device.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="w-full h-12 bg-primary text-primary-foreground font-headline font-bold rounded-xl gap-2 shadow-lg shadow-primary/10"
                >
                  <Download className="w-4 h-4" /> {isExporting ? 'Exporting...' : 'Export JSON'}
                </Button>
                
                <div className="relative">
                  <input 
                    type="file" 
                    accept=".json" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleImport}
                  />
                  <Button 
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-12 border-primary/20 hover:bg-primary/5 font-headline font-bold rounded-xl gap-2"
                  >
                    <Upload className="w-4 h-4" /> Import Backup
                  </Button>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-primary/5">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="w-full text-destructive/60 hover:text-destructive hover:bg-destructive/10 text-[10px] font-black uppercase tracking-widest gap-2">
                    <Trash2 className="w-4 h-4" /> Factory Reset (Clear All Data)
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-destructive/20 rounded-[2rem]">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-headline text-2xl font-black text-destructive">Wipe All Records?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action is permanent. It will delete all orders, historical reports, daily closings, and menu availability settings. Please ensure you have exported a backup first if you wish to keep this data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="gap-2">
                    <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl">
                      Confirm Wipe
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/40 border-primary/10 rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-muted/10 pb-6">
            <div className="flex items-center gap-3">
              <FileJson className="text-muted-foreground w-5 h-5" />
              <div>
                <CardTitle className="font-headline text-xl">System Info</CardTitle>
                <CardDescription className="text-[10px] font-bold uppercase tracking-widest opacity-60">Application Version</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-10 pb-10 text-center space-y-6">
             <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-primary/20">
                <SettingsIcon className="w-8 h-8 text-primary animate-[spin_8s_linear_infinite]" />
             </div>
             <div className="max-w-[200px] mx-auto space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary">V3 Paradise POS v2.1</p>
                <p className="text-[11px] text-muted-foreground">All data is currently stored in your browser's local storage for maximum privacy and offline availability.</p>
             </div>
             <Button variant="ghost" size="sm" onClick={() => window.location.reload()} className="text-[10px] font-bold uppercase tracking-tighter opacity-60 hover:opacity-100">
               <RefreshCw className="w-3 h-3 mr-2" /> Hard Refresh System
             </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
