package com.university.timetable.controller;

import com.university.timetable.dto.ApiResponse;
import com.university.timetable.dto.SubjectDTO;
import com.university.timetable.service.SubjectService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for Subject management APIs.
 */
@RestController
@RequestMapping("/api/subjects")
@CrossOrigin(origins = "http://localhost:3000")
public class SubjectController {

    @Autowired
    private SubjectService subjectService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SubjectDTO>>> getAllSubjects() {
        return ResponseEntity.ok(ApiResponse.success("Subjects retrieved",
                subjectService.getAllSubjects()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SubjectDTO>> getSubjectById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Subject retrieved",
                subjectService.getSubjectById(id)));
    }

    @GetMapping("/semester/{semester}")
    public ResponseEntity<ApiResponse<List<SubjectDTO>>> getSubjectsBySemester(
            @PathVariable Integer semester) {
        return ResponseEntity.ok(ApiResponse.success("Subjects retrieved",
                subjectService.getSubjectsBySemester(semester)));
    }

    @GetMapping("/department/{department}")
    public ResponseEntity<ApiResponse<List<SubjectDTO>>> getSubjectsByDepartment(
            @PathVariable String department) {
        return ResponseEntity.ok(ApiResponse.success("Subjects retrieved",
                subjectService.getSubjectsByDepartment(department)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SubjectDTO>> createSubject(
            @Valid @RequestBody SubjectDTO dto) {
        SubjectDTO created = subjectService.createSubject(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Subject created successfully", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SubjectDTO>> updateSubject(
            @PathVariable Long id, @Valid @RequestBody SubjectDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Subject updated successfully",
                subjectService.updateSubject(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        return ResponseEntity.ok(ApiResponse.success("Subject deleted successfully"));
    }
}
