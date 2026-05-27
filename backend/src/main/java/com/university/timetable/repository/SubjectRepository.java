package com.university.timetable.repository;

import com.university.timetable.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository interface for Subject entity.
 */
@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {

    List<Subject> findByIsActiveTrue();

    List<Subject> findBySemesterAndIsActiveTrue(Integer semester);

    List<Subject> findByDepartmentAndIsActiveTrue(String department);

    List<Subject> findBySemesterAndDepartmentAndIsActiveTrue(Integer semester, String department);

    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, Long id);
}
