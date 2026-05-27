package com.university.timetable.service;

import com.university.timetable.dto.FacultyDTO;
import com.university.timetable.exception.DuplicateResourceException;
import com.university.timetable.exception.ResourceNotFoundException;
import com.university.timetable.model.Faculty;
import com.university.timetable.repository.FacultyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service layer for Faculty management.
 * Contains all business logic for faculty CRUD operations.
 */
@Service
public class FacultyService {

    @Autowired
    private FacultyRepository facultyRepository;

    /** Get all active faculty members */
    public List<FacultyDTO> getAllFaculty() {
        return facultyRepository.findByIsActiveTrue()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /** Get faculty by ID */
    public FacultyDTO getFacultyById(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        return toDTO(faculty);
    }

    /** Create a new faculty member */
    public FacultyDTO createFaculty(FacultyDTO dto) {
        // Validate unique email
        if (facultyRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new DuplicateResourceException("Faculty with email '" + dto.getEmail() + "' already exists");
        }
        Faculty faculty = toEntity(dto);
        faculty.setIsActive(true);
        return toDTO(facultyRepository.save(faculty));
    }

    /** Update an existing faculty member */
    public FacultyDTO updateFaculty(Long id, FacultyDTO dto) {
        Faculty existing = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));

        // Check email uniqueness (excluding current record)
        if (facultyRepository.existsByEmailAndIdNot(dto.getEmail(), id)) {
            throw new DuplicateResourceException("Email '" + dto.getEmail() + "' is already in use");
        }

        existing.setName(dto.getName());
        existing.setDepartment(dto.getDepartment());
        existing.setEmail(dto.getEmail());
        existing.setPhoneNumber(dto.getPhoneNumber());
        existing.setDesignation(dto.getDesignation());
        if (dto.getIsActive() != null) existing.setIsActive(dto.getIsActive());

        return toDTO(facultyRepository.save(existing));
    }

    /** Soft delete a faculty member */
    public void deleteFaculty(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", id));
        faculty.setIsActive(false);
        facultyRepository.save(faculty);
    }

    /** Get faculty by department */
    public List<FacultyDTO> getFacultyByDepartment(String department) {
        return facultyRepository.findByDepartmentAndIsActiveTrue(department)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ---- Mapper methods ----

    public FacultyDTO toDTO(Faculty faculty) {
        FacultyDTO dto = new FacultyDTO();
        dto.setId(faculty.getId());
        dto.setName(faculty.getName());
        dto.setDepartment(faculty.getDepartment());
        dto.setEmail(faculty.getEmail());
        dto.setPhoneNumber(faculty.getPhoneNumber());
        dto.setDesignation(faculty.getDesignation());
        dto.setIsActive(faculty.getIsActive());
        return dto;
    }

    private Faculty toEntity(FacultyDTO dto) {
        Faculty faculty = new Faculty();
        faculty.setName(dto.getName());
        faculty.setDepartment(dto.getDepartment());
        faculty.setEmail(dto.getEmail());
        faculty.setPhoneNumber(dto.getPhoneNumber());
        faculty.setDesignation(dto.getDesignation());
        faculty.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        return faculty;
    }
}
