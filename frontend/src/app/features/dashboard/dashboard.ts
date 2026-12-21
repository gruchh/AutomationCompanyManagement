import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { firstValueFrom } from 'rxjs';
import { Briefcase, CheckCircle, Clock, LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { EmployeeManagementApi, EmployeeSimpleDto } from './employees/service/generated';
import { ProjectCardDto, ProjectControllerApi, ProjectFilterDto } from './projects/service/generated';

const STATUS_LABELS: Record<string, string> = {
  PLANNING: 'Planowanie',
  IN_PROGRESS: 'W trakcie',
  ON_HOLD: 'Wstrzymany',
  COMPLETED: 'Zakończony',
  CANCELLED: 'Anulowany',
};

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly keycloak = inject(Keycloak);
  private readonly employeeApi = inject(EmployeeManagementApi);
  private readonly projectApi = inject(ProjectControllerApi);

  readonly user = this.auth.user;
  readonly isAdmin = [
    ...(this.keycloak.realmAccess?.roles ?? []),
    ...Object.values(this.keycloak.resourceAccess ?? {}).flatMap((access) => access.roles ?? []),
  ].some((role) => role.toLocaleUpperCase() === 'ADMIN');
  readonly projects = signal<ProjectCardDto[]>([]);
  readonly isLoading = signal(true);
  readonly error = signal<string | null>(null);

  readonly firstName = computed(() => this.user()?.name.trim().split(/\s+/)[0] || 'użytkowniku');
  readonly initials = computed(() => {
    const name = this.user()?.name.trim() ?? '';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toLocaleUpperCase())
      .join('');
  });
  readonly stats = computed(() => {
    const projects = this.projects();
    return {
      total: projects.length,
      inProgress: projects.filter((project) => project.status === 'IN_PROGRESS').length,
      completed: projects.filter((project) => project.status === 'COMPLETED').length,
    };
  });

  readonly BriefcaseIcon = Briefcase;
  readonly CheckCircleIcon = CheckCircle;
  readonly ClockIcon = Clock;

  async ngOnInit(): Promise<void> {
    try {
      if (!this.user()) {
        await this.auth.loadUserProfile();
      }

      if (this.isAdmin) {
        const projects = await firstValueFrom(
          this.projectApi.searchProjectCards({
            projectFilterDto: {
              sortBy: ProjectFilterDto.SortByEnum.StartDate,
              sortDirection: ProjectFilterDto.SortDirectionEnum.Desc,
            },
          }),
        );
        this.setProjects(projects);
        return;
      }

      let employee: EmployeeSimpleDto;
      try {
        employee = await firstValueFrom(this.employeeApi.getCurrentEmployee());
      } catch (error) {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.error.set(
            'Twoje konto Keycloak nie jest powiązane z pracownikiem. Poproś administratora o przypisanie konta.',
          );
          return;
        }
        throw error;
      }

      if (employee?.id === undefined) {
        this.error.set('Nie znaleziono profilu pracownika powiązanego z Twoim kontem Keycloak.');
        return;
      }

      const [assignedProjects, managedProjects] = await Promise.all([
        firstValueFrom(
          this.projectApi.searchProjectCards({
            projectFilterDto: {
              employeeId: employee.id,
              sortBy: ProjectFilterDto.SortByEnum.StartDate,
              sortDirection: ProjectFilterDto.SortDirectionEnum.Desc,
            },
          }),
        ),
        firstValueFrom(
          this.projectApi.searchProjectCards({
            projectFilterDto: {
              managerId: employee.id,
              sortBy: ProjectFilterDto.SortByEnum.StartDate,
              sortDirection: ProjectFilterDto.SortDirectionEnum.Desc,
            },
          }),
        ),
      ]);
      this.setProjects([...assignedProjects, ...managedProjects]);
    } catch (error) {
      console.error('Load dashboard data error', error);
      this.error.set('Nie udało się załadować podsumowania. Spróbuj ponownie później.');
    } finally {
      this.isLoading.set(false);
    }
  }

  statusLabel(status?: string): string {
    return status ? (STATUS_LABELS[status] ?? status) : 'Brak statusu';
  }

  private setProjects(projects: ProjectCardDto[]): void {
    const uniqueProjects = Array.from(
      new Map(projects.map((project) => [project.id, project])).values(),
    ).sort((first, second) => (second.startDate ?? '').localeCompare(first.startDate ?? ''));
    this.projects.set(uniqueProjects);
  }
}
