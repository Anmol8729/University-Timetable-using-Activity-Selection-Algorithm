package com.university.timetable.repository;

import com.university.timetable.model.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Faculty entity.
 * Spring Data JPA auto-implements CRUD operations.
 */
@Repository
public interface FacultyRepository extends JpaRepository<Faculty, Long> {

    // Find all active faculty members
    List<Faculty> findByIsActiveTrue();

    // Find faculty by department
    List<Faculty> findByDepartmentAndIsActiveTrue(String department);

    // Check if email already exists
    Optional<Faculty> findByEmail(String email);

    // Check if email exists for another faculty (for update validation)
    boolean existsByEmailAndIdNot(String email, Long id);
}
