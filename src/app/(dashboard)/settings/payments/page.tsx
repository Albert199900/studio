
'use client';

import { useState, useTransition, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Smartphone, Landmark, Save, Loader2, ArrowLeft, Wallet, ShieldCheck } from 'lucide-react';
import { updatePaymentInfoAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function PaymentSettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const userRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_profiles', user.uid);
  }, [db, user]);

  const { data: profile, isLoading } = useDoc<any>(userRef);

  const [formData, setFormData] = useState({
    mobileMoneyNumber: '',
    bankDetails: '',
    bio: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        mobileMoneyNumber: profile.mobileMoneyNumber || '',
        bankDetails: profile.bankDetails || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const data = new FormData();
    data.append('userId', user.uid);
    data.append('mobileMoneyNumber', formData.mobileMoneyNumber);
    data.append('bankDetails', formData.bankDetails);
    data.append('bio', formData.bio);

    startTransition(async () => {
      const result = await updatePaymentInfoAction(data);
      if (result.success) {
        toast({
          title: "Taarifa Zimehifadhiwa!",
          description: "Sasa marafiki zako wanaweza kukulipa kwenye namba zako sahihi.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Hitilafu Imekutokea",
          description: result.error || "Imeshindikana kuhifadhi.",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon" className="rounded-full">
           <Link href="/dashboard"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-primary leading-none">Waleti na Malipo</h1>
          <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest mt-1">Hariri namba zako za kupokelea pesa</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white overflow-hidden">
          <CardHeader className="bg-primary/5 p-8">
            <CardTitle className="flex items-center gap-3 text-xl font-black italic">
              <Wallet className="h-6 w-6 text-primary" />
              Mpangilio wa Upokeaji
            </CardTitle>
            <CardDescription className="font-bold text-slate-500">
              Weka namba za simu au benki ambazo unataka watu wakutumie pesa unapopata michango.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="mobileMoneyNumber" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Mobile Money (M-Pesa / Tigo Pesa)</Label>
              <div className="relative">
                <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                <Input 
                  id="mobileMoneyNumber"
                  name="mobileMoneyNumber"
                  placeholder="0755 050 494"
                  className="h-14 rounded-2xl border-none bg-slate-50 pl-12 font-black text-slate-800"
                  value={formData.mobileMoneyNumber}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bankDetails" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Benki (Jina na Namba ya Akaunti)</Label>
              <div className="relative">
                <Landmark className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                <Input 
                  id="bankDetails"
                  name="bankDetails"
                  placeholder="NMB: 0123456789"
                  className="h-14 rounded-2xl border-none bg-slate-50 pl-12 font-black text-slate-800"
                  value={formData.bankDetails}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Bio / Maelezo Mafupi</Label>
              <Textarea 
                id="bio"
                name="bio"
                placeholder="Andika kidogo kuhusu wewe au shukrani kwa wanaokusupport..."
                className="rounded-2xl border-none bg-slate-50 p-4 font-bold min-h-[100px]"
                value={formData.bio}
                onChange={handleInputChange}
              />
            </div>
          </CardContent>
          <CardFooter className="p-8 pt-0">
            <Button type="submit" className="w-full h-16 rounded-2xl text-lg font-black bg-primary shadow-xl" disabled={isPending}>
              {isPending ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Save className="mr-2 h-6 w-6" /> HIFADHI TAARIFA</>}
            </Button>
          </CardFooter>
        </Card>
      </form>

      <Card className="rounded-[2.5rem] border-dashed border-2 border-primary/20 bg-primary/5 p-8 text-center flex flex-col items-center gap-4">
         <ShieldCheck className="h-12 w-12 text-primary opacity-50" />
         <div className="space-y-1">
            <h4 className="font-black italic uppercase tracking-tighter text-slate-800">Usalama wa Malipo</h4>
            <p className="text-xs font-bold text-slate-500 leading-relaxed">
              WSendy haichukui namba zako za siri wala maelezo ya kibenki ya siri. Hizi taarifa ni kwa ajili ya kuonyeshwa kwa watumiaji wanaotaka kukutumia pesa kwa hiyari yao.
            </p>
         </div>
      </Card>
    </div>
  );
}
