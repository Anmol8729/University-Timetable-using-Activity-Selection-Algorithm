package com.university.timetable.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Entity representing a Room or Lab in the university.
 */
@Entity
@Table(name = "room")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Room number is required")
    @Column(name = "room_number", nullable = false, unique = true)
    private String roomNumber;

    @NotNull(message = "Capacity is required")
    @Column(nullable = false)
    private Integer capacity;

    @NotBlank(message = "Room type is required")
    @Column(nullable = false)
    private String type; // CLASSROOM, LAB, SEMINAR_HALL, AUDITORIUM

    @Column(name = "building")
    private String building;

    @Column(name = "floor_number")
    private Integer floorNumber;

    @Column(name = "has_projector")
    private Boolean hasProjector = false;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    public Room() {}

    public Room(Long id, String roomNumber, Integer capacity, String type,
                String building, Integer floorNumber, Boolean hasProjector, Boolean isActive) {
        this.id = id;
        this.roomNumber = roomNumber;
        this.capacity = capacity;
        this.type = type;
        this.building = building;
        this.floorNumber = floorNumber;
        this.hasProjector = hasProjector;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public Boolean getHasProjector() { return hasProjector; }
    public void setHasProjector(Boolean hasProjector) { this.hasProjector = hasProjector; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
