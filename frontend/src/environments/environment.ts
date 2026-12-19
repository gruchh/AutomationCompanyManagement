export const environment = {
  production: false,
  keycloak: {
    config: {
      url: 'http://localhost:8180',
      realm: 'automation-company-management-system',
      clientId: 'frontend',
    },
  },
  api: {
    employeeServiceUrl: 'http://localhost:8080/employee-service',
    notificationServiceUrl: 'http://localhost:8080/notification-service',
    projectServiceUrl: 'http://localhost:8080/project-service',
  },
};