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
import { MessageCircle, Loader2, ArrowLeft, Timer, Phone } from 'lucide-react';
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
        size: 'invisible'
      });
      (window as any).recaptchaVerifier = verifier;
      return verifier;
    } catch (e) {
      console.error('reCAPTCHA Error:', e);
      return null;
    }
  };

  const formatPhoneForFirebase = (phone: string) => {
    let cleaned = phone.trim().replace(/\D/g, '');
    
    // Tanzania support: Handles 07... or 7... or 255...
    if (cleaned.startsWith('0')) {
      return `+255${cleaned.substring(1)}`;
    }
    if (cleaned.startsWith('255')) {
      return `+${cleaned}`;
    }
    if (cleaned.length === 9) {
      return `+255${cleaned}`;
    }
    return phone.startsWith('+') ? phone : `+255${cleaned}`;
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    const formattedPhone = formatPhoneForFirebase(phoneNumber);
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) throw new Error('reCAPTCHA failed');
      
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      setTimer(40); // 40-second countdown
      toast({ title: 'OTP Imetumwa', description: `Namba ya siri imetumwa kwa ${formattedPhone}` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Namba siyo sahihi', description: 'Hakikisha umeandika namba sahihi (mfano: 0755...)' });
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

      const userRef = doc(db, 'user_profiles', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          id: user.uid,
          email: user.email || '',
          displayName: `Mtumiaji ${user.phoneNumber?.slice(-4)}`,
          phoneNumber: user.phoneNumber,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }

      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Namba ya siri mbaya', description: 'OTP siyo sahihi. Jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth || !db) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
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
      toast({ variant: 'destructive', title: 'Google Login Failed', description: 'Tafadhali jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 p-6 sm:p-12">
      <div ref={recaptchaContainerRef} className="hidden" />
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
          <CardHeader className="space-y-2 text-center pb-8 pt-12">
            <div className="flex justify-center mb-4">
               <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                 <MessageCircle className="h-10 w-10" />
               </div>
            </div>
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter text-slate-900">Karibu WSendy</CardTitle>
            <CardDescription className="font-bold text-slate-400">Ingia kufurahia vipaji vya Tanzania.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 px-10 pb-12">
            <Button variant="outline" className="w-full font-black border-2 h-14 rounded-2xl gap-3 shadow-sm" onClick={handleGoogleLogin} disabled={loading}>
              <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Ingia na Google
            </Button>

            <div className="relative"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div><div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4 italic">Au kwa simu</div></div>

            {!showOtp ? (
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Namba ya Simu (mfano 07...)</Label>
                  <div className="relative">
                     <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                     <Input id="phoneNumber" type="tel" placeholder="0755 050 494" className="bg-slate-50 border-none h-14 rounded-2xl pl-12 font-black" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                  </div>
                </div>
                <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Pata OTP</Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center ml-2">
                     <Label htmlFor="otp" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Weka OTP</Label>
                     {timer > 0 && (
                       <div className="text-[11px] font-black text-red-500 animate-pulse bg-red-50 px-3 py-1 rounded-full border border-red-100 flex items-center gap-1">
                         <Timer className="h-3.5 w-3.5" /> {timer}s
                       </div>
                     )}
                  </div>
                  <Input id="otp" type="text" placeholder="XXXXXX" className="bg-slate-50 border-none h-16 rounded-2xl text-center font-black tracking-[0.5em] text-2xl" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                </div>
                <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Hakiki na Ingia</Button>
                {timer === 0 && (
                  <Button variant="ghost" className="w-full text-xs font-black text-primary" onClick={handlePhoneSubmit} disabled={loading}>Tuma tena OTP</Button>
                )}
              </form>
            )}

            <div className="text-center text-sm">
              <span className="text-slate-500 font-bold italic">Hujajisajili? </span>
              <Link href="/register" className="font-black text-primary hover:underline italic">Jiunge Bure Sasa</Link>
            </div>
          </CardContent>
        </Card>
      </div>
      <Button asChild variant="ghost" className="fixed top-6 left-6 rounded-full font-black bg-white/50 backdrop-blur-md shadow-sm border border-white/50">
        <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Rudi Feed</Link>
      </Button>
    </div>
  );
}