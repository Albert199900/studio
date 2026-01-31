import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Heart, Phone, MessageSquareText } from 'lucide-react';
import Link from 'next/link';

export default function DonatePage() {
  const phoneNumber = '0755050494';
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">Support WSendy</h1>
        <p className="text-muted-foreground">
          Your contribution helps us improve the app.
        </p>
      </div>

      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Heart className="h-12 w-12 text-primary" />
          </div>
          <CardTitle>Changia maendeleo ya W Sendy</CardTitle>
          <CardDescription>
            Your support is greatly appreciated!
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-2xl font-bold tracking-wider">📞 {phoneNumber}</p>
          <div className="flex gap-4">
            <Button asChild>
              <Link href={`tel:${phoneNumber}`}>
                <Phone className="mr-2 h-4 w-4" />
                Call to Donate
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href={`sms:${phoneNumber}`}>
                <MessageSquareText className="mr-2 h-4 w-4" />
                SMS to Donate
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
