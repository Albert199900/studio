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
    label: 'Music',
    icon: Music,
    tooltip: 'Sikiliza Muziki',
  },
  {
    href: '/chat',
    label: 'Chat',
    icon: MessageCircle,
    tooltip: 'Ujumbe',
  },
  {
    href: '/live',
    label: 'Live',
    icon: Video,
    tooltip: 'Nenda Live',
  },
  {
    href: '/reports',
    label: 'Reports',
    icon: FileText,
    tooltip: 'Ripoti za AI',
  },
  {
    href: '/profile',
    label: 'Profile',
    icon: User,
    tooltip: 'Wasifu Wangu',
  },
  {
    href: '/download',
    label: 'Pakua App',
    icon: Download,
    tooltip: 'Download WSendy App',
  },
];
