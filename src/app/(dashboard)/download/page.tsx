
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Smartphone, Apple, ShieldCheck, Zap, Download, CheckCircle2 } from 'lucide-react';

export default function DownloadPage() {
  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto py-8">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black tracking-tighter text-primary">Pakua WSendy Sasa</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
          Pata uzoefu bora zaidi wa WSendy moja kwa moja kwenye simu yako. Haraka, salama, na rahisi kutumia popote ulipo Tanzania.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="flex flex-col border-primary border-2 shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="bg-primary/5 p-8">
            <CardTitle className="flex items-center gap-3 text-2xl font-black">
              <Smartphone className="h-8 w-8 text-[#3DDC84]" />
              Android App (APK)
            </CardTitle>
            <CardDescription className="font-bold">Kwa watumiaji wa Samsung, Infinix, Tecno, Itel na simu nyingine za Android.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-8 space-y-4">
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm font-bold text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-primary" /> Inafanya kazi kuanzia Android 8.0+
              </li>
              <li className="flex items-center gap-3 text-sm font-bold text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-primary" /> Ukubwa mdogo sana (12MB tu)
              </li>
              <li className="flex items-center gap-3 text-sm font-bold text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-primary" /> Notifications za papo hapo za vipaji vipya
              </li>
            </ul>
          </CardContent>
          <CardFooter className="p-8 pt-0">
            <Button className="w-full gap-3 rounded-2xl h-16 text-lg font-black shadow-xl hover:scale-[1.02] transition-transform" size="lg">
              <Download className="h-6 w-6" /> Pakua APK Sasa
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col border-slate-200 border shadow-xl rounded-[2.5rem] overflow-hidden bg-slate-50 opacity-80">
          <CardHeader className="p-8">
            <CardTitle className="flex items-center gap-3 text-2xl font-black">
              <Apple className="h-8 w-8 text-slate-400" />
              iPhone App (iOS)
            </CardTitle>
            <CardDescription className="font-bold text-slate-400">Inakuja hivi karibuni kwenye Apple App Store.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-8">
             <div className="bg-white/50 p-6 rounded-2xl text-center border border-dashed border-slate-300">
                <p className="text-sm font-black text-slate-400">Bado tunaikamilisha kwa ajili ya iOS.</p>
                <p className="text-xs text-slate-400 mt-2">Tumia toleo la web kwa sasa: "Ongeza kwenye Skrini ya Nyumbani".</p>
             </div>
          </CardContent>
          <CardFooter className="p-8 pt-0">
            <Button variant="outline" className="w-full gap-2 rounded-2xl h-14 border-2 font-bold" disabled>
              Coming Soon
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
        <div className="flex flex-col items-center text-center p-6 bg-white rounded-[2rem] shadow-md border-b-4 border-primary/20">
           <Zap className="h-10 w-10 text-primary mb-3" />
           <h3 className="font-black text-slate-900">Kasi ya Ajabu</h3>
           <p className="text-xs text-slate-500 font-medium">App imeboreshwa kufanya kazi haraka hata kwenye mitandao ya vijijini.</p>
        </div>
        <div className="flex flex-col items-center text-center p-6 bg-white rounded-[2rem] shadow-md border-b-4 border-primary/20">
           <ShieldCheck className="h-10 w-10 text-primary mb-3" />
           <h3 className="font-black text-slate-900">Salama Kabisa</h3>
           <p className="text-xs text-slate-500 font-medium">Maudhui yote yanakaguliwa na AI ya Kabonge kuhakikisha usalama wako.</p>
        </div>
        <div className="flex flex-col items-center text-center p-6 bg-white rounded-[2rem] shadow-md border-b-4 border-primary/20">
           <Smartphone className="h-10 w-10 text-primary mb-3" />
           <h3 className="font-black text-slate-900">Bure Milele</h3>
           <p className="text-xs text-slate-500 font-medium">Hakuna gharama za siri za kupakua au kutumia WSendy App.</p>
        </div>
      </div>

      <div className="text-center py-10 mt-8 border-t border-slate-100">
        <p className="text-sm font-black text-slate-400 uppercase tracking-[0.3em]">
          Imeundwa kwa upendo na Kabonge General & Service
        </p>
      </div>
    </div>
  );
}
