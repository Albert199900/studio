import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Heart, CreditCard, Smartphone, ShieldCheck, Landmark, Wallet } from 'lucide-react';
import { mockCurrentUser } from '@/lib/data';

export default function DonatePage() {
  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">Malipo na Michango</h1>
        <p className="text-muted-foreground text-lg">
          Lipia huduma za platform au mchangie muundaji wa maudhui unayempenda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sehemu ya Mmiliki (Platform) */}
        <Card className="border-primary bg-primary/5 shadow-lg md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Landmark className="h-6 w-6" />
              Ada ya Platform
            </CardTitle>
            <CardDescription>Malipo kwa ajili ya Kabonge General & Service ili kuendelea kutoa huduma bora.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="bg-white p-4 rounded-md border border-primary/20">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Akaunti ya Benki (Owner)</p>
                <p className="text-lg font-mono font-bold">CRDB: 01523456789</p>
                <p className="text-sm">Jina: Kabonge General & Service</p>
             </div>
             <div className="bg-white p-4 rounded-md border border-primary/20">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Namba ya Malipo (LIPA Namba)</p>
                <p className="text-lg font-mono font-bold">5467821</p>
                <p className="text-sm">Mtandao: Vodacom / Tigo</p>
             </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full">Thibitisha Malipo</Button>
          </CardFooter>
        </Card>

        {/* Sehemu ya Creators */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-red-500" />
              Mchangie Muundaji (Creator Support)
            </CardTitle>
            <CardDescription>Fedha hizi zinaenda moja kwa moja kwa muundaji unayemtaka.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-muted rounded-lg flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-primary" />
                <span className="font-semibold">Mobile Money</span>
              </div>
              <p className="text-xl font-mono font-bold">{mockCurrentUser.mobileMoneyNumber}</p>
              <p className="text-xs text-muted-foreground">Jina la Mpokeaji: {mockCurrentUser.name}</p>
              <Button size="sm" variant="outline" className="mt-2">Copy Number</Button>
            </div>
            <div className="p-4 bg-muted rounded-lg flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <span className="font-semibold">Bank Transfer</span>
              </div>
              <p className="text-sm font-mono font-bold">{mockCurrentUser.bankDetails}</p>
              <p className="text-xs text-muted-foreground">Jina la Benki: NMB</p>
              <Button size="sm" variant="outline" className="mt-2">Copy Account</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-accent/10 border-dashed border-accent">
        <CardContent className="p-8 flex flex-col items-center text-center gap-4">
          <ShieldCheck className="h-16 w-16 text-accent" />
          <div className="max-w-2xl">
            <h3 className="text-2xl font-bold">Mfumo Salama wa Malipo</h3>
            <p className="text-muted-foreground mt-2">
              Kila muamala unaofanyika unakaguliwa na timu ya usalama ya **Kabonge General & Service**. Tunahakikisha fedha zako zinafika salama kwa muhusika.
            </p>
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center py-4 border-t text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} Kabonge General & Service. Haki zote zimehifadhiwa.
      </div>
    </div>
  );
}
