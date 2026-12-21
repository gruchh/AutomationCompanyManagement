package com.automationcompany.employee.service.keycloak;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record KeycloakUserRepresentation(
        String id,
        String username,
        String firstName,
        String lastName,
        String email,
        Boolean enabled) {
}
