package com.automationcompany.employee.model.dto;

public record EmployeeDirectoryDto(
        Long id,
        String firstName,
        String lastName,
        String email) {
}
