package com.university.timetable.service;

import com.university.timetable.dto.RoomDTO;
import com.university.timetable.exception.DuplicateResourceException;
import com.university.timetable.exception.ResourceNotFoundException;
import com.university.timetable.model.Room;
import com.university.timetable.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service layer for Room management.
 */
@Service
public class RoomService {

    @Autowired
    private RoomRepository roomRepository;

    public List<RoomDTO> getAllRooms() {
        return roomRepository.findByIsActiveTrue()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public RoomDTO getRoomById(Long id) {
        return toDTO(roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", id)));
    }

    public RoomDTO createRoom(RoomDTO dto) {
        if (roomRepository.existsByRoomNumber(dto.getRoomNumber())) {
            throw new DuplicateResourceException("Room '" + dto.getRoomNumber() + "' already exists");
        }
        Room room = toEntity(dto);
        room.setIsActive(true);
        return toDTO(roomRepository.save(room));
    }

    public RoomDTO updateRoom(Long id, RoomDTO dto) {
        Room existing = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", id));

        if (roomRepository.existsByRoomNumberAndIdNot(dto.getRoomNumber(), id)) {
            throw new DuplicateResourceException("Room number '" + dto.getRoomNumber() + "' is already in use");
        }

        existing.setRoomNumber(dto.getRoomNumber());
        existing.setCapacity(dto.getCapacity());
        existing.setType(dto.getType());
        existing.setBuilding(dto.getBuilding());
        existing.setFloorNumber(dto.getFloorNumber());
        existing.setHasProjector(dto.getHasProjector());
        if (dto.getIsActive() != null) existing.setIsActive(dto.getIsActive());

        return toDTO(roomRepository.save(existing));
    }

    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", id));
        room.setIsActive(false);
        roomRepository.save(room);
    }

    // ---- Mapper methods ----

    public RoomDTO toDTO(Room room) {
        RoomDTO dto = new RoomDTO();
        dto.setId(room.getId());
        dto.setRoomNumber(room.getRoomNumber());
        dto.setCapacity(room.getCapacity());
        dto.setType(room.getType());
        dto.setBuilding(room.getBuilding());
        dto.setFloorNumber(room.getFloorNumber());
        dto.setHasProjector(room.getHasProjector());
        dto.setIsActive(room.getIsActive());
        return dto;
    }

    private Room toEntity(RoomDTO dto) {
        Room room = new Room();
        room.setRoomNumber(dto.getRoomNumber());
        room.setCapacity(dto.getCapacity());
        room.setType(dto.getType());
        room.setBuilding(dto.getBuilding());
        room.setFloorNumber(dto.getFloorNumber());
        room.setHasProjector(dto.getHasProjector() != null ? dto.getHasProjector() : false);
        room.setIsActive(true);
        return room;
    }
}
