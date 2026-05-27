package com.university.timetable.service;

import com.university.timetable.dto.SubjectDTO;
import com.university.timetable.exception.DuplicateResourceException;
import com.university.timetable.exception.ResourceNotFoundException;
import com.university.timetable.model.Faculty;
import com.university.timetable.model.Subject;
import com.university.timetable.repository.FacultyRepository;
import com.university.timetable.repository.SubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service layer for Subject management.
 */
@Service
public class SubjectService {

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    public List<SubjectDTO> getAllSubjects() {
        return subjectRepository.findByIsActiveTrue()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public SubjectDTO getSubjectById(Long id) {
        return toDTO(subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", id)));
    }

    public List<SubjectDTO> getSubjectsBySemester(Integer semester) {
        return subjectRepository.findBySemesterAndIsActiveTrue(semester)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<SubjectDTO> getSubjectsByDepartment(String department) {
        return subjectRepository.findByDepartmentAndIsActiveTrue(department)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public SubjectDTO createSubject(SubjectDTO dto) {
        if (subjectRepository.existsByCode(dto.getCode())) {
            throw new DuplicateResourceException("Subject with code '" + dto.getCode() + "' already exists");
        }
        Subject subject = toEntity(dto);
        subject.setIsActive(true);
        return toDTO(subjectRepository.save(subject));
    }

    public SubjectDTO updateSubject(Long id, SubjectDTO dto) {
        Subject existing = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", id));

        if (subjectRepository.existsByCodeAndIdNot(dto.getCode(), id)) {
            throw new DuplicateResourceException("Subject code '" + dto.getCode() + "' is already in use");
        }

        existing.setName(dto.getName());
        existing.setCode(dto.getCode());
        existing.setSemester(dto.getSemester());
        existing.setDepartment(dto.getDepartment());
        existing.setCredits(dto.getCredits());
        existing.setSubjectType(dto.getSubjectType());
        if (dto.getIsActive() != null) existing.setIsActive(dto.getIsActive());

        // Update faculty assignment
        if (dto.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", dto.getFacultyId()));
            existing.setFaculty(faculty);
        }

        return toDTO(subjectRepository.save(existing));
    }

    public void deleteSubject(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", id));
        subject.setIsActive(false);
        subjectRepository.save(subject);
    }

    // ---- Mapper methods ----

    public SubjectDTO toDTO(Subject subject) {
        SubjectDTO dto = new SubjectDTO();
        dto.setId(subject.getId());
        dto.setName(subject.getName());
        dto.setCode(subject.getCode());
        dto.setSemester(subject.getSemester());
        dto.setDepartment(subject.getDepartment());
        dto.setCredits(subject.getCredits());
        dto.setSubjectType(subject.getSubjectType());
        dto.setIsActive(subject.getIsActive());
        if (subject.getFaculty() != null) {
            dto.setFacultyId(subject.getFaculty().getId());
            dto.setFacultyName(subject.getFaculty().getName());
        }
        return dto;
    }

    private Subject toEntity(SubjectDTO dto) {
        Subject subject = new Subject();
        subject.setName(dto.getName());
        subject.setCode(dto.getCode());
        subject.setSemester(dto.getSemester());
        subject.setDepartment(dto.getDepartment());
        subject.setCredits(dto.getCredits());
        subject.setSubjectType(dto.getSubjectType());
        subject.setIsActive(true);

        if (dto.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty", "id", dto.getFacultyId()));
            subject.setFaculty(faculty);
        }
        return subject;
    }
}
