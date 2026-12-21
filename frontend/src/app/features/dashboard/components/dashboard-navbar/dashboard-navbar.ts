import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Search, Bell, Menu, LogOut, UserRound } from 'lucide-angular';
import { AuthService } from '../../../../core/services/auth.service';
import { BrandLockup } from '../../../../shared/brand-lockup/brand-lockup';
import { getVisibleMenuItems } from '../../../../shared/config/menu.config';

@Component({
  selector: 'app-dashboard-navbar',
  standalone: true,
  imports: [LucideAngularModule, RouterLink, BrandLockup],
  templateUrl: './dashboard-navbar.html',
})
export class DashboardNavbar {
  private readonly auth = inject(AuthService);

  isMenuOpen = input.required<boolean>();
  isMenuOpenChange = output<boolean>();
  readonly menuItems = computed(() => getVisibleMenuItems(this.auth.user()));

  toggleMenu() {
    this.isMenuOpenChange.emit(!this.isMenuOpen());
  }

  closeMenu() {
    this.isMenuOpenChange.emit(false);
  }

  readonly Search = Search;
  readonly Bell = Bell;
  readonly Menu = Menu;
  readonly LogOut = LogOut;
  readonly UserRound = UserRound;

  logout(): void {
    this.auth.logout();
  }
}
