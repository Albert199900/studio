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
import { MessageCircle, Loader2, ArrowLeft, Download, Timer } from 'lucide-react';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const auth = useAuth();
  const db = useFirestore();
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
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
    if (!auth || !recaptchaContainerRef.current) return null;
    try {
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
      }
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, { 
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA solved');
        },
        'expired-callback': () => {
          console.log('reCAPTCHA expired');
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
    
    // Tanzania: Kama inaanza na 0 (mfano: 0755050494)
    if (cleaned.startsWith('0') && cleaned.length === 10) {
      return `+255${cleaned.substring(1)}`;
    }
    
    // Kama ni namba 9 bila 0 mwanzo
    if (cleaned.length === 9) {
      return `+255${cleaned}`;
    }

    // Kama tayari ina +255 mwanzo
    if (cleaned.startsWith('255') && cleaned.length >= 12) {
      return `+${cleaned}`;
    }

    return phone.startsWith('+') ? phone : `+255${cleaned}`;
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    const formattedPhone = formatPhoneForFirebase(phoneNumber);
    
    if (formattedPhone.length < 10) {
      toast({ 
        variant: 'destructive', 
        title: 'Namba isiyo sahihi', 
        description: 'Tafadhali kagua namba yako ya simu (mfano: 0755 050 494)' 
      });
      return;
    }

    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) throw new Error('Haikuweza kuanzisha mfumo wa usalama (reCAPTCHA).');
      
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      setTimer(40);
      toast({ title: 'Namba ya siri imetumwa', description: `Namba yako ya siri imetumwa kwa ${formattedPhone}` });
    } catch (error: any) {
      console.error('Phone Auth Error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Hitilafu ya Mtandao', 
        description: 'Imeshindikana kutuma OTP. Tafadhali hakikisha API Key ni sahihi na mtandao upo.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !db) return;
    setLoading(true);
    try {
      const result = await confirmationResult.confirm(verificationCode);
      const user = result.user;

      // Hifadhi wasifu kwenye Database (Firestore)
      const userRef = doc(db, 'user_profiles', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          id: user.uid,
          email: user.email || '',
          displayName: user.displayName || `Mtumiaji ${user.phoneNumber?.slice(-4)}`,
          phoneNumber: user.phoneNumber,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      toast({ title: 'Karibu WSendy!', description: 'Umeingia kwa mafanikio.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Namba ya siri mbaya', description: 'Namba uliyoweka haina usahihi. Tafadhali jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth || !db) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = doc(db, 'user_profiles', user.uid);
      await setDoc(userRef, {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        profilePictureUrl: user.photoURL,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      }, { merge: true });

      router.push('/dashboard');
    } catch (error: any) {
      console.error('Google Login Error:', error);
      toast({ variant: 'destructive', title: 'Imeshindikana', description: 'Google login haijafanya kazi. Tafadhali jaribu tena.' });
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
      
      <div className="hidden lg:flex lg:w-1/2 flex-col p-12 justify-center items-center bg-primary overflow-hidden relative text-white">
        <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/bg/1000/1000')] bg-cover"></div>
        <div className="z-10 w-full max-w-xl space-y-8 text-center lg:text-left">
          <div className="flex items-center gap-4 mb-8 justify-center lg:justify-start">
             <div className="p-6 bg-white rounded-[2.5rem] shadow-2xl">
               <MessageCircle className="h-16 w-16 text-primary" />
             </div>
             <div className="flex flex-col">
                <h2 className="text-7xl font-black tracking-tighter leading-none">WSendy</h2>
                <span className="text-primary-foreground/90 font-bold tracking-[0.3em] text-xs mt-2 uppercase">Kabonge General & Service</span>
             </div>
          </div>
          <h3 className="text-4xl font-black leading-tight">Onyesha Kipaji Chako kwa Dunia nzima!</h3>
          <p className="text-xl font-medium opacity-90">App bora ya kijamii iliyoundwa kwa ajili ya vipaji vya Tanzania na Afrika.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="flex justify-between items-center mb-6">
            <Button asChild variant="ghost" className="hover:bg-slate-200 rounded-full font-bold">
              <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Feed ya Vipaji</Link>
            </Button>
            <Button asChild variant="outline" className="border-primary text-primary rounded-full font-bold">
              <Link href="/download"><Download className="mr-2 h-4 w-4" /> Pakua App</Link>
            </Button>
          </div>
          
          <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
            <CardHeader className="space-y-2 text-center pb-8 pt-12 px-10">
              <CardTitle className="text-3xl font-bold text-slate-900">Karibu WSendy</CardTitle>
              <CardDescription>Ingia uendelee kufurahia vipaji na kuchat na marafiki.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-10 pt-0">
              <Button variant="outline" className="w-full font-black border-2 h-14 rounded-2xl gap-3 shadow-sm hover:bg-slate-50" onClick={handleGoogleLogin} disabled={loading}>
                <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Ingia na Google
              </Button>

              <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div><div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4">Au tumia namba ya simu</div></div>

              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber" className="text-xs font-bold text-slate-500 uppercase ml-2">Namba ya Simu Afrika</Label>
                    <Input id="phoneNumber" type="tel" placeholder="0755 050 494" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    <p className="text-[10px] text-slate-400 font-bold ml-2 italic">Anza na 07... au 06... App itaweka +255 moja kwa moja</p>
                  </div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Pata OTP Sasa</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-2">
                       <Label htmlFor="otp" className="text-xs font-bold text-slate-500 uppercase">Weka Namba ya Siri (OTP)</Label>
                       {timer > 0 && (
                         <div className="flex items-center gap-1 text-[11px] font-black text-red-600 animate-pulse bg-red-50 px-3 py-1 rounded-full border border-red-100">
                           <Timer className="h-3.5 w-3.5" /> {timer}s
                         </div>
                       )}
                    </div>
                    <Input id="otp" type="text" placeholder="XXXXXX" className="bg-slate-50 border-none h-16 rounded-2xl text-center font-black tracking-[0.5em] text-2xl px-6 focus:ring-2 focus:ring-primary shadow-sm" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Hakiki na Ingia</Button>
                  {timer === 0 && (
                    <Button variant="outline" className="w-full text-xs font-black rounded-xl border-dashed border-primary/30" onClick={handlePhoneSubmit} disabled={loading}>Tuma tena OTP</Button>
                  )}
                  <Button variant="link" className="w-full text-xs font-bold text-slate-400" onClick={() => setShowOtp(false)}>Badilisha Namba</Button>
                </form>
              )}

              <div className="text-center text-sm pt-4">
                <span className="text-slate-500 font-bold">Hujajisajili bado? </span>
                <Link href="/register" className="font-black text-primary hover:underline">Jisajili Bure</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
