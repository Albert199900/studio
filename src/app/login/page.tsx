'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageCircle, Loader2, Phone, Mail, Facebook, PlayCircle, Eye, ShieldCheck, ArrowLeft, Download, Timer } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  FacebookAuthProvider,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { mockPosts } from '@/lib/data';

export default function LoginPage() {
  const auth = useAuth();
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [showOtp, setShowOtp] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user && !authLoading) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  // Handle countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const setupRecaptcha = () => {
    if (!auth || !recaptchaContainerRef.current) return;
    try {
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
      }
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, { 
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA solved');
        }
      });
      (window as any).recaptchaVerifier = verifier;
      return verifier;
    } catch (e) {
      console.error('reCAPTCHA Setup Error:', e);
      return null;
    }
  };

  const formatPhoneForFirebase = (phone: string) => {
    let cleaned = phone.trim().replace(/\D/g, '');
    // Kama inaanza na 0, tunaitoa na kuweka +255
    if (cleaned.startsWith('0')) {
      return `+255${cleaned.substring(1)}`;
    }
    // Kama ina urefu wa 9 (mfano 755...), tunaongeza +255
    if (cleaned.length === 9) {
      return `+255${cleaned}`;
    }
    // Kama inaanza na 255 tayari
    if (cleaned.startsWith('255') && cleaned.length >= 12) {
      return `+${cleaned}`;
    }
    return `+${cleaned}`;
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    const formattedPhone = formatPhoneForFirebase(phoneNumber);
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) {
        throw new Error('Haikuweza kuanzisha mfumo wa usalama (reCAPTCHA).');
      }
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      setTimer(40); // Anza kuhesabu sekunde 40
      toast({ title: 'OTP Imetumwa', description: `Namba ya siri imetumwa kwa ${formattedPhone}` });
    } catch (error: any) {
      console.error('Phone Auth Error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Hitilafu ya Simu', 
        description: 'Hakikisha API Key ni sahihi na namba imekubaliwa na Firebase.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setLoading(true);
    try {
      await confirmationResult.confirm(verificationCode);
      toast({ title: 'Karibu WSendy!', description: 'Umeingia kwa namba ya simu.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'OTP Sio Sahihi', description: 'Namba uliyoweka haina usahihi. Jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Google login imeshindikana.' });
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new FacebookAuthProvider();
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Facebook login imeshindikana.' });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-white"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#F0F2F5]">
      <div ref={recaptchaContainerRef} className="hidden" />
      
      <div className="hidden lg:flex lg:w-1/2 flex-col p-12 justify-center items-center bg-primary overflow-hidden relative">
        <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/bg/1000/1000')] bg-cover"></div>
        <div className="z-10 w-full max-w-xl space-y-8 text-white">
          <div className="flex items-center gap-4 mb-8">
             <div className="p-6 bg-white rounded-[2.5rem] shadow-2xl">
               <MessageCircle className="h-16 w-16 text-primary" />
             </div>
             <div className="flex flex-col">
                <h2 className="text-7xl font-black tracking-tighter leading-none">WSendy</h2>
                <span className="text-primary-foreground/90 font-bold tracking-[0.3em] text-xs mt-2 uppercase">Kabonge General & Service</span>
             </div>
          </div>
          <h3 className="text-4xl font-black leading-tight">Gundua Vipaji Vipya Kila Dakika!</h3>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="flex justify-between items-center mb-6">
            <Button asChild variant="ghost" className="hover:bg-slate-200 rounded-full font-bold">
              <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Rudi kwenye Feed</Link>
            </Button>
            <Button asChild variant="outline" className="border-primary text-primary rounded-full font-bold">
              <Link href="/download"><Download className="mr-2 h-4 w-4" /> Pakua App</Link>
            </Button>
          </div>
          
          <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
            <CardHeader className="space-y-2 text-center pb-8 pt-12 px-10">
              <CardTitle className="text-3xl font-bold text-slate-900">Karibu Tena</CardTitle>
              <CardDescription>Ingia uendelee kufurahia vipaji.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-10 pt-0">
              <div className="grid grid-cols-1 gap-4">
                <Button variant="outline" className="font-black border-2 h-14 rounded-2xl" onClick={handleGoogleLogin} disabled={loading}>Gmail</Button>
                <Button variant="outline" className="font-black border-2 h-14 bg-[#1877F2] text-white rounded-2xl" onClick={handleFacebookLogin} disabled={loading}>Facebook</Button>
              </div>

              <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div><div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4">Au tumia simu</div></div>

              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber" className="text-xs font-bold text-slate-500 uppercase ml-2">Namba ya Simu</Label>
                    <Input id="phoneNumber" type="tel" placeholder="0755 050 494" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    <p className="text-[10px] text-slate-400 font-bold ml-2">Andika namba yako (mfano 07... au 06...)</p>
                  </div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Pata OTP</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-2">
                       <Label htmlFor="otp" className="text-xs font-bold text-slate-500 uppercase">Weka OTP hapa</Label>
                       {timer > 0 && (
                         <div className="flex items-center gap-1 text-[10px] font-black text-primary animate-pulse">
                           <Timer className="h-3 w-3" /> {timer}s
                         </div>
                       )}
                    </div>
                    <Input id="otp" type="text" placeholder="XXXXXX" className="bg-slate-50 border-none h-16 rounded-2xl text-center font-black tracking-[1em] text-2xl px-6 focus:ring-2 focus:ring-primary shadow-sm" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Thibitisha OTP</Button>
                  <div className="flex flex-col gap-2">
                    <Button variant="link" className="w-full text-xs font-bold text-slate-400" onClick={() => setShowOtp(false)}>Badilisha Namba</Button>
                    {timer === 0 && (
                      <Button variant="outline" className="w-full text-xs font-black rounded-xl border-dashed" onClick={handlePhoneSubmit} disabled={loading}>Tuma tena OTP</Button>
                    )}
                  </div>
                </form>
              )}

              <div className="text-center text-sm pt-4">
                <span className="text-slate-500 font-bold">Hujasajiliwa bado? </span>
                <Link href="/register" className="font-black text-primary hover:underline">Jisajili Bure Sasa</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
