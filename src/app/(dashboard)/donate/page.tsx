
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Heart, CreditCard, Smartphone, ShieldCheck } from 'lucide-react';
import { mockCurrentUser } from '@/lib/data';

export default function DonatePage() {
  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Support Content Creators</h1>
        <p className="text-muted-foreground mt-2">
          Mchango wako unatusaidia kuendelea kutoa maudhui bora na kuboresha huduma za Kabonge General.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-6 w-6 text-primary" />
              Mitandao ya Simu
            </CardTitle>
            <CardDescription>Changia kwa kutumia M-Pesa, Tigo-Pesa au Airtel Money.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg text-center font-mono text-xl font-bold">
              {mockCurrentUser.mobileMoneyNumber}
            </div>
            <p className="text-sm text-center text-muted-foreground">
              Jina: {mockCurrentUser.name}
            </p>
            <Button className="w-full">Copy Number</Button>
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary" />
              Njia ya Benki
            </CardTitle>
            <CardDescription>Changia moja kwa moja kwenye akaunti ya benki.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg text-center font-mono text-lg font-bold">
              {mockCurrentUser.bankDetails}
            </div>
            <p className="text-sm text-center text-muted-foreground">
              Aina: Savings Account
            </p>
            <Button variant="outline" className="w-full">Tuma kwa Benki</Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-primary/5 border-dashed border-primary/30">
        <CardContent className="p-6 flex flex-col items-center text-center gap-4">
          <ShieldCheck className="h-12 w-12 text-primary" />
          <div>
            <h3 className="text-xl font-bold">Usalama wako ni muhimu</h3>
            <p className="text-muted-foreground text-sm mt-1">
              Malipo yote yanasimamiwa kwa usalama na teknolojia ya Kabonge General & Service.
            </p>
          </div>
          <div className="flex gap-4">
             <Heart className="h-6 w-6 text-red-500 fill-red-500" />
             <Heart className="h-6 w-6 text-red-500 fill-red-500" />
             <Heart className="h-6 w-6 text-red-500 fill-red-500" />
          </div>
        </CardContent>
      </Card>
      
      <div className="text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} Kabonge General & Service. Haki zote zimehifadhiwa.
      </div>
    </div>
  );
}
