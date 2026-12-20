package com.automationcompany.employee.repository;

import com.automationcompany.employee.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmail(String email);
    Optional<Employee> findByKeycloakUserId(String keycloakUserId);
    boolean existsByEmail(String email);
    boolean existsByPesel(String pesel);
}