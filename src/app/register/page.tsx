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
import { MessageCircle, Loader2, Facebook, Phone, Mail, ArrowLeft, ShieldCheck, Timer } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { 
  createUserWithEmailAndPassword, 
  updateProfile, 
  signInWithPopup, 
  GoogleAuthProvider, 
  FacebookAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function RegisterPage() {
  const auth = useAuth();
  const { user, loading: authLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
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
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, { size: 'invisible' });
      (window as any).recaptchaVerifier = verifier;
      return verifier;
    } catch (e) {
      console.error('reCAPTCHA Setup Error:', e);
      return null;
    }
  };

  const formatPhoneForFirebase = (phone: string) => {
    let cleaned = phone.trim().replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      return `+255${cleaned.substring(1)}`;
    }
    if (cleaned.length === 9) {
      return `+255${cleaned}`;
    }
    if (cleaned.startsWith('255') && cleaned.length >= 12) {
      return `+${cleaned}`;
    }
    return `+${cleaned}`;
  };

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast({ title: 'Karibu WSendy!', description: 'Umeingia na Gmail.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Jaribu kutumia Gmail hapo juu.' });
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
      toast({ title: 'Karibu WSendy!', description: 'Umeingia na Facebook.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Facebook imeshindikana.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    if (phoneNumber.length < 9) {
      toast({ variant: 'destructive', title: 'Namba fupi mno', description: 'Andika namba sahihi (mfano: 0755...)' });
      return;
    }

    const formattedPhone = formatPhoneForFirebase(phoneNumber);
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) throw new Error('Recaptcha failed');
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      setTimer(40); // Start 40 second countdown
      toast({ title: 'OTP Imetumwa', description: `Namba ya siri imetumwa kwa ${formattedPhone}` });
    } catch (error: any) {
      console.error('Phone Auth Error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Hitilafu ya Simu', 
        description: 'Hakikisha namba yako ni sahihi (mfano: 0755...)' 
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
      toast({ title: 'Hongera!', description: 'Umejisajili kwa namba ya simu.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'OTP Sio Sahihi', description: 'Jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      toast({ title: 'Hongera!', description: 'Akaunti ya WSendy imetengenezwa.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Email tayari inatumika au hitilafu ya mtandao.' });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="flex min-h-screen items-center justify-center bg-white"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F0F2F5] p-4">
      <div ref={recaptchaContainerRef} className="hidden" />
      
      <Card className="mx-auto max-w-sm w-full shadow-2xl border-none rounded-[2.5rem] overflow-hidden bg-white">
        <CardHeader className="space-y-1 text-center pb-6 pt-10">
          <div className="flex justify-center items-center gap-2 mb-4">
            <div className="p-4 bg-primary/10 rounded-2xl"><MessageCircle className="h-10 w-10 text-primary" /></div>
          </div>
          <h1 className="text-4xl font-black text-primary tracking-tighter">WSendy</h1>
          <CardTitle className="text-xl font-bold text-slate-900 mt-2">Jisajili Bure Sasa</CardTitle>
          <CardDescription className="text-sm px-6 font-medium">Anza kukuza kipaji chako na Kabonge G&S.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-8 pt-0">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="font-black border-2 h-12 gap-2 rounded-xl" onClick={handleGoogleLogin} disabled={loading}>
              <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Gmail
            </Button>
            <Button variant="outline" className="font-black border-2 h-12 gap-2 bg-[#1877F2] text-white hover:bg-[#1877F2]/90 border-[#1877F2] rounded-xl" onClick={handleFacebookLogin} disabled={loading}>
              <Facebook className="h-5 w-5 fill-current" />
              Facebook
            </Button>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4">Au tumia simu</div>
          </div>

          <Tabs defaultValue="phone" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-100 rounded-2xl p-1.5 h-12">
              <TabsTrigger value="phone" className="text-sm font-bold gap-2 rounded-xl"><Phone className="h-4 w-4" /> Simu</TabsTrigger>
              <TabsTrigger value="email" className="text-sm font-bold gap-2 rounded-xl"><Mail className="h-4 w-4" /> Email</TabsTrigger>
            </TabsList>
            
            <TabsContent value="phone">
              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber" className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-2">Namba ya Simu</Label>
                    <Input id="phoneNumber" type="tel" placeholder="0755 050 494" className="bg-slate-50 border-none h-14 rounded-2xl text-lg px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    <p className="text-[10px] text-slate-400 font-bold ml-2">Utatumiwa namba ya siri (OTP) mara moja.</p>
                  </div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Pata OTP Sasa</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-2">
                      <Label htmlFor="otp" className="text-xs font-bold text-slate-500 uppercase tracking-wider">Weka OTP hapa</Label>
                      {timer > 0 && (
                        <div className="flex items-center gap-1 text-[10px] font-black text-primary animate-pulse">
                          <Timer className="h-3 w-3" /> {timer}s
                        </div>
                      )}
                    </div>
                    <Input id="otp" type="text" placeholder="XXXXXX" className="bg-slate-50 border-none h-16 rounded-2xl text-center font-black tracking-[1em] text-2xl px-6 focus:ring-2 focus:ring-primary shadow-sm" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90" disabled={loading}>Thibitisha Namba</Button>
                  <div className="flex flex-col gap-2">
                    <Button variant="link" className="w-full text-xs font-bold text-slate-400" onClick={() => setShowOtp(false)}>Badilisha Namba</Button>
                    {timer === 0 && (
                      <Button variant="outline" className="w-full text-xs font-black rounded-xl border-dashed" onClick={handlePhoneSubmit} disabled={loading}>
                        Tuma tena OTP
                      </Button>
                    )}
                  </div>
                </form>
              )}
            </TabsContent>
            
            <TabsContent value="email">
              <form onSubmit={handleRegister} className="space-y-3">
                <Input placeholder="Jina Kamili" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={name} onChange={(e) => setName(e.target.value)} />
                <Input type="email" placeholder="Barua pepe" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={email} onChange={(e) => setEmail(e.target.value)} />
                <Input type="password" placeholder="Nywila" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90 mt-2" disabled={loading}>Tengeneza Akaunti</Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-center text-sm pt-2">
            <span className="text-slate-500 font-bold">Tayari unayo akaunti? </span>
            <Link href="/login" className="font-black text-primary hover:underline">Ingia Hapa</Link>
          </div>
          
          <div className="pt-6 border-t border-slate-50 text-center flex flex-col items-center gap-2">
            <div className="flex items-center gap-1 text-accent font-black text-[10px] uppercase tracking-widest">
              <ShieldCheck className="h-3 w-3" /> Salama na Kabonge G&S
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Button asChild variant="ghost" className="fixed top-6 left-6 rounded-full font-bold text-slate-600 hover:bg-white/50">
        <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Rudi kwenye Feed</Link>
      </Button>
    </div>
  );
}
