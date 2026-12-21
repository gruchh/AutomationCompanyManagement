import { AuthService } from './../../../../core/services/auth.service';
import { Component, computed, effect, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Menu,
  LogOut,
  UserRound,
} from 'lucide-angular';
import { BrandLockup } from '../../../../shared/brand-lockup/brand-lockup';
import { getVisibleMenuItems } from '../../../../shared/config/menu.config';

@Component({
  selector: 'app-dashboard-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, BrandLockup],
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
  readonly UserRound = UserRound;

  constructor() {
    effect(() => {
      if (this.auth.isLoggedIn() && !this.user()) {
        void this.auth.loadUserProfile();
      }
    });
  }
}
