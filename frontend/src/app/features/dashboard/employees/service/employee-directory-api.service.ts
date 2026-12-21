import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface EmployeeDirectoryEntry {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface KeycloakUserOption {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}

@Injectable({ providedIn: 'root' })
export class EmployeeDirectoryApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.api.employeeServiceUrl}/api/employees`;

  getEmployees(): Observable<EmployeeDirectoryEntry[]> {
    return this.http.get<EmployeeDirectoryEntry[]>(`${this.apiUrl}/directory`);
  }

  searchKeycloakUsers(search: string): Observable<KeycloakUserOption[]> {
    const params = new HttpParams().set('search', search.trim());
    return this.http.get<KeycloakUserOption[]>(`${this.apiUrl}/keycloak-users`, { params });
  }
}
