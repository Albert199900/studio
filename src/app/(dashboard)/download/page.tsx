import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Smartphone, Apple, ShieldCheck, Zap, Download } from 'lucide-react';

export default function DownloadPage() {
  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto py-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Pakua WSendy Bure</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Pata uzoefu bora zaidi wa WSendy moja kwa moja kwenye simu yako. Haraka, salama, na rahisi kutumia.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex flex-col border-primary/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-6 w-6 text-[#3DDC84]" />
              Android App
            </CardTitle>
            <CardDescription>Kwa watumiaji wa Samsung, Infinix, Tecno na simu nyingine za Android.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">✓ Inafanya kazi kuanzia Android 8.0+</li>
              <li className="flex items-center gap-2">✓ Ukubwa mdogo wa faili (15MB)</li>
              <li className="flex items-center gap-2">✓ Notifications za papo hapo</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full gap-2" size="lg">
              <Download className="h-5 w-5" /> Pakua APK sasa
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col border-primary/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Apple className="h-6 w-6 text-foreground" />
              iOS App
            </CardTitle>
            <CardDescription>Inakuja hivi karibuni kwenye Apple App Store.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
             <div className="bg-muted p-4 rounded-md text-center">
                <p className="text-sm font-medium">Bado tunaikamilisha kwa ajili ya iPhone yako.</p>
                <p className="text-xs text-muted-foreground mt-1">Tumia toleo la web kwa sasa kwa kujiunga (Add to Home Screen).</p>
             </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full gap-2" disabled size="lg">
              Coming Soon
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        <div className="flex flex-col items-center text-center p-4 bg-primary/5 rounded-xl">
           <Zap className="h-8 w-8 text-primary mb-2" />
           <h3 className="font-bold">Kasi ya Ajabu</h3>
           <p className="text-xs text-muted-foreground">App imeboreshwa kufanya kazi haraka hata kwenye mitandao dhaifu.</p>
        </div>
        <div className="flex flex-col items-center text-center p-4 bg-primary/5 rounded-xl">
           <ShieldCheck className="h-8 w-8 text-primary mb-2" />
           <h3 className="font-bold">Salama Kabisa</h3>
           <p className="text-xs text-muted-foreground">Maudhui yote yanakaguliwa na AI kuhakikisha usalama wako.</p>
        </div>
        <div className="flex flex-col items-center text-center p-4 bg-primary/5 rounded-xl">
           <Smartphone className="h-8 w-8 text-primary mb-2" />
           <h3 className="font-bold">Bure Milele</h3>
           <p className="text-xs text-muted-foreground">Hakuna gharama za siri za kupakua au kutumia WSendy.</p>
        </div>
      </div>

      <div className="text-center py-6 border-t mt-8">
        <p className="text-sm text-muted-foreground">
          Imeundwa kwa upendo na <strong>Kabonge General & Service</strong>.
        </p>
      </div>
    </div>
  );
}
