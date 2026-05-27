package com.university.timetable.controller;

import com.university.timetable.dto.ApiResponse;
import com.university.timetable.dto.FacultyDTO;
import com.university.timetable.service.FacultyService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for Faculty management APIs.
 */
@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "http://localhost:3000")
public class FacultyController {

    @Autowired
    private FacultyService facultyService;

    /**
     * GET /api/faculty
     * Retrieve all active faculty members.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<FacultyDTO>>> getAllFaculty() {
        List<FacultyDTO> faculty = facultyService.getAllFaculty();
        return ResponseEntity.ok(ApiResponse.success("Faculty retrieved successfully", faculty));
    }

    /**
     * GET /api/faculty/{id}
     * Retrieve a specific faculty member by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FacultyDTO>> getFacultyById(@PathVariable Long id) {
        FacultyDTO faculty = facultyService.getFacultyById(id);
        return ResponseEntity.ok(ApiResponse.success("Faculty retrieved successfully", faculty));
    }

    /**
     * GET /api/faculty/department/{department}
     * Retrieve faculty by department.
     */
    @GetMapping("/department/{department}")
    public ResponseEntity<ApiResponse<List<FacultyDTO>>> getFacultyByDepartment(
            @PathVariable String department) {
        List<FacultyDTO> faculty = facultyService.getFacultyByDepartment(department);
        return ResponseEntity.ok(ApiResponse.success("Faculty retrieved successfully", faculty));
    }

    /**
     * POST /api/faculty
     * Create a new faculty member.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<FacultyDTO>> createFaculty(
            @Valid @RequestBody FacultyDTO dto) {
        FacultyDTO created = facultyService.createFaculty(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Faculty created successfully", created));
    }

    /**
     * PUT /api/faculty/{id}
     * Update an existing faculty member.
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FacultyDTO>> updateFaculty(
            @PathVariable Long id, @Valid @RequestBody FacultyDTO dto) {
        FacultyDTO updated = facultyService.updateFaculty(id, dto);
        return ResponseEntity.ok(ApiResponse.success("Faculty updated successfully", updated));
    }

    /**
     * DELETE /api/faculty/{id}
     * Soft delete a faculty member.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFaculty(@PathVariable Long id) {
        facultyService.deleteFaculty(id);
        return ResponseEntity.ok(ApiResponse.success("Faculty deleted successfully"));
    }
}
