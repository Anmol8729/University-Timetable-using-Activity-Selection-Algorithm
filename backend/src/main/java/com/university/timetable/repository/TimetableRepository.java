package com.university.timetable.repository;

import com.university.timetable.model.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Repository interface for Timetable entity.
 */
@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {

    // Get all active timetable entries
    List<Timetable> findByIsActiveTrue();

    // Get timetable for a specific semester
    List<Timetable> findBySemesterAndIsActiveTrue(Integer semester);

    // Get timetable for a specific department
    List<Timetable> findByDepartmentAndIsActiveTrue(String department);

    // Get timetable for a specific semester and department
    List<Timetable> findBySemesterAndDepartmentAndIsActiveTrue(Integer semester, String department);

    // Get timetable for a specific academic year
    List<Timetable> findByAcademicYearAndIsActiveTrue(String academicYear);

    // Delete all entries for a specific semester and department (before regenerating)
    @Modifying
    @Transactional
    @Query("DELETE FROM Timetable t WHERE t.semester = :semester AND t.department = :department")
    void deleteBySemesterAndDepartment(Integer semester, String department);

    // Delete all entries for a specific academic year
    @Modifying
    @Transactional
    void deleteByAcademicYear(String academicYear);

    // Count total scheduled classes
    long countByIsActiveTrue();
}
