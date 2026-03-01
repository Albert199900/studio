
import { redirect } from 'next/navigation';

export default function HomePage() {
  // Tunawapeleka moja kwa moja kwenye feed kuanza kutazama maudhui bila login
  redirect('/dashboard');
}
