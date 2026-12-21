package com.automationcompany.employee.service;

import com.automationcompany.employee.exception.KeycloakDirectoryUnavailableException;
import com.automationcompany.employee.model.dto.KeycloakUserOptionDto;
import com.automationcompany.employee.service.keycloak.KeycloakAdminClient;
import com.automationcompany.employee.service.keycloak.KeycloakUserRepresentation;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class KeycloakUserDirectoryService {

    private static final int MAX_SEARCH_LENGTH = 100;

    private final KeycloakAdminClient keycloakAdminClient;

    public List<KeycloakUserOptionDto> searchUsers(String search) {
        String query = search == null ? "" : search.trim();
        if (query.length() < 2 || query.length() > MAX_SEARCH_LENGTH) {
            throw new IllegalArgumentException("Search must contain between 2 and 100 characters.");
        }

        List<KeycloakUserRepresentation> users = keycloakAdminClient.searchUsers(query);
        return users.stream()
                .filter(user -> user.enabled() == null || user.enabled())
                .filter(user -> StringUtils.hasText(user.id()) && StringUtils.hasText(user.username()))
                .map(user -> new KeycloakUserOptionDto(
                        user.id(),
                        user.username(),
                        user.firstName(),
                        user.lastName(),
                        user.email()))
                .toList();
    }
}
