package com.university.timetable.dto;

/**
 * DTO for timetable generation request.
 */
public class GenerateRequest {

    private Integer semester;
    private String department;
    private String academicYear;

    public GenerateRequest() {}

    public GenerateRequest(Integer semester, String department, String academicYear) {
        this.semester = semester;
        this.department = department;
        this.academicYear = academicYear;
    }

    public Integer getSemester() { return semester; }
    public void setSemester(Integer semester) { this.semester = semester; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }
}
