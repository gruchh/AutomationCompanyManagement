import { AuthService } from './../../../../core/services/auth.service';
import { Component, computed, effect, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Worm,
  Menu,
  LogOut,
  UserRound,
} from 'lucide-angular';
import { getVisibleMenuItems } from '../../../../shared/config/menu.config';

@Component({
  selector: 'app-dashboard-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './dashoboard-sidebar.html'
})
export class DashboardSidebar {
  private readonly auth = inject(AuthService);
  readonly user = this.auth.user;
  readonly menuItems = computed(() => getVisibleMenuItems(this.auth.user()));
  isMobileMenuOpen = false;

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  logout() {
    this.auth.logout();
  }

  readonly Menu = Menu;
  readonly LogOut = LogOut;
  readonly Worm = Worm;
  readonly UserRound = UserRound;

  constructor() {
    effect(() => {
      if (this.auth.isLoggedIn() && !this.user()) {
        void this.auth.loadUserProfile();
      }
    });
  }
}
