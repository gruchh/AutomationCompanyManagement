package com.automationcompany.employee.exception;

public class KeycloakDirectoryUnavailableException extends RuntimeException {

    public KeycloakDirectoryUnavailableException(String message) {
        super(message);
    }

    public KeycloakDirectoryUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
