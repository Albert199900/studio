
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
import { MessageCircle, Loader2, Phone, Mail } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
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
  
  // Phone Auth states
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
      toast({
        title: 'Karibu WSendy!',
        description: 'Umeingia kwa mafanikio kwa kutumia Gmail yako.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Google Login Error:', error);
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Gmail',
        description: 'Tafadhali hakikisha Gmail yako ipo sahihi na internet ipo vizuri.',
      });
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
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Kuingia',
        description: 'Email au password si sahihi. Tunapendekeza kutumia Gmail hapo juu.',
      });
    } finally {
      setLoading(false);
    }
  };

  const setupRecaptcha = () => {
    if (!auth || !recaptchaContainerRef.current) return;
    try {
      return new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: 'invisible',
      });
    } catch (e) {
      console.error('Recaptcha error:', e);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+255${phoneNumber.replace(/^0/, '')}`;
    
    setLoading(true);
    try {
      const verifier = setupRecaptcha();
      if (!verifier) throw new Error('Recaptcha initialization failed');
      
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
      setShowOtp(true);
      toast({
        title: 'OTP Imetumwa',
        description: `Namba ya siri imetumwa kwa ${formattedPhone}`,
      });
    } catch (error: any) {
      console.error('Phone Sign-in Error:', error);
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Simu',
        description: 'Imeshindikana kutuma OTP. Hakikisha namba ipo sahihi (mfano: 0755...)',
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
      toast({
        title: 'Hongera!',
        description: 'Umeingia kwa namba ya simu.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'OTP Sio Sahihi',
        description: 'Namba uliyoingiza haijalingana. Jaribu tena.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F0F2F5] p-4">
      <div ref={recaptchaContainerRef} />
      
      <Card className="mx-auto max-w-sm w-full shadow-2xl border-none rounded-2xl overflow-hidden">
        <CardHeader className="space-y-1 text-center bg-white pb-6 pt-8">
          <div className="flex justify-center items-center gap-2 mb-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              <MessageCircle className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-black text-primary tracking-tighter">WSendy</h1>
          <CardTitle className="text-xl font-bold text-slate-900 mt-2">Karibu Tena</CardTitle>
          <CardDescription className="text-sm px-6">
            Jiunge na mamilioni ya watanzania wanaotumia WSendy leo.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6 p-6 bg-white">
          <Button 
            type="button" 
            className="w-full bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold h-14 text-lg shadow-sm transition-all" 
            onClick={handleGoogleLogin} 
            disabled={loading}
          >
            {!loading ? (
              <svg className="mr-3 h-6 w-6" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="#4285F4" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
            ) : (
              <Loader2 className="mr-3 h-6 w-6 animate-spin" />
            )}
            Ingia na Gmail Moja kwa Moja
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-4 text-slate-400 font-bold">Au chagua njia nyingine</span>
            </div>
          </div>

          <Tabs defaultValue="phone" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 bg-slate-50">
              <TabsTrigger value="phone" className="text-xs font-bold gap-1.5">
                <Phone className="h-3 w-3" /> Simu
              </TabsTrigger>
              <TabsTrigger value="email" className="text-xs font-bold gap-1.5">
                <Mail className="h-3 w-3" /> Email
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="phone">
              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber" className="text-xs font-bold text-slate-600 uppercase">Namba ya Simu</Label>
                    <Input
                      id="phoneNumber"
                      type="tel"
                      placeholder="0755 050 494"
                      className="bg-slate-50 border-none h-12"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full bg-primary text-white font-bold h-12 shadow-md" disabled={loading}>
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Tuma Namba ya Siri'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-xs font-bold text-slate-600 uppercase">Namba ya Siri (OTP)</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Ingiza namba uliyotumiwa"
                      className="bg-slate-50 border-none h-12 tracking-[0.5em] text-center text-lg font-bold"
                      required
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full bg-primary text-white font-bold h-12 shadow-md" disabled={loading}>
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Thibitisha na Ingia'}
                  </Button>
                  <Button variant="link" className="w-full text-xs" onClick={() => setShowOtp(false)}>Badilisha namba</Button>
                </form>
              )}
            </TabsContent>
            
            <TabsContent value="email">
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold text-slate-600 uppercase">Barua Pepe</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="albert@wsendy.com"
                    className="bg-slate-50 border-none h-12"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" name="password" className="text-xs font-bold text-slate-600 uppercase">Nywila</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    className="bg-slate-50 border-none h-12"
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold h-12 transition-all" disabled={loading}>
                  Ingia na Email
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="text-center text-sm pt-2">
            <span className="text-slate-500">Huna akaunti? </span>
            <Link href="/register" className="font-bold text-primary hover:underline">
              Jisajili Bure
            </Link>
          </div>
          
          <div className="pt-4 border-t border-slate-50 text-center">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
              Kabonge General & Service - WSendy v1.0
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
