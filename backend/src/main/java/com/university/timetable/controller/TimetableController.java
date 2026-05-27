package com.university.timetable.controller;

import com.university.timetable.dto.ApiResponse;
import com.university.timetable.dto.GenerateRequest;
import com.university.timetable.dto.TimetableDTO;
import com.university.timetable.service.TimetableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller for Timetable generation and retrieval APIs.
 * The core endpoint POST /api/timetable/generate triggers the
 * Activity Selection Algorithm to produce an optimized schedule.
 */
@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "http://localhost:3000")
public class TimetableController {

    @Autowired
    private TimetableService timetableService;

    /**
     * POST /api/timetable/generate
     * Trigger the Activity Selection Algorithm to generate a timetable.
     * Optionally filter by semester and/or department.
     */
    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> generateTimetable(
            @RequestBody(required = false) GenerateRequest request) {
        if (request == null) request = new GenerateRequest();
        List<TimetableDTO> timetable = timetableService.generateTimetable(request);
        return ResponseEntity.ok(ApiResponse.success(
                "Timetable generated successfully with " + timetable.size() + " entries", timetable));
    }

    /**
     * GET /api/timetable
     * Retrieve the complete timetable.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getAllTimetable() {
        return ResponseEntity.ok(ApiResponse.success("Timetable retrieved",
                timetableService.getAllTimetable()));
    }

    /**
     * GET /api/timetable/semester/{semester}
     * Retrieve timetable for a specific semester.
     */
    @GetMapping("/semester/{semester}")
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getTimetableBySemester(
            @PathVariable Integer semester) {
        return ResponseEntity.ok(ApiResponse.success("Timetable retrieved",
                timetableService.getTimetableBySemester(semester)));
    }

    /**
     * GET /api/timetable/department/{department}
     * Retrieve timetable for a specific department.
     */
    @GetMapping("/department/{department}")
    public ResponseEntity<ApiResponse<List<TimetableDTO>>> getTimetableByDepartment(
            @PathVariable String department) {
        return ResponseEntity.ok(ApiResponse.success("Timetable retrieved",
                timetableService.getTimetableByDepartment(department)));
    }

    /**
     * GET /api/timetable/stats
     * Retrieve dashboard statistics.
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        return ResponseEntity.ok(ApiResponse.success("Stats retrieved",
                timetableService.getDashboardStats()));
    }
}
