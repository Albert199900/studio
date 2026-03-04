'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Smartphone, Apple, ShieldCheck, Zap, Download, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

export default function DownloadPage() {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadAPK = () => {
    setIsDownloading(true);
    toast({
      title: "Upakuaji Unaanza...",
      description: "Faili la WSendy APK (12MB) linapakuliwa kwenye kifaa chako.",
    });
    
    // Katika mazingira halisi, hapa ndipo link ya APK ingewekwa
    setTimeout(() => {
      setIsDownloading(false);
      // window.location.href = 'https://yoursite.com/wsendy.apk';
    }, 3000);
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto py-8">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black tracking-tighter text-primary italic uppercase">Pakua WSendy Sasa</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
          Pata uzoefu bora zaidi wa WSendy moja kwa moja kwenye simu yako. Haraka, salama, na rahisi kutumia popote ulipo Tanzania.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="flex flex-col border-primary border-4 shadow-2xl rounded-[3rem] overflow-hidden bg-white transform hover:scale-[1.02] transition-all">
          <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
            <CardTitle className="flex items-center gap-3 text-3xl font-black">
              <Smartphone className="h-10 w-10 text-[#3DDC84]" />
              Android APK
            </CardTitle>
            <CardDescription className="font-bold text-slate-600">Kwa watumiaji wa Samsung, Infinix, Tecno, Itel na simu nyingine za Android.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-8 space-y-4">
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-base font-black text-slate-800">
                <CheckCircle2 className="h-6 w-6 text-primary" /> Inafanya kazi kuanzia Android 8.0+
              </li>
              <li className="flex items-center gap-3 text-base font-black text-slate-800">
                <CheckCircle2 className="h-6 w-6 text-primary" /> Ukubwa mdogo sana (12MB tu)
              </li>
              <li className="flex items-center gap-3 text-base font-black text-slate-800">
                <CheckCircle2 className="h-6 w-6 text-primary" /> Data saver mode (Inatumia MB kidogo)
              </li>
            </ul>
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-2xl flex gap-3 items-start">
               <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
               <p className="text-xs text-yellow-800 font-bold">Kumbuka: Ruhusu "Install from Unknown Sources" kwenye mipangilio ya simu yako baada ya kupakua.</p>
            </div>
          </CardContent>
          <CardFooter className="p-8 pt-0">
            <Button 
              onClick={handleDownloadAPK}
              className="w-full gap-3 rounded-2xl h-20 text-xl font-black shadow-2xl bg-primary hover:bg-primary/90" 
              size="lg"
              disabled={isDownloading}
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-8 w-8 animate-spin" /> Inapakua...
                </>
              ) : (
                <>
                  <Download className="h-8 w-8" /> Pakua APK Moja kwa Moja
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col border-slate-200 border shadow-xl rounded-[3rem] overflow-hidden bg-slate-50 opacity-90">
          <CardHeader className="p-8">
            <CardTitle className="flex items-center gap-3 text-2xl font-black">
              <Apple className="h-8 w-8 text-slate-400" />
              iPhone (iOS)
            </CardTitle>
            <CardDescription className="font-bold text-slate-400 italic">Inakuja hivi karibuni kwenye Apple App Store.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-8">
             <div className="bg-white/50 p-8 rounded-[2rem] text-center border border-dashed border-slate-300">
                <p className="text-sm font-black text-slate-500">Bado tunaikamilisha kwa ajili ya iOS.</p>
                <p className="text-xs text-slate-400 mt-4 leading-relaxed font-bold">
                  Tumia toleo la web kwa sasa kwa kubofya "Ongeza kwenye Skrini ya Nyumbani" kwenye kivinjari chako cha Safari.
                </p>
             </div>
          </CardContent>
          <CardFooter className="p-8 pt-0">
            <Button variant="outline" className="w-full gap-2 rounded-2xl h-14 border-2 font-bold text-slate-400" disabled>
              Coming Soon on App Store
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12">
        <div className="flex flex-col items-center text-center p-8 bg-white rounded-[2.5rem] shadow-xl border-b-8 border-primary/20">
           <Zap className="h-12 w-12 text-primary mb-4" />
           <h3 className="font-black text-lg text-slate-900">Kasi ya Ajabu</h3>
           <p className="text-xs text-slate-500 font-bold">App imeboreshwa kufanya kazi haraka hata kwenye mitandao ya vijijini (2G/3G).</p>
        </div>
        <div className="flex flex-col items-center text-center p-8 bg-white rounded-[2.5rem] shadow-xl border-b-8 border-primary/20">
           <ShieldCheck className="h-12 w-12 text-primary mb-4" />
           <h3 className="font-black text-lg text-slate-900">Salama Kabisa</h3>
           <p className="text-xs text-slate-500 font-bold">Maudhui yote yanakaguliwa na AI ya Kabonge kuhakikisha usalama wa familia yako.</p>
        </div>
        <div className="flex flex-col items-center text-center p-8 bg-white rounded-[2.5rem] shadow-xl border-b-8 border-primary/20">
           <Download className="h-12 w-12 text-primary mb-4" />
           <h3 className="font-black text-lg text-slate-900">Bure Milele</h3>
           <p className="text-xs text-slate-500 font-bold">Hakuna gharama za siri za kupakua au kutumia WSendy. Ni huduma ya kijamii.</p>
        </div>
      </div>

      <div className="text-center py-12 mt-8 border-t border-slate-100">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">
          Imeundwa kwa upendo na Kabonge General & Service © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
