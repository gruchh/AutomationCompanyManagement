import {
  type LucideIconData,
  LayoutDashboard,
  Inbox,
  Calendar,
  MessageCircle,
  ShieldCheck,
} from 'lucide-angular';
import type { User } from '../../core/models/user';

export interface MenuItem {
  icon: LucideIconData;
  label: string;
  route: string;
  requiredRole?: string;
}

export const MENU_ITEMS: MenuItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', route: '/dashboard' },
  { icon: Inbox, label: 'Pracownicy', route: '/dashboard/employees' },
  { icon: Calendar, label: 'Projekty', route: '/dashboard/projects' },
  { icon: MessageCircle, label: 'Wiadomości', route: '/dashboard/messages' },
  {
    icon: ShieldCheck,
    label: 'Administracja',
    route: '/dashboard/administration',
    requiredRole: 'ADMIN',
  },
];

export function getVisibleMenuItems(user: User | null): MenuItem[] {
  return MENU_ITEMS.filter((item) => {
    const requiredRole = item.requiredRole;
    return (
      !requiredRole ||
      user?.realmRoles?.includes(requiredRole) === true ||
      user?.resourceRoles?.some((resource) => resource.roles.includes(requiredRole)) === true
    );
  });
}
