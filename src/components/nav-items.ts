import { LayoutDashboard, MessageCircle, FileText, Heart, Video, User, Download, Music } from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tooltip: string;
};

export const navItems: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Feed',
    icon: LayoutDashboard,
    tooltip: 'Maudhui ya Feed',
  },
  {
    href: '/music',
    label: 'Muziki',
    icon: Music,
    tooltip: 'Sikiliza Muziki wa Tanzania',
  },
  {
    href: '/chat',
    label: 'Chat',
    icon: MessageCircle,
    tooltip: 'Ujumbe na Maongezi',
  },
  {
    href: '/live',
    label: 'Live',
    icon: Video,
    tooltip: 'Nenda Live Sasa',
  },
  {
    href: '/reports',
    label: 'Ripoti',
    icon: FileText,
    tooltip: 'Ripoti za AI',
  },
  {
    href: '/profile',
    label: 'Wasifu',
    icon: User,
    tooltip: 'Wasifu Wangu',
  },
  {
    href: '/download',
    label: 'Pakua App',
    icon: Download,
    tooltip: 'Pakua WSendy APK',
  },
];
