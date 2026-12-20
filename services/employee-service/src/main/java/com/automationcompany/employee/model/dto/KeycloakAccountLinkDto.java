package com.automationcompany.employee.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class KeycloakAccountLinkDto {

    @NotBlank
    @Size(max = 255)
    private String keycloakUserId;
}
