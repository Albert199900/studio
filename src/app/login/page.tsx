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
import { MessageCircle, Loader2, ArrowLeft, Timer, Phone, Mail, Lock } from 'lucide-react';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
  signInWithEmailAndPassword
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [showOtp, setShowOtp] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);

  // Auto-redirect if already logged in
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
      return null;
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Jaza email na password zote.' });
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, trimmedPassword);
      toast({ title: 'Karibu tena!', description: 'Umeingia kwa ufanisi.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Kosa la Kuingia', description: 'Email au Password si sahihi.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    let cleaned = phoneNumber.trim().replace(/\D/g, '');
    let formattedPhone = cleaned.startsWith('0') ? `+255${cleaned.substring(1)}` : `+255${cleaned}`;
    
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) throw new Error('reCAPTCHA failed');
      
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      setTimer(40);
      toast({ title: 'OTP Imetumwa', description: `Imeenda kwa ${formattedPhone}` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Kagua namba yako.' });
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
          displayName: `Mtumiaji ${user.phoneNumber?.slice(-4)}`,
          phoneNumber: user.phoneNumber,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'OTP Mbaya', description: 'Jaribu tena.' });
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
      toast({ variant: 'destructive', title: 'Google Login Failed', description: 'Jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 p-4">
      <div ref={recaptchaContainerRef} className="hidden" />
      <Card className="max-w-md w-full shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
        <CardHeader className="text-center pb-6 pt-12">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary">
              <MessageCircle className="h-10 w-10" />
            </div>
          </div>
          <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Karibu WSendy</CardTitle>
          <CardDescription className="font-bold text-slate-400">Ingia kufurahia vipaji vya Tanzania.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 px-8 pb-12">
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-100 rounded-xl p-1">
              <TabsTrigger value="email" className="font-black uppercase text-[10px] tracking-widest">Email</TabsTrigger>
              <TabsTrigger value="phone" className="font-black uppercase text-[10px] tracking-widest">Simu</TabsTrigger>
            </TabsList>

            <TabsContent value="email">
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                    <Input type="email" placeholder="example@gmail.com" className="h-14 rounded-2xl border-none bg-slate-50 pl-12 font-black" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nywila</Label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                    <Input type="password" placeholder="••••••••" className="h-14 rounded-2xl border-none bg-slate-50 pl-12 font-black" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                </div>
                <Button type="submit" className="w-full h-14 rounded-2xl font-black bg-primary shadow-xl" disabled={loading}>
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'INGIA'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="phone">
              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Namba ya Simu</Label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                      <Input type="tel" placeholder="0755 000 000" className="h-14 rounded-2xl border-none bg-slate-50 pl-12 font-black" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 rounded-2xl font-black bg-primary shadow-xl" disabled={loading}>PATA OTP</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Namba ya Siri</Label>
                    <Input placeholder="XXXXXX" className="h-16 rounded-2xl text-center font-black tracking-[0.5em] text-2xl bg-slate-50 border-none" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full h-14 rounded-2xl font-black bg-primary shadow-xl" disabled={loading}>THIBITISHA</Button>
                  <div className="text-center">{timer > 0 ? <span className="text-xs font-bold text-slate-400">Tuma tena baada ya {timer}s</span> : <button type="button" onClick={handlePhoneSubmit} className="text-xs font-black text-primary underline">TUMA TENA OTP</button>}</div>
                </form>
              )}
            </TabsContent>
          </Tabs>

          <div className="relative my-4"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div><div className="relative flex justify-center text-[8px] uppercase font-black tracking-widest text-slate-300 bg-white px-4">Au kwa Google</div></div>
          
          <Button variant="outline" className="w-full h-14 rounded-2xl border-2 font-black gap-3 shadow-sm" onClick={handleGoogleLogin} disabled={loading}>
            <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Google Login
          </Button>

          <div className="text-center pt-4">
            <span className="text-xs font-bold text-slate-500 italic">Huna akaunti? </span>
            <Link href="/register" className="text-xs font-black text-primary hover:underline italic">Jisajili Bure Sasa</Link>
          </div>
        </CardContent>
      </Card>
      <Button asChild variant="ghost" className="fixed top-6 left-6 rounded-full font-black bg-white/50 backdrop-blur-md shadow-sm border border-white/50">
        <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Feed</Link>
      </Button>
    </div>
  );
}
