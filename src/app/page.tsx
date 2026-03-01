
import { redirect } from 'next/navigation';

export default function HomePage() {
  // Badala ya kulazimisha login, tunawapeleka kwenye dashboard/feed kwanza
  redirect('/dashboard');
}
