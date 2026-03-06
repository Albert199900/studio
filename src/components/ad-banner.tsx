'use client';

import { useEffect, useRef, useState } from 'react';
import { Card } from "./ui/card";

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export function AdBanner() {
  const [adLoaded, setAdLoaded] = useState(false);
  const adInited = useRef<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on the client and ensure Adsense is loaded
    if (typeof window !== 'undefined' && !adInited.current && containerRef.current) {
      try {
        const timer = setTimeout(() => {
          if (!adInited.current && window.adsbygoogle) {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            adInited.current = true;
            setAdLoaded(true);
          }
        }, 1500); // Give it a bit more time to ensure script is ready
        return () => clearTimeout(timer);
      } catch (err) {
        // Silently ignore script loading errors
      }
    }
  }, []);

  return (
    <Card className="flex items-center justify-center p-4 min-h-[120px] bg-white border-dashed overflow-hidden rounded-[2rem] shadow-sm my-4 border-primary/10">
      <div className="flex flex-col items-center gap-2 w-full" ref={containerRef}>
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
          <div className="flex items-center gap-1">
            <div className="h-3 w-3 bg-slate-100 rounded-full flex items-center justify-center text-[8px] font-bold text-slate-400">i</div>
            <span>Matangazo ya WSendy (AdSense/AdMob)</span>
          </div>
        </div>
        
        <div className="w-full text-center overflow-hidden flex justify-center">
          <ins className="adsbygoogle"
               style={{ display: 'block', width: '100%', minHeight: '90px' }}
               data-ad-client="ca-pub-6800195132094494"
               data-ad-slot="8793445698"
               data-ad-format="auto"
               data-full-width-responsive="true"></ins>
        </div>
        
        {!adLoaded && <p className="text-[8px] text-slate-200 animate-pulse">Inatafuta matangazo yanayokufaa...</p>}
        <p className="text-[9px] text-slate-200 italic uppercase font-black tracking-tighter">Kabonge G&S Advertising</p>
      </div>
    </Card>
  );
}
