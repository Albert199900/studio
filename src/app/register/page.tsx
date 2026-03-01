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
import { useAuth, useUser } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { useState, useEffect } from 'react';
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
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Gmail',
        description: 'Haikuweza kuingia na Google. Hakikisha intaneti ipo sawa.',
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
        description: 'Akaunti yako ya WSendy imetengenezwa kikamilifu.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Usajili',
        description: 'Haikuweza kutengeneza akaunti. Tunapendekeza utumie Google Login hapo juu kwa usalama zaidi.',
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
      <Card className="mx-auto max-w-sm w-full shadow-2xl border-none rounded-2xl overflow-hidden">
        <CardHeader className="space-y-1 text-center bg-white pb-6 pt-8">
          <div className="flex justify-center items-center gap-2 mb-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              <MessageCircle className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-black text-primary tracking-tighter">WSendy</h1>
          <CardTitle className="text-xl font-bold text-slate-900 mt-2">Jisajili Bure</CardTitle>
          <CardDescription className="text-sm px-6">
            Jiunge na jamii ya WSendy leo kukuza kipaji chako.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6 bg-white">
          <Button 
            variant="outline" 
            type="button" 
            className="w-full border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold h-14 text-lg shadow-sm transition-all mb-2" 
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
            Sajili na Gmail Moja kwa Moja
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-4 text-slate-400 font-bold">Au jaza maelezo</span>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-bold text-slate-600 ml-1">JINA KAMILI</Label>
              <Input 
                id="name" 
                placeholder="Albert Kabonge" 
                className="bg-slate-50 border-none h-12 focus-visible:ring-primary/20"
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-bold text-slate-600 ml-1">EMAIL</Label>
              <Input
                id="email"
                type="email"
                placeholder="albert@gmail.com"
                className="bg-slate-50 border-none h-12 focus-visible:ring-primary/20"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" name="password" className="text-xs font-bold text-slate-600 ml-1">NYWILA</Label>
              <Input 
                id="password" 
                type="password" 
                className="bg-slate-50 border-none h-12 focus-visible:ring-primary/20"
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 shadow-lg" disabled={loading}>
              Tengeneza Akaunti
            </Button>
          </form>
          
          <div className="text-center text-sm">
            <span className="text-slate-500">Tayari unayo akaunti? </span>
            <Link href="/login" className="font-bold text-primary hover:underline">
              Ingia Hapa
            </Link>
          </div>

          <div className="fixed bottom-6 left-6 bg-destructive text-white px-4 py-2 rounded-full flex items-center gap-2 text-xs font-bold shadow-2xl animate-bounce">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">A</div>
            <span>Albert Kabonge</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
