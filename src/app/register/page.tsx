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
import { MessageCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function RegisterPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Gmail',
        description: 'Haikuweza kuingia na Google. Jaribu tena.',
      });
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
      await updateProfile(userCredential.user, {
        displayName: name,
      });
      toast({
        title: 'Hongera!',
        description: 'Akaunti yako ya WSendy imetengenezwa.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya usajili',
        description: 'Haikuweza kutengeneza akaunti. Jaribu tena au tumia Gmail.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F0F2F5] p-4">
      <Card className="mx-auto max-w-sm w-full shadow-2xl border-none rounded-2xl overflow-hidden">
        <CardHeader className="space-y-1 text-center pb-2">
          <div className="flex justify-center items-center gap-2 mb-2">
            <MessageCircle className="h-8 w-8 text-[#2962FF] fill-[#2962FF]/10" />
            <h1 className="text-3xl font-extrabold text-[#2962FF] tracking-tighter">WSendy</h1>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900">Jisajili Bure</CardTitle>
          <CardDescription className="text-xs">
            Anza kutumia WSendy leo kukuza kipaji chako.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-semibold text-slate-700">Jina kamili</Label>
              <Input 
                id="name" 
                placeholder="Albert Kabonge" 
                className="bg-[#E8F0FE] border-none focus-visible:ring-1 focus-visible:ring-[#2962FF]"
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-slate-700">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Albertkabonge@gmail.com"
                className="bg-[#E8F0FE] border-none focus-visible:ring-1 focus-visible:ring-[#2962FF]"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" name="password" className="text-xs font-semibold text-slate-700">Password</Label>
              <Input 
                id="password" 
                type="password" 
                className="bg-[#F8F9FA] border-slate-200 focus-visible:ring-1 focus-visible:ring-[#2962FF]"
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full bg-[#2962FF] hover:bg-[#1E4BD8] text-white font-bold h-11" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Tengeneza Akaunti
            </Button>
          </form>
          
          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-2 text-slate-400">Au tumia</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            type="button" 
            className="w-full border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold h-11" 
            onClick={handleGoogleLogin} 
            disabled={loading}
          >
            {!loading ? (
              <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="#4285F4" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
            ) : (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Ingia na Google
          </Button>

          <div className="text-center text-xs text-slate-500">
            Tayari unayo akaunti?{' '}
            <Link href="/login" className="font-bold text-[#2962FF] hover:underline">
              Ingia hapa
            </Link>
          </div>
        </CardContent>
      </Card>
      
      {/* Floating User Indicator (Kama inavyoonekana kwenye picha) */}
      <div className="fixed bottom-4 left-4 bg-[#D32F2F] text-white px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold shadow-lg">
        <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">A</div>
        <span>Albert</span>
      </div>
    </div>
  );
}
