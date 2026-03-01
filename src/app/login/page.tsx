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
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // Inahakikisha mtumiaji anachagua akaunti ya Gmail kila wakati
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      toast({
        title: 'Karibu WSendy!',
        description: 'Umeingia kwa mafanikio kwa kutumia Gmail yako.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Hitilafu ya Gmail',
        description: error.message || 'Haikuweza kuingia na Google. Jaribu tena.',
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
        description: 'Email au password si sahihi.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Card className="mx-auto max-w-sm w-full shadow-2xl border-primary/20">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <MessageCircle className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold text-primary tracking-tighter">WSendy</h1>
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">Ingia Sasa</CardTitle>
          <CardDescription>
            Karibu WSendy - Tumia Gmail yako kuingia haraka.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Barua Pepe (Email)</Label>
              <Input
                id="email"
                type="email"
                placeholder="mfano@wsendy.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Nywila (Password)</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full font-semibold" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Ingia
            </Button>
          </form>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground font-medium">Au tumia</span>
            </div>
          </div>

          <Button variant="outline" type="button" className="w-full border-primary/30 hover:bg-primary/5 font-semibold" onClick={handleGoogleLogin} disabled={loading}>
            {!loading ? (
              <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
            ) : (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Ingia na Google (Gmail)
          </Button>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Huna akaunti?{' '}
            <Link href="/register" className="underline font-bold text-primary">
              Jisajili Bure hapa
            </Link>
          </div>
          
          <div className="mt-4 pt-4 border-t text-center">
            <p className="text-[10px] text-muted-foreground italic">
              Imetengenezwa na Kabonge General & Service
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
