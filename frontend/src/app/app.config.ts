import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { provideKeycloakAngular } from './keycloak.config';
import { environment } from '../environments/environment';
import { BASE_PATH as EMPLOYEE_BASE_PATH } from './features/dashboard/employees/service/generated';
import { BASE_PATH as NOTIFICATION_BASE_PATH } from './features/dashboard/notifications/service/generated';
import { BASE_PATH as PROJECT_BASE_PATH } from './features/dashboard/projects/service/generated';
import { includeBearerTokenInterceptor } from 'keycloak-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
    provideKeycloakAngular(),
    { provide: EMPLOYEE_BASE_PATH, useValue: environment.api.employeeServiceUrl },
    { provide: NOTIFICATION_BASE_PATH, useValue: environment.api.notificationServiceUrl },
    { provide: PROJECT_BASE_PATH, useValue: environment.api.projectServiceUrl },
  ],
};
