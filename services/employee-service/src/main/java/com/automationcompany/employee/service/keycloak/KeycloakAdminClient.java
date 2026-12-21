package com.automationcompany.employee.service.keycloak;

import com.automationcompany.employee.config.KeycloakAdminProperties;
import com.automationcompany.employee.exception.KeycloakDirectoryUnavailableException;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.Instant;
import java.util.List;

@Component
public class KeycloakAdminClient {

    private static final long TOKEN_EXPIRY_SKEW_SECONDS = 30;
    private static final int SEARCH_RESULT_LIMIT = 20;
    private static final ParameterizedTypeReference<List<KeycloakUserRepresentation>> USER_LIST_TYPE =
            new ParameterizedTypeReference<>() {};

    private final KeycloakAdminProperties properties;
    private final RestClient restClient = RestClient.create();
    private volatile CachedToken cachedToken;

    public KeycloakAdminClient(KeycloakAdminProperties properties) {
        this.properties = properties;
    }

    public List<KeycloakUserRepresentation> searchUsers(String search) {
        ensureConfigured();
        URI uri = UriComponentsBuilder.fromUriString(baseUrl())
                .pathSegment("admin", "realms", properties.realm(), "users")
                .queryParam("search", search)
                .queryParam("first", 0)
                .queryParam("max", SEARCH_RESULT_LIMIT)
                .queryParam("briefRepresentation", true)
                .build()
                .encode()
                .toUri();

        try {
            List<KeycloakUserRepresentation> users = restClient.get()
                    .uri(uri)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken())
                    .retrieve()
                    .body(USER_LIST_TYPE);
            if (users == null) {
                throw new KeycloakDirectoryUnavailableException("Keycloak returned an empty user response.");
            }
            return users;
        } catch (RestClientException exception) {
            throw new KeycloakDirectoryUnavailableException("Unable to search the Keycloak user directory.", exception);
        }
    }

    private String accessToken() {
        CachedToken currentToken = cachedToken;
        if (isTokenValid(currentToken)) {
            return currentToken.value();
        }

        synchronized (this) {
            currentToken = cachedToken;
            if (isTokenValid(currentToken)) {
                return currentToken.value();
            }

            MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
            form.add("grant_type", "client_credentials");
            form.add("client_id", properties.clientId());
            form.add("client_secret", properties.clientSecret());

            URI tokenUri = UriComponentsBuilder.fromUriString(baseUrl())
                    .pathSegment("realms", properties.realm(), "protocol", "openid-connect", "token")
                    .build()
                    .toUri();

            try {
                TokenResponse tokenResponse = restClient.post()
                        .uri(tokenUri)
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(form)
                        .retrieve()
                        .body(TokenResponse.class);
                if (tokenResponse == null || !StringUtils.hasText(tokenResponse.accessToken())) {
                    throw new KeycloakDirectoryUnavailableException("Keycloak returned an invalid access token.");
                }

                long expiresIn = tokenResponse.expiresIn() == null ? 60 : tokenResponse.expiresIn();
                cachedToken = new CachedToken(
                        tokenResponse.accessToken(),
                        Instant.now().plusSeconds(expiresIn));
                return cachedToken.value();
            } catch (RestClientException exception) {
                throw new KeycloakDirectoryUnavailableException("Unable to authenticate with Keycloak.", exception);
            }
        }
    }

    private boolean isTokenValid(CachedToken token) {
        return token != null && token.expiresAt().isAfter(Instant.now().plusSeconds(TOKEN_EXPIRY_SKEW_SECONDS));
    }

    private void ensureConfigured() {
        if (!StringUtils.hasText(properties.baseUrl())
                || !StringUtils.hasText(properties.realm())
                || !StringUtils.hasText(properties.clientId())
                || !StringUtils.hasText(properties.clientSecret())) {
            throw new KeycloakDirectoryUnavailableException(
                    "Keycloak Admin API client credentials are not configured.");
        }
    }

    private String baseUrl() {
        return properties.baseUrl().replaceAll("/+$", "");
    }

    private record CachedToken(String value, Instant expiresAt) {}

    private record TokenResponse(
            @JsonProperty("access_token") String accessToken,
            @JsonProperty("expires_in") Long expiresIn) {}
}
