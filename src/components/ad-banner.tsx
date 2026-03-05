'use client';

import { useEffect, useRef } from 'react';
import { Card } from "./ui/card";
import { Info } from "lucide-react";

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export function AdBanner() {
  const initialized = useRef(false);

  useEffect(() => {
    // Only push if not already initialized to prevent "All 'ins' elements already have ads" error
    if (typeof window !== 'undefined' && window.adsbygoogle && !initialized.current) {
      try {
        window.adsbygoogle.push({});
        initialized.current = true;
      } catch (err) {
        // We ignore initialization errors from AdSense as they are often non-fatal
      }
    }
  }, []);

  return (
    <Card className="flex items-center justify-center p-4 min-h-[100px] bg-white border-dashed overflow-hidden rounded-[2rem] shadow-sm">
      <div className="flex flex-col items-center gap-2 w-full">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
          <Info className="h-3 w-3" />
          <span>Matangazo ya WSendy</span>
        </div>
        
        {/* AdSense Ad Unit Placeholder */}
        <ins className="adsbygoogle"
             style={{ display: 'block', width: '100%' }}
             data-ad-client="ca-pub-6573501638833989"
             data-ad-slot="auto"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
        
        <p className="text-[9px] text-slate-200 italic">Kabonge G&S Advertising</p>
      </div>
    </Card>
  );
}
