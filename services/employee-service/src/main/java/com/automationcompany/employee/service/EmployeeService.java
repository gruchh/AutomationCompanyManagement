package com.automationcompany.employee.service;

import com.automationcompany.commondomain.dto.EmployeeSimpleDto;
import com.automationcompany.commondomain.dto.EmployeeReadDto;
import com.automationcompany.commondomain.dto.NotificationEventDto;
import com.automationcompany.employee.exception.EmployeeAlreadyExistsException;
import com.automationcompany.employee.exception.EmployeeNotFoundException;
import com.automationcompany.employee.mapper.EmployeeMapper;
import com.automationcompany.employee.mapper.NotificationMapper;
import com.automationcompany.employee.model.Employee;
import com.automationcompany.employee.model.dto.EmployeeCreateDto;
import com.automationcompany.employee.model.dto.EmployeeDirectoryDto;
import com.automationcompany.employee.model.dto.EmployeeUpdateDto;
import com.automationcompany.employee.model.dto.SendMessageDto;
import com.automationcompany.employee.repository.EmployeeRepository;
import com.automationcompany.employee.service.producer.NotificationProducer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper employeeMapper;
    private final NotificationMapper notificationMapper;
    private final NotificationProducer notificationProducer;

    @Transactional
    public EmployeeReadDto create(EmployeeCreateDto dto) {
        log.info("Creating new employee with email: {}", dto.getEmail());

        if (employeeRepository.existsByEmail(dto.getEmail())) {
            throw new EmployeeAlreadyExistsException("Employee with email " + dto.getEmail() + " already exists");
        }

        if (employeeRepository.existsByPesel(dto.getPesel())) {
            throw new EmployeeAlreadyExistsException("Employee with PESEL " + dto.getPesel() + " already exists");
        }

        Employee employee = employeeMapper.toEntity(dto);
        Employee saved = employeeRepository.save(employee);

        log.info("Employee created successfully with id: {}", saved.getId());
        return employeeMapper.toReadDTO(saved);
    }

    @Transactional
    public EmployeeReadDto update(Long id, EmployeeUpdateDto dto) {
        log.info("Updating employee with id: {}", id);
        Employee employee = getEmployeeEntityById(id);
        employeeMapper.updateEmployeeFromDto(dto, employee);
        Employee updated = employeeRepository.save(employee);
        log.info("Employee updated successfully with id: {}", id);
        return employeeMapper.toReadDTO(updated);
    }

    @Transactional(readOnly = true)
    public List<EmployeeReadDto> findAll() {
        log.info("Fetching all employees");
        return employeeRepository.findAll()
                .stream()
                .map(employeeMapper::toReadDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EmployeeDirectoryDto> findDirectory() {
        return employeeRepository.findAll()
                .stream()
                .map(employee -> new EmployeeDirectoryDto(
                        employee.getId(),
                        employee.getFirstName(),
                        employee.getLastName(),
                        employee.getEmail()))
                .toList();
    }

    @Transactional(readOnly = true)
    public EmployeeReadDto findById(Long id) {
        log.info("Fetching employee with id: {}", id);
        return employeeMapper.toReadDTO(getEmployeeEntityById(id));
    }

    @Transactional
    public void delete(Long id) {
        log.info("Deleting employee with id: {}", id);
        if (!employeeRepository.existsById(id)) {
            throw new EmployeeNotFoundException(id);
        }
        employeeRepository.deleteById(id);
        log.info("Employee deleted successfully with id: {}", id);
    }

    @Transactional(readOnly = true)
    public EmployeeSimpleDto getSimpleEmployeeById(Long id) {
        return employeeMapper.toSimpleDto(getEmployeeEntityById(id));
    }

    @Transactional(readOnly = true)
    public EmployeeSimpleDto getCurrentEmployee(Authentication authentication) {
        return employeeMapper.toSimpleDto(getEmployeeFromToken(authentication));
    }

    @Transactional
    public void linkKeycloakAccount(Long employeeId, String keycloakUserId) {
        Employee employee = getEmployeeEntityById(employeeId);
        employeeRepository.findByKeycloakUserId(keycloakUserId)
                .filter(linkedEmployee -> !Objects.equals(linkedEmployee.getId(), employeeId))
                .ifPresent(linkedEmployee -> {
                    throw new EmployeeAlreadyExistsException(
                            "Keycloak account is already linked to another employee");
                });

        employee.setKeycloakUserId(keycloakUserId);
        employeeRepository.save(employee);
    }

    @Transactional(readOnly = true)
    public void sendMessageToEmployee(Long recipientId, SendMessageDto request, Authentication authentication) {
        Employee sender = getEmployeeFromToken(authentication);

        Employee recipient = employeeRepository.findById(recipientId)
                .orElseThrow(() -> new EmployeeNotFoundException(recipientId));

        NotificationEventDto event = notificationMapper.toNotificationEvent(request, sender, recipient);
        notificationProducer.sendNotification(event);
    }

    private Employee getEmployeeEntityById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));
    }

    private Employee getEmployeeFromToken(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Jwt jwt)) {
            throw new IllegalArgumentException("A valid Keycloak access token is required");
        }

        String keycloakUserId = jwt.getSubject();
        if (keycloakUserId == null || keycloakUserId.isBlank()) {
            throw new IllegalArgumentException("Keycloak access token does not contain a subject");
        }

        return employeeRepository.findByKeycloakUserId(keycloakUserId)
                .orElseThrow(() -> new EmployeeNotFoundException(
                        "Current Keycloak account is not linked to an employee"));
    }
}