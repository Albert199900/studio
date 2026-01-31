import { LayoutDashboard, MessageCircle, FileText, Heart } from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tooltip: string;
};

export const navItems: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    tooltip: 'Dashboard',
  },
  {
    href: '/chat',
    label: 'Chat',
    icon: MessageCircle,
    tooltip: 'Chat',
  },
  {
    href: '/reports',
    label: 'Reports',
    icon: FileText,
    tooltip: 'Reports',
  },
  {
    href: '/donate',
    label: 'Donate',
    icon: Heart,
    tooltip: 'Support Us',
  },
];
