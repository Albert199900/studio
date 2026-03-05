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
  const adInitialized = useRef<boolean>(false);

  useEffect(() => {
    // Tunahakikisha push() inaitwa mara moja tu kwa kila banner instance
    if (typeof window !== 'undefined' && window.adsbygoogle && !adInitialized.current) {
      try {
        window.adsbygoogle.push({});
        adInitialized.current = true;
      } catch (err) {
        // Tunapuuza makosa ya AdSense yanayoweza kutokea
      }
    }
  }, []);

  return (
    <Card className="flex items-center justify-center p-4 min-h-[120px] bg-white border-dashed overflow-hidden rounded-[2rem] shadow-sm my-4">
      <div className="flex flex-col items-center gap-2 w-full">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
          <div className="flex items-center gap-1">
            <div className="h-3 w-3 bg-slate-100 rounded-full flex items-center justify-center text-[8px] font-bold text-slate-400">i</div>
            <span>Matangazo ya WSendy</span>
          </div>
        </div>
        
        <div className="w-full text-center overflow-hidden">
          <ins className="adsbygoogle"
               style={{ display: 'block', width: '100%', minHeight: '90px' }}
               data-ad-client="ca-pub-6573501638833989"
               data-ad-slot="auto"
               data-ad-format="auto"
               data-full-width-responsive="true"></ins>
        </div>
        
        <p className="text-[9px] text-slate-200 italic">Kabonge G&S Advertising</p>
      </div>
    </Card>
  );
}