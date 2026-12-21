import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { EmployeeManagementApi } from '../employees/service/generated';
import {
  EmployeeDirectoryApi,
  type EmployeeDirectoryEntry,
  type KeycloakUserOption,
} from '../employees/service/employee-directory-api.service';

@Component({
  selector: 'app-administration',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './administration.html',
})
export class Administration implements OnInit {
  private readonly employeeApi = inject(EmployeeManagementApi);
  private readonly directoryApi = inject(EmployeeDirectoryApi);

  readonly employees = signal<EmployeeDirectoryEntry[]>([]);
  readonly keycloakUsers = signal<KeycloakUserOption[]>([]);
  readonly selectedEmployeeId = signal<number | null>(null);
  readonly selectedKeycloakUserId = signal('');
  readonly keycloakSearch = signal('');
  readonly hasSearchedKeycloakUsers = signal(false);
  readonly isLoading = signal(true);
  readonly isSearching = signal(false);
  readonly isSaving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly searchError = signal<string | null>(null);
  readonly linkError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadEmployees();
  }

  onEmployeeChange(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.selectedEmployeeId.set(target.value ? Number(target.value) : null);
    }
  }

  onKeycloakSearchChange(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.keycloakSearch.set(target.value);
      this.keycloakUsers.set([]);
      this.selectedKeycloakUserId.set('');
      this.searchError.set(null);
      this.hasSearchedKeycloakUsers.set(false);
    }
  }

  onKeycloakUserChange(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.selectedKeycloakUserId.set(target.value);
    }
  }

  searchKeycloakUsers(event: Event): void {
    event.preventDefault();
    const search = this.keycloakSearch().trim();
    if (search.length < 2 || this.isSearching()) {
      return;
    }

    this.searchError.set(null);
    this.keycloakUsers.set([]);
    this.selectedKeycloakUserId.set('');
    this.hasSearchedKeycloakUsers.set(false);
    this.isSearching.set(true);

    this.directoryApi
      .searchKeycloakUsers(search)
      .pipe(finalize(() => this.isSearching.set(false)))
      .subscribe({
        next: (users) => {
          this.keycloakUsers.set(users);
          this.hasSearchedKeycloakUsers.set(true);
        },
        error: (error: unknown) => {
          console.error('Error searching Keycloak users:', error);
          this.searchError.set(
            error instanceof HttpErrorResponse && error.status === 503
              ? 'Katalog Keycloak jest chwilowo niedostępny. Spróbuj ponownie później.'
              : 'Nie udało się wyszukać użytkowników Keycloak.',
          );
        },
      });
  }

  linkAccount(event: Event): void {
    event.preventDefault();
    const employeeId = this.selectedEmployeeId();
    const keycloakUserId = this.selectedKeycloakUserId();

    if (employeeId === null || !keycloakUserId || this.isSaving()) {
      return;
    }

    this.linkError.set(null);
    this.successMessage.set(null);
    this.isSaving.set(true);

    this.employeeApi
      .linkKeycloakAccount({
        id: employeeId,
        keycloakAccountLinkDto: { keycloakUserId },
      })
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.selectedEmployeeId.set(null);
          this.selectedKeycloakUserId.set('');
          this.keycloakUsers.set([]);
          this.successMessage.set('Konto Keycloak zostało powiązane z pracownikiem.');
        },
        error: (error: unknown) => {
          console.error('Error linking employee to Keycloak account:', error);
          this.linkError.set(
            error instanceof HttpErrorResponse && error.status === 409
              ? 'To konto Keycloak jest już powiązane z innym pracownikiem.'
              : 'Nie udało się powiązać konta. Sprawdź identyfikator i uprawnienia administratora.',
          );
        },
      });
  }

  private loadEmployees(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.directoryApi
      .getEmployees()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (employees) =>
          this.employees.set(
            [...employees].sort((first, second) =>
              this.employeeName(first).localeCompare(this.employeeName(second), 'pl'),
            ),
          ),
        error: (error: unknown) => {
          console.error('Error loading employees for administration:', error);
          this.loadError.set('Nie udało się pobrać listy pracowników.');
        },
      });
  }

  employeeName(employee: EmployeeDirectoryEntry): string {
    return (
      [employee.firstName, employee.lastName].filter(Boolean).join(' ') ||
      `Pracownik #${employee.id}`
    );
  }
}
