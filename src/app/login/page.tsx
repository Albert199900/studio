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
      toast({ 
        variant: 'destructive', 
        title: 'Hitilafu ya Gmail', 
        description: 'Tafadhali hakikisha Google Provider imewashwa kwenye Firebase Console.' 
      });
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
      toast({ 
        variant: 'destructive', 
        title: 'Facebook Imeshindikana', 
        description: 'Hakikisha Facebook App ID imewekwa kwenye Firebase Console.' 
      });
    } finally {
      setLoading(false);
    }
  };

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

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    if (phoneNumber.length < 9) {
      toast({ variant: 'destructive', title: 'Namba fupi mno', description: 'Tafadhali weka namba sahihi (mfano: 0755...)' });
      return;
    }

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
      setTimer(40); // Start 40 second countdown
      toast({ title: 'OTP Imetumwa', description: `Namba ya siri imetumwa kwa ${formattedPhone}` });
    } catch (error: any) {
      console.error('Phone Auth Error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Hitilafu ya Simu', 
        description: 'Hakikisha namba ni sahihi na huduma ya simu imewashwa Firebase.' 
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
          
          <div className="space-y-4">
            <h3 className="text-4xl font-black leading-tight">Gundua Vipaji Vipya Kila Dakika!</h3>
            <p className="text-primary-foreground/80 text-xl font-medium">
               Ungana na maelfu ya wabunifu wa maudhui Tanzania. Ingia sasa ili uweze kuchangia na kukuza vipaji.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-12">
            {mockPosts.slice(0, 2).map((post) => (
              <div key={post.id} className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white/30 transform hover:scale-105 transition-all bg-black">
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6">
                  <span className="text-white text-[10px] font-black bg-primary/80 px-3 py-1 rounded-full w-fit mb-2 flex items-center gap-1">
                    {post.type === 'video' ? <PlayCircle className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {post.creatorName}
                  </span>
                  <p className="text-white/90 text-xs line-clamp-2 italic font-medium">"{post.description}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="flex justify-between items-center mb-6">
            <Button asChild variant="ghost" className="hover:bg-slate-200 rounded-full font-bold text-slate-600">
              <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Rudi kwenye Feed</Link>
            </Button>
            <Button asChild variant="outline" className="border-primary text-primary rounded-full font-bold">
              <Link href="/download"><Download className="mr-2 h-4 w-4" /> Pakua App</Link>
            </Button>
          </div>
          
          <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
            <CardHeader className="space-y-2 text-center pb-8 pt-12 px-10">
              <h1 className="lg:hidden text-5xl font-black text-primary tracking-tighter mb-4">WSendy</h1>
              <CardTitle className="text-3xl font-bold text-slate-900 tracking-tight">Karibu Tena</CardTitle>
              <CardDescription className="text-base text-slate-500 font-medium">Ingia uendelee kufurahia vipaji.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-10 pt-0">
              <div className="grid grid-cols-1 gap-4">
                <Button 
                  variant="outline" 
                  className="font-black border-2 h-14 gap-4 rounded-2xl text-lg hover:bg-slate-50 transition-all shadow-sm" 
                  onClick={handleGoogleLogin} 
                  disabled={loading}
                >
                  <svg className="h-6 w-6" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Ingia na Gmail
                </Button>
                <Button 
                  variant="outline" 
                  className="font-black border-2 h-14 gap-4 bg-[#1877F2] text-white hover:bg-[#1877F2]/90 border-[#1877F2] rounded-2xl text-lg shadow-sm" 
                  onClick={handleFacebookLogin} 
                  disabled={loading}
                >
                  <Facebook className="h-6 w-6 fill-current" />
                  Ingia na Facebook
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4">Au kwa simu/email</div>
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
                        <Label htmlFor="phoneNumber" className="text-xs font-bold text-slate-500 uppercase ml-2">Namba ya Simu</Label>
                        <Input 
                          id="phoneNumber" 
                          type="tel" 
                          placeholder="Mfano: 0755 050 494" 
                          className="bg-slate-50 border-none h-14 rounded-2xl text-lg px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" 
                          required 
                          value={phoneNumber} 
                          onChange={(e) => setPhoneNumber(e.target.value)} 
                        />
                        <p className="text-[10px] text-slate-400 ml-2 font-bold italic">Andika namba yako ya kawaida (mfano 07...)</p>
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
                          <Button variant="outline" className="w-full text-xs font-black rounded-xl border-dashed" onClick={handlePhoneSubmit} disabled={loading}>
                            Tuma tena OTP
                          </Button>
                        )}
                      </div>
                    </form>
                  )}
                </TabsContent>
                
                <TabsContent value="email">
                  <form onSubmit={handleEmailLogin} className="space-y-4">
                    <Input type="email" placeholder="Barua pepe" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={email} onChange={(e) => setEmail(e.target.value)} />
                    <Input type="password" placeholder="Nywila" className="bg-slate-50 border-none h-14 rounded-2xl px-6 font-bold focus:ring-2 focus:ring-primary shadow-sm" required value={password} onChange={(e) => setPassword(e.target.value)} />
                    <Button type="submit" className="w-full font-black h-14 rounded-2xl text-lg shadow-xl bg-primary hover:bg-primary/90 mt-2" disabled={loading}>Ingia na Email</Button>
                  </form>
                </TabsContent>
              </Tabs>

              <div className="text-center text-sm pt-4">
                <span className="text-slate-500 font-bold">Hujasajiliwa bado? </span>
                <Link href="/register" className="font-black text-primary hover:underline">Jisajili Bure Sasa</Link>
              </div>
              
              <div className="pt-8 border-t border-slate-50 text-center flex flex-col items-center gap-2">
                <div className="flex items-center gap-1 text-accent font-black text-[10px] uppercase tracking-widest">
                  <ShieldCheck className="h-3 w-3" /> 100% Salama na Kabonge G&S
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
