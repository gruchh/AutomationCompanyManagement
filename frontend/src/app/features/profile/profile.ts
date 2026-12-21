import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import Keycloak from 'keycloak-js';
import { User } from '../../core/models/user';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, ArrowLeft, ExternalLink, ShieldCheck, UserRound } from 'lucide-angular';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [LucideAngularModule, RouterLink],
  templateUrl: './profile.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  private readonly keycloak = inject(Keycloak);
  private readonly auth = inject(AuthService);

  readonly user = signal<User | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly attributeEntries = computed(() => Object.entries(this.user()?.attributes ?? {}));
  readonly claimEntries = computed(() => Object.entries(this.user()?.claims ?? {}));

  readonly ArrowLeft = ArrowLeft;
  readonly ExternalLink = ExternalLink;
  readonly ShieldCheck = ShieldCheck;
  readonly UserRound = UserRound;

  async ngOnInit() {
    try {
      if (!this.keycloak.authenticated) {
        this.error.set('Sesja użytkownika nie jest aktywna.');
        return;
      }

      await this.auth.loadUserProfile();
      this.user.set(this.auth.user());
      if (!this.user()) {
        this.error.set('Nie udało się pobrać danych profilu z Keycloak.');
      }
    } catch {
      this.error.set('Wystąpił błąd podczas pobierania danych profilu.');
    } finally {
      this.loading.set(false);
    }
  }

  formatTimestamp(timestamp: number | undefined): string {
    if (!timestamp) {
      return 'Brak danych';
    }

    return new Date(timestamp * 1000).toLocaleString('pl-PL');
  }

  formatMilliseconds(timestamp: number | undefined): string {
    if (!timestamp) {
      return 'Brak danych';
    }

    return new Date(timestamp).toLocaleString('pl-PL');
  }

  formatValue(value: unknown): string {
    if (value === undefined || value === null || value === '') {
      return 'Brak danych';
    }
    if (typeof value === 'boolean') {
      return value ? 'Tak' : 'Nie';
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  }
}
