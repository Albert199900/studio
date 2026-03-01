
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
import { MessageCircle, Loader2, Phone, Mail, Facebook } from 'lucide-react';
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
  
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user && !authLoading) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      toast({ title: 'Karibu WSendy!', description: 'Umeingia kwa mafanikio kwa Gmail.' });
      router.push('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Hitilafu ya Gmail', description: 'Tafadhali jaribu tena.' });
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
      toast({ title: 'Karibu WSendy!', description: 'Umeingia kwa mafanikio na Facebook.' });
      router.push('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Hitilafu ya Facebook', description: 'Hakikisha Facebook yako ipo sawa.' });
    } finally {
      setLoading(false);
    }
  };

  const setupRecaptcha = () => {
    if (!auth || !recaptchaContainerRef.current) return;
    try {
      return new RecaptchaVerifier(auth, recaptchaContainerRef.current, { size: 'invisible' });
    } catch (e) {
      console.error(e);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+255${phoneNumber.replace(/^0/, '')}`;
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) throw new Error('Recaptcha failed');
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      toast({ title: 'OTP Imetumwa', description: `Namba ya siri imetumwa kwa ${formattedPhone}` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu ya Simu', description: 'Tafadhali angalia namba yako.' });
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
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'OTP Sio Sahihi', description: 'Jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Email au password si sahihi.' });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F0F2F5] p-4">
      <div ref={recaptchaContainerRef} />
      <Card className="mx-auto max-w-sm w-full shadow-2xl border-none rounded-2xl overflow-hidden">
        <CardHeader className="space-y-1 text-center bg-white pb-6 pt-8">
          <div className="flex justify-center items-center gap-2 mb-4">
            <div className="p-3 bg-primary/10 rounded-2xl"><MessageCircle className="h-10 w-10 text-primary" /></div>
          </div>
          <h1 className="text-4xl font-black text-primary tracking-tighter">WSendy</h1>
          <CardTitle className="text-xl font-bold text-slate-900 mt-2">Karibu WSendy</CardTitle>
          <CardDescription className="text-sm px-6">Ingia sasa kukuza kipaji chako.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-6 bg-white">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="font-bold border-2 h-12 gap-2" onClick={handleGoogleLogin} disabled={loading}>
              <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Gmail
            </Button>
            <Button variant="outline" className="font-bold border-2 h-12 gap-2 bg-[#1877F2] text-white hover:bg-[#1877F2]/90 border-[#1877F2]" onClick={handleFacebookLogin} disabled={loading}>
              <Facebook className="h-5 w-5 fill-current" />
              Facebook
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-white px-4 text-slate-400 font-bold">Au chagua njia nyingine</span></div>
          </div>

          <Tabs defaultValue="phone" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 bg-slate-50">
              <TabsTrigger value="phone" className="text-xs font-bold gap-1.5"><Phone className="h-3 w-3" /> Simu</TabsTrigger>
              <TabsTrigger value="email" className="text-xs font-bold gap-1.5"><Mail className="h-3 w-3" /> Email</TabsTrigger>
            </TabsList>
            <TabsContent value="phone">
              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="phoneNumber" className="text-xs font-bold text-slate-600 uppercase">Namba ya Simu</Label>
                    <Input id="phoneNumber" type="tel" placeholder="0755 050 494" className="bg-slate-50 border-none h-11" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full font-bold h-11" disabled={loading}>Tuma Namba ya Siri</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="otp" className="text-xs font-bold text-slate-600 uppercase">OTP</Label>
                    <Input id="otp" type="text" placeholder="Ingiza OTP" className="bg-slate-50 border-none h-11 text-center font-bold tracking-widest" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full font-bold h-11" disabled={loading}>Thibitisha na Ingia</Button>
                </form>
              )}
            </TabsContent>
            <TabsContent value="email">
              <form onSubmit={handleEmailLogin} className="space-y-3">
                <div className="space-y-1"><Input type="email" placeholder="Email" className="bg-slate-50 border-none h-11" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div className="space-y-1"><Input type="password" placeholder="Nywila" className="bg-slate-50 border-none h-11" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
                <Button type="submit" className="w-full font-bold h-11" disabled={loading}>Ingia na Email</Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-center text-sm pt-2">
            <span className="text-slate-500">Huna akaunti? </span>
            <Link href="/register" className="font-bold text-primary hover:underline">Jisajili Bure</Link>
          </div>
          <div className="pt-4 border-t border-slate-50 text-center">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Kabonge General & Service - WSendy v1.0</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
