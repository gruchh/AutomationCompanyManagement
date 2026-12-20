package com.automationcompany.employee.service;

import com.automationcompany.commondomain.dto.EmployeeSimpleDto;
import com.automationcompany.employee.exception.EmployeeAlreadyExistsException;
import com.automationcompany.employee.mapper.EmployeeMapper;
import com.automationcompany.employee.mapper.NotificationMapper;
import com.automationcompany.employee.model.Employee;
import com.automationcompany.employee.repository.EmployeeRepository;
import com.automationcompany.employee.service.producer.NotificationProducer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private EmployeeMapper employeeMapper;

    @Mock
    private NotificationMapper notificationMapper;

    @Mock
    private NotificationProducer notificationProducer;

    @InjectMocks
    private EmployeeService employeeService;

    @Test
    void getCurrentEmployeeResolvesByTokenSubjectInsteadOfEmail() {
        Employee employee = Employee.builder().id(12L).build();
        EmployeeSimpleDto expected = EmployeeSimpleDto.builder().id(12L).build();
        Jwt jwt = Jwt.withTokenValue("token")
                .header("alg", "none")
                .subject("keycloak-subject")
                .claim("email", "changed@example.com")
                .build();
        JwtAuthenticationToken authentication = new JwtAuthenticationToken(jwt);

        when(employeeRepository.findByKeycloakUserId("keycloak-subject")).thenReturn(Optional.of(employee));
        when(employeeMapper.toSimpleDto(employee)).thenReturn(expected);

        assertSame(expected, employeeService.getCurrentEmployee(authentication));

        verify(employeeRepository).findByKeycloakUserId("keycloak-subject");
        verify(employeeRepository, never()).findByEmail("changed@example.com");
    }

    @Test
    void linkKeycloakAccountStoresSubjectForEmployee() {
        Employee employee = Employee.builder().id(12L).build();
        when(employeeRepository.findById(12L)).thenReturn(Optional.of(employee));
        when(employeeRepository.findByKeycloakUserId("keycloak-subject")).thenReturn(Optional.empty());

        employeeService.linkKeycloakAccount(12L, "keycloak-subject");

        assertEquals("keycloak-subject", employee.getKeycloakUserId());
        verify(employeeRepository).save(employee);
    }

    @Test
    void linkKeycloakAccountRejectsSubjectAlreadyLinkedToAnotherEmployee() {
        Employee target = Employee.builder().id(12L).build();
        Employee other = Employee.builder().id(34L).build();
        when(employeeRepository.findById(12L)).thenReturn(Optional.of(target));
        when(employeeRepository.findByKeycloakUserId("keycloak-subject")).thenReturn(Optional.of(other));

        assertThrows(
                EmployeeAlreadyExistsException.class,
                () -> employeeService.linkKeycloakAccount(12L, "keycloak-subject"));
    }
}
