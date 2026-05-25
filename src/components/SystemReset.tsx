
'use client';

import { useEffect } from 'react';

/**
 * SystemReset component
 * Handles a one-time cleanup of local storage data as requested by the user.
 * This ensures the prototype starts with "fresh default values" (0 revenue, no orders, etc.)
 * while preserving static menu and settings data.
 */
export function SystemReset() {
  useEffect(() => {
    // We use a versioning flag to ensure the reset only runs once per "fresh start" request.
    const RESET_VERSION = 'v2_paradise_reset';
    const hasReset = localStorage.getItem('v3p_system_reset_flag');
    
    if (hasReset !== RESET_VERSION) {
      // Keys to clear as per "Reset" requirements
      const keysToClear = [
        'gastroflow_orders',            // Active/Completed/Cancelled orders
        'gastroflow_day_summaries',     // Historical reports
        'gastroflow_today_investment',  // Today's investment value
        'v3paradise_cart'               // Current active cart (if any)
      ];
      
      keysToClear.forEach(key => localStorage.removeItem(key));
      
      // Mark as reset so it doesn't run again on every refresh
      localStorage.setItem('v3p_system_reset_flag', RESET_VERSION);
      
      // If we are on a page that might be displaying stale data, refresh.
      if (keysToClear.some(k => localStorage.getItem(k))) {
        window.location.reload();
      }
    }
  }, []);

  return null;
}
