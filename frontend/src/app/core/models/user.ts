export interface User {
  name: string;
  email?: string;
  username?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  enabled?: boolean;
  emailVerified?: boolean;
  totp?: boolean;
  createdTimestamp?: number;
  attributes?: Record<string, unknown>;
  realmRoles?: string[];
  resourceRoles?: ResourceRole[];
  issuer?: string;
  subject?: string;
  sessionState?: string;
  authTime?: number;
  issuedAt?: number;
  expiresAt?: number;
  authorizedParty?: string;
  authenticationContextClassReference?: string;
  authenticationMethodsReference?: string[];
  claims?: Record<string, unknown>;
}

export interface ResourceRole {
  clientId: string;
  roles: string[];
}
