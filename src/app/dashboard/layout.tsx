
import { DashboardSidebar } from '@/components/layout/DashboardSidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row bg-background min-h-screen text-foreground selection:bg-primary/20 overflow-x-hidden">
      <DashboardSidebar />
      <main className="flex-1 p-4 md:p-8 lg:p-10 overflow-auto scroll-smooth pb-24 md:pb-10">
        <div className="max-w-7xl mx-auto page-entry">
          {children}
        </div>
      </main>
    </div>
  );
}
