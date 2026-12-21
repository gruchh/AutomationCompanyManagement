import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { EmployeeManagementApi, type EmployeeReadDto } from '../employees/service/generated';

interface EmployeeOption {
  id: number;
  name: string;
  email?: string;
}

@Component({
  selector: 'app-administration',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './administration.html',
})
export class Administration implements OnInit {
  private readonly employeeApi = inject(EmployeeManagementApi);

  readonly employees = signal<EmployeeOption[]>([]);
  readonly selectedEmployeeId = signal<number | null>(null);
  readonly keycloakUserId = signal('');
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  readonly loadError = signal<string | null>(null);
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

  onKeycloakUserIdChange(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.keycloakUserId.set(target.value);
    }
  }

  linkAccount(event: Event): void {
    event.preventDefault();
    const employeeId = this.selectedEmployeeId();
    const keycloakUserId = this.keycloakUserId().trim();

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
          this.keycloakUserId.set('');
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

    this.employeeApi
      .getAll()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (employees) => this.employees.set(this.toEmployeeOptions(employees)),
        error: (error: unknown) => {
          console.error('Error loading employees for administration:', error);
          this.loadError.set('Nie udało się pobrać listy pracowników.');
        },
      });
  }

  private toEmployeeOptions(employees: EmployeeReadDto[]): EmployeeOption[] {
    return employees
      .filter((employee): employee is EmployeeReadDto & { id: number } => employee.id !== undefined)
      .map((employee) => ({
        id: employee.id,
        name:
          [employee.firstName, employee.lastName].filter(Boolean).join(' ') ||
          `Pracownik #${employee.id}`,
        email: employee.email,
      }))
      .sort((first, second) => first.name.localeCompare(second.name, 'pl'));
  }
}
