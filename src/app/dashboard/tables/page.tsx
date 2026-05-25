"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TablesRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/pos');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-full text-muted-foreground">
      Redirecting to POS Ordering...
    </div>
  );
}
