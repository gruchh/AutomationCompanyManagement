import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import Keycloak from 'keycloak-js';
import { User } from '../../core/models/user';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, ArrowLeft, ShieldCheck, UserRound } from 'lucide-angular';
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
  readonly ArrowLeft = ArrowLeft;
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

  formatBoolean(value: boolean | undefined): string {
    if (value === undefined) {
      return 'Brak danych';
    }
    return value ? 'Tak' : 'Nie';
  }
}
