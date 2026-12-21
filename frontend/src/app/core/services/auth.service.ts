import Keycloak from 'keycloak-js';
import { effect, inject, Injectable, signal } from '@angular/core';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType } from 'keycloak-angular';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = inject(Keycloak);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);
  user = signal<User | null>(null);
  isLoggedIn = signal(false);

  constructor() {
    effect(() => {
      const event = this.keycloakSignal();
      if (event.type === KeycloakEventType.Ready) {
        this.isLoggedIn.set(this.keycloak.authenticated);
      } else if (event.type === KeycloakEventType.AuthLogout) {
        this.isLoggedIn.set(false);
        this.user.set(null);
      }
    });
  }

  async loadUserProfile() {
    if (this.keycloak.authenticated) {
      const profile = await this.keycloak.loadUserProfile();
      const token = this.keycloak.tokenParsed;
      const resourceRoles = Object.entries(this.keycloak.resourceAccess ?? {}).map(
        ([clientId, access]) => ({
          clientId,
          roles: access.roles ?? [],
        }),
      );

      this.user.set({
        name:
          [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
          profile?.username ||
          '',
        email: profile?.email,
        username: profile?.username,
        id: profile?.id,
        firstName: profile?.firstName,
        lastName: profile?.lastName,
        enabled: profile?.enabled,
        emailVerified: profile?.emailVerified,
        totp: profile?.totp,
        createdTimestamp: profile?.createdTimestamp,
        attributes: profile?.attributes,
        realmRoles: this.keycloak.realmAccess?.roles ?? token?.realm_access?.roles ?? [],
        resourceRoles,
        issuer: token?.iss,
        subject: token?.sub ?? this.keycloak.subject ?? profile?.id,
        sessionState: token?.session_state,
        authTime: token?.auth_time,
        issuedAt: token?.iat,
        expiresAt: token?.exp,
        authorizedParty: token?.azp,
        authenticationContextClassReference: token?.acr,
        authenticationMethodsReference: typeof token?.amr === 'string' ? [token.amr] : undefined,
        claims: token ? { ...token } : undefined,
      });
    }
  }

  login() {
    this.keycloak.login();
  }

  logout() {
    this.isLoggedIn.set(false);
    this.user.set(null);
    this.keycloak.logout({ redirectUri: window.location.origin });
  }
}
