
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
import { MessageCircle, Loader2, Phone, Mail, Facebook, PlayCircle, Eye, Heart } from 'lucide-react';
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
      toast({ title: 'Karibu WSendy!', description: 'Umeingia kwa Gmail.' });
      router.push('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Hitilafu ya Gmail', description: error.message || 'Tafadhali jaribu tena.' });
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
    return <div className="flex min-h-screen items-center justify-center bg-white"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#F0F2F5]">
      <div ref={recaptchaContainerRef} />
      
      {/* Sehemu ya Maudhui (Featured Content Preview) - MAUDHUI YANACHEZA HAPA */}
      <div className="hidden lg:flex lg:w-1/2 flex-col p-12 justify-center items-center bg-primary overflow-hidden relative">
        <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/bg/1000/1000')] bg-cover animate-pulse"></div>
        <div className="z-10 w-full max-w-xl space-y-8">
          <div className="flex items-center gap-4 mb-8 animate-bounce">
             <div className="p-6 bg-white rounded-[2.5rem] shadow-2xl">
               <MessageCircle className="h-16 w-16 text-primary fill-primary/10" />
             </div>
             <div className="flex flex-col">
                <h2 className="text-7xl font-black text-white tracking-tighter leading-none">WSendy</h2>
                <span className="text-primary-foreground/90 font-bold tracking-[0.3em] text-xs mt-2 uppercase">Kabonge General & Service</span>
             </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-4xl font-black text-white leading-tight">Gundua na Onyesha Kipaji Chako kwa Dunia!</h3>
            <p className="text-primary-foreground/80 text-xl font-medium">
               Jiunge na platform namba moja ya Tanzania inayokupa uwezo wa kurusha picha, video na kwenda Live bure.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-12">
            {mockPosts.map((post) => (
              <div key={post.id} className="relative aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl group border-4 border-white/30 transform hover:scale-105 transition-all duration-500">
                {post.type === 'video' ? (
                  <video 
                    src={post.url} 
                    autoPlay 
                    muted 
                    loop 
                    playsInline 
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <img src={post.url} alt="" className="object-cover w-full h-full" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white text-xs font-black flex items-center gap-1 bg-primary/80 px-2 py-0.5 rounded-full">
                      {post.type === 'video' ? <PlayCircle className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      {post.creatorName}
                    </span>
                  </div>
                  <p className="text-white/90 text-[10px] line-clamp-1 italic">"{post.description}"</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Heart className="h-3 w-3 text-red-500 fill-red-500" />
                    <span className="text-[10px] text-white font-bold">{post.likesCount}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sehemu ya Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <Card className="w-full max-w-md shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
          <CardHeader className="space-y-2 text-center pb-8 pt-12 px-10">
            <div className="lg:hidden flex justify-center items-center gap-2 mb-6">
              <div className="p-4 bg-primary/10 rounded-3xl"><MessageCircle className="h-12 w-12 text-primary" /></div>
            </div>
            <h1 className="lg:hidden text-5xl font-black text-primary tracking-tighter">WSendy</h1>
            <CardTitle className="text-3xl font-bold text-slate-900">Karibu Nyumbani</CardTitle>
            <CardDescription className="text-base text-slate-500">Ingia sasa uanze kupata maudhui yanayotrend.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 p-10 pt-0">
            <div className="grid grid-cols-1 gap-4">
              <Button 
                variant="outline" 
                className="font-black border-2 h-14 gap-3 rounded-2xl text-lg hover:bg-slate-50 active:scale-95 transition-all shadow-sm" 
                onClick={handleGoogleLogin} 
                disabled={loading}
              >
                <svg className="h-6 w-6" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Ingia na Gmail Moja kwa Moja
              </Button>
              <Button 
                variant="outline" 
                className="font-black border-2 h-14 gap-3 bg-[#1877F2] text-white hover:bg-[#1877F2]/90 border-[#1877F2] rounded-2xl text-lg shadow-sm" 
                onClick={handleFacebookLogin} 
                disabled={loading}
              >
                <Facebook className="h-6 w-6 fill-current" />
                Facebook
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
              <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4">Au mbinu nyingine</div>
            </div>

            <Tabs defaultValue="phone" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-100 rounded-2xl p-1.5 h-12">
                <TabsTrigger value="phone" className="text-sm font-bold gap-2 rounded-xl data-[state=active]:shadow-md"><Phone className="h-4 w-4" /> Simu</TabsTrigger>
                <TabsTrigger value="email" className="text-sm font-bold gap-2 rounded-xl data-[state=active]:shadow-md"><Mail className="h-4 w-4" /> Email</TabsTrigger>
              </TabsList>
              <TabsContent value="phone">
                {!showOtp ? (
                  <form onSubmit={handlePhoneSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="phoneNumber" className="text-xs font-black text-slate-600 uppercase ml-1">Namba ya Simu</Label>
                      <Input id="phoneNumber" type="tel" placeholder="07XX XXX XXX" className="bg-slate-50 border-none h-14 rounded-2xl focus-visible:ring-primary text-lg px-6 font-bold" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    </div>
                    <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl shadow-primary/20" disabled={loading}>Tuma OTP</Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="otp" className="text-xs font-black text-slate-600 uppercase ml-1">Namba ya Siri (OTP)</Label>
                      <Input id="otp" type="text" placeholder="••••••" className="bg-slate-50 border-none h-16 rounded-2xl text-center font-black tracking-[1em] text-2xl px-6" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                    </div>
                    <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl shadow-primary/20" disabled={loading}>Ingia Sasa</Button>
                  </form>
                )}
              </TabsContent>
              <TabsContent value="email">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div className="space-y-1.5"><Input type="email" placeholder="Email yako" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                  <div className="space-y-1.5"><Input type="password" placeholder="Password" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
                  <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl shadow-primary/20" disabled={loading}>Ingia na Email</Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="text-center text-sm pt-4">
              <span className="text-slate-500 font-bold">Bado huna akaunti? </span>
              <Link href="/register" className="font-black text-primary hover:underline underline-offset-4">Jisajili Bure</Link>
            </div>
            
            <div className="pt-8 border-t border-slate-50 text-center">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Kabonge General & Service • v1.5</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
