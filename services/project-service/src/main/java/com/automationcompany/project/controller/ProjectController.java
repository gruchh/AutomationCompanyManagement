package com.automationcompany.project.controller;

import com.automationcompany.commondomain.dto.EmployeeReadDto;
import com.automationcompany.project.client.EmployeeWebClient;
import com.automationcompany.project.model.dto.ProjectCardDto;
import com.automationcompany.project.model.dto.ProjectCreateDto;
import com.automationcompany.project.model.dto.ProjectDto;
import com.automationcompany.project.model.dto.ProjectFilterDto;
import com.automationcompany.project.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping(path = "/api/public/projects", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final EmployeeWebClient employeeWebClient;

    @PostMapping
    public ResponseEntity<Mono<ProjectDto>> createProject(@RequestBody @Valid ProjectCreateDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.createProject(dto));
    }

    @GetMapping("/employees")
    public Flux<EmployeeReadDto> getAllEmployees() {
        return employeeWebClient.getAllEmployees();
    }

    @PostMapping("/cards/search")
    public ResponseEntity<List<ProjectCardDto>> searchProjectCards(@RequestBody ProjectFilterDto filterDto) {
        List<ProjectCardDto> cards = projectService.filterProjects(filterDto);
        return ResponseEntity.ok(cards);
    }
}