package com.university.timetable.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Data Transfer Object for Faculty entity.
 */
public class FacultyDTO {

    private Long id;

    @NotBlank(message = "Faculty name is required")
    private String name;

    @NotBlank(message = "Department is required")
    private String department;

    @Email(message = "Valid email is required")
    @NotBlank(message = "Email is required")
    private String email;

    private String phoneNumber;
    private String designation;
    private Boolean isActive;

    public FacultyDTO() {}

    public FacultyDTO(Long id, String name, String department, String email,
                      String phoneNumber, String designation, Boolean isActive) {
        this.id = id; this.name = name; this.department = department;
        this.email = email; this.phoneNumber = phoneNumber;
        this.designation = designation; this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
