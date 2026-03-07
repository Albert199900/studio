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
import { MessageCircle, Loader2, Phone, Mail, ArrowLeft, Timer, ShieldCheck } from 'lucide-react';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { 
  createUserWithEmailAndPassword, 
  updateProfile, 
  signInWithPopup, 
  GoogleAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function RegisterPage() {
  const auth = useAuth();
  const db = useFirestore();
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

  const createProfile = async (uid: string, data: any) => {
    if (!db) return;
    const profileRef = doc(db, 'user_profiles', uid);
    await setDoc(profileRef, {
      id: uid,
      followersCount: 0,
      followingCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      ...data,
    }, { merge: true });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    // Validation
    if (!email.includes('@')) {
      toast({ variant: 'destructive', title: 'Email siyo sahihi', description: 'Tafadhali weka email sahihi.' });
      return;
    }
    if (password.length < 6) {
      toast({ variant: 'destructive', title: 'Nywila ni fupi', description: 'Password lazima iwe na angalau herufi 6.' });
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await updateProfile(user, { displayName: name });
      await createProfile(user.uid, { email, displayName: name });
      toast({ title: 'Hongera!', description: 'Akaunti yako imetengenezwa.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Hitilafu', description: error.message || 'Mchakato umeshindikana.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    let formattedPhone = phoneNumber.trim().replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) formattedPhone = '+255' + formattedPhone.substring(1);
    else if (!formattedPhone.startsWith('+')) formattedPhone = '+255' + formattedPhone;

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
      toast({ variant: 'destructive', title: 'Hitilafu', description: 'Kagua namba yako (mfano: 0755...)' });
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
      const profileSnap = await getDoc(doc(db, 'user_profiles', user.uid));
      if (!profileSnap.exists()) {
        await createProfile(user.uid, {
          displayName: `Mtumiaji ${user.phoneNumber?.slice(-4)}`,
          phoneNumber: user.phoneNumber,
        });
      }
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'OTP Mbaya', description: 'Jaribu tena.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 p-4">
      <div ref={recaptchaContainerRef} className="hidden" />
      <Card className="max-w-md w-full shadow-2xl border-none rounded-[2.5rem] bg-white">
        <CardHeader className="text-center pb-6 pt-10">
          <div className="flex justify-center mb-4"><MessageCircle className="h-12 w-12 text-primary" /></div>
          <h1 className="text-4xl font-black text-primary italic uppercase tracking-tighter">WSendy</h1>
          <CardTitle className="text-xl font-bold mt-2">Sajili Akaunti Wsendy</CardTitle>
          <CardDescription className="font-bold text-slate-500">Jiunge na jamii ya vipaji Tanzania.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-100 rounded-xl p-1">
              <TabsTrigger value="email" className="font-black">EMAIL</TabsTrigger>
              <TabsTrigger value="phone" className="font-black">SIMU</TabsTrigger>
            </TabsList>
            
            <TabsContent value="email">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Jina Lako</Label>
                  <Input placeholder="Jina Kamili" className="h-14 rounded-xl font-bold bg-slate-50 border-none px-6" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Barua Pepe (Email)</Label>
                  <Input type="email" placeholder="example@gmail.com" className="h-14 rounded-xl font-bold bg-slate-50 border-none px-6" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nywila (Password)</Label>
                  <Input type="password" placeholder="Angalau herufi 6" className="h-14 rounded-xl font-bold bg-slate-50 border-none px-6" required value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <Button type="submit" className="w-full h-14 rounded-xl font-black bg-primary shadow-xl" disabled={loading}>
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Jisajili Sasa'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="phone">
              {!showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Namba ya Simu</Label>
                    <Input type="tel" placeholder="0755 000 000" className="h-14 rounded-xl font-bold bg-slate-50 border-none px-6" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full h-14 rounded-xl font-black bg-primary shadow-xl" disabled={loading}>Pata OTP</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Weka Namba ya Siri</Label>
                    <Input type="text" placeholder="XXXXXX" className="h-16 rounded-xl text-center font-black text-2xl tracking-[0.5em] bg-slate-50 border-none" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full h-14 rounded-xl font-black bg-primary shadow-xl" disabled={loading}>Thibitisha</Button>
                  <p className="text-center text-xs font-black text-slate-400 uppercase tracking-widest">
                    {timer > 0 ? `Tuma tena baada ya ${timer}s` : <button type="button" onClick={handlePhoneSubmit} className="text-primary underline">Tuma tena OTP</button>}
                  </p>
                </form>
              )}
            </TabsContent>
          </Tabs>
          <div className="text-center pt-4 border-t">
            <p className="text-sm font-bold text-slate-500 italic">Tayari unayo akaunti? <Link href="/login" className="font-black text-primary hover:underline italic">Ingia Hapa</Link></p>
          </div>
        </CardContent>
      </Card>
      <Button asChild variant="ghost" className="fixed top-6 left-6 rounded-full font-black bg-white/50 backdrop-blur-md">
        <Link href="/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Feed</Link>
      </Button>
    </div>
  );
}