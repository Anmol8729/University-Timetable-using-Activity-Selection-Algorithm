package com.university.timetable.service;

import com.university.timetable.algorithm.ActivitySelectionScheduler;
import com.university.timetable.algorithm.ActivitySelectionScheduler.Activity;
import com.university.timetable.dto.GenerateRequest;
import com.university.timetable.dto.TimetableDTO;
import com.university.timetable.exception.ResourceNotFoundException;
import com.university.timetable.model.*;
import com.university.timetable.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Service layer for Timetable generation and retrieval.
 * Orchestrates the Activity Selection Algorithm to produce
 * a clash-free, optimized university timetable.
 */
@Service
public class TimetableService {

    @Autowired private TimetableRepository timetableRepository;
    @Autowired private SubjectRepository subjectRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private TimeSlotRepository timeSlotRepository;
    @Autowired private ActivitySelectionScheduler scheduler;

    // Days of the week for scheduling
    private static final String[] DAYS = {
        "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"
    };

    /**
     * Generate a timetable using the Activity Selection Algorithm.
     *
     * Process:
     * 1. Fetch subjects, rooms, and time slots from DB
     * 2. Generate all candidate activities for each day
     * 3. Run the Greedy Activity Selection Algorithm
     * 4. Persist the selected non-overlapping schedule
     *
     * @param request Contains optional semester/department filter and academic year
     * @return List of generated timetable entries
     */
    @Transactional
    public List<TimetableDTO> generateTimetable(GenerateRequest request) {
        String academicYear = request.getAcademicYear() != null
                ? request.getAcademicYear() : "2024-2025";

        // Step 1: Fetch subjects based on filter
        List<Subject> subjects;
        if (request.getSemester() != null && request.getDepartment() != null) {
            subjects = subjectRepository.findBySemesterAndDepartmentAndIsActiveTrue(
                    request.getSemester(), request.getDepartment());
        } else if (request.getSemester() != null) {
            subjects = subjectRepository.findBySemesterAndIsActiveTrue(request.getSemester());
        } else if (request.getDepartment() != null) {
            subjects = subjectRepository.findByDepartmentAndIsActiveTrue(request.getDepartment());
        } else {
            subjects = subjectRepository.findByIsActiveTrue();
        }

        if (subjects.isEmpty()) {
            throw new ResourceNotFoundException("No active subjects found for the given criteria");
        }

        // Step 2: Fetch available rooms and time slots
        List<Room> rooms = roomRepository.findByIsActiveTrue();
        List<TimeSlot> timeSlots = timeSlotRepository.findByIsActiveTrueOrderByStartTime();

        if (rooms.isEmpty()) {
            throw new ResourceNotFoundException("No active rooms available for scheduling");
        }
        if (timeSlots.isEmpty()) {
            throw new ResourceNotFoundException("No active time slots available for scheduling");
        }

        // Step 3: Clear existing timetable for this scope before regenerating
        if (request.getSemester() != null && request.getDepartment() != null) {
            timetableRepository.deleteBySemesterAndDepartment(
                    request.getSemester(), request.getDepartment());
        } else {
            timetableRepository.deleteByAcademicYear(academicYear);
        }

        // Step 4: Generate candidate activities for each day and run algorithm
        List<Timetable> allScheduled = new ArrayList<>();

        for (String day : DAYS) {
            // Generate all possible activity combinations for this day
            List<Activity> candidates = scheduler.generateCandidateActivities(
                    subjects, rooms, timeSlots, day, academicYear);

            // Apply Activity Selection Algorithm — returns non-overlapping schedule
            List<Timetable> daySchedule = scheduler.selectActivities(candidates);
            allScheduled.addAll(daySchedule);
        }

        // Step 5: Persist the generated schedule
        List<Timetable> saved = timetableRepository.saveAll(allScheduled);

        return saved.stream().map(this::toDTO).collect(Collectors.toList());
    }

    /** Get all active timetable entries */
    public List<TimetableDTO> getAllTimetable() {
        return timetableRepository.findByIsActiveTrue()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    /** Get timetable for a specific semester */
    public List<TimetableDTO> getTimetableBySemester(Integer semester) {
        return timetableRepository.findBySemesterAndIsActiveTrue(semester)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    /** Get timetable for a specific department */
    public List<TimetableDTO> getTimetableByDepartment(String department) {
        return timetableRepository.findByDepartmentAndIsActiveTrue(department)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Autowired private FacultyRepository facultyRepository;

    /** Get dashboard statistics */
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFaculty",   facultyRepository.count());
        stats.put("totalSubjects",  subjectRepository.count());
        stats.put("totalRooms",     roomRepository.count());
        stats.put("totalScheduled", timetableRepository.countByIsActiveTrue());
        return stats;
    }

    // ---- Mapper ----

    private TimetableDTO toDTO(Timetable t) {
        TimetableDTO dto = new TimetableDTO();
        dto.setId(t.getId());
        dto.setSemester(t.getSemester());
        dto.setDepartment(t.getDepartment());
        dto.setDay(t.getDay());
        dto.setStartTime(t.getStartTime());
        dto.setEndTime(t.getEndTime());
        dto.setAcademicYear(t.getAcademicYear());
        dto.setIsActive(t.getIsActive());

        if (t.getSubject() != null) {
            dto.setSubjectId(t.getSubject().getId());
            dto.setSubjectName(t.getSubject().getName());
            dto.setSubjectCode(t.getSubject().getCode());
        }
        if (t.getFaculty() != null) {
            dto.setFacultyId(t.getFaculty().getId());
            dto.setFacultyName(t.getFaculty().getName());
        }
        if (t.getRoom() != null) {
            dto.setRoomId(t.getRoom().getId());
            dto.setRoomNumber(t.getRoom().getRoomNumber());
        }
        return dto;
    }
}
