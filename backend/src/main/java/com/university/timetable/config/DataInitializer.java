package com.university.timetable.config;

import com.university.timetable.model.*;
import com.university.timetable.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalTime;
import java.util.List;

/**
 * Data initializer that seeds the database with default admin account,
 * sample faculty, subjects, rooms, and time slots on first startup.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private AdminRepository adminRepository;
    @Autowired private FacultyRepository facultyRepository;
    @Autowired private SubjectRepository subjectRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private TimeSlotRepository timeSlotRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedTimeSlots();
        seedRooms();
        seedFaculty();
        seedSubjects();
    }

    /** Create default admin account if none exists */
    private void seedAdmin() {
        if (!adminRepository.existsByUsername("admin")) {
            Admin admin = new Admin();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setEmail("admin@university.edu");
            admin.setFullName("System Administrator");
            admin.setRole("ADMIN");
            admin.setIsActive(true);
            adminRepository.save(admin);
            System.out.println("✅ Default admin created — username: admin, password: admin123");
        }
    }

    /** Seed standard university time slots */
    private void seedTimeSlots() {
        if (timeSlotRepository.count() == 0) {
            List<TimeSlot> slots = List.of(
                new TimeSlot(null, LocalTime.of(8, 0),  LocalTime.of(9, 0),  "Period 1", true),
                new TimeSlot(null, LocalTime.of(9, 0),  LocalTime.of(10, 0), "Period 2", true),
                new TimeSlot(null, LocalTime.of(10, 0), LocalTime.of(11, 0), "Period 3", true),
                new TimeSlot(null, LocalTime.of(11, 0), LocalTime.of(12, 0), "Period 4", true),
                new TimeSlot(null, LocalTime.of(13, 0), LocalTime.of(14, 0), "Period 5", true),
                new TimeSlot(null, LocalTime.of(14, 0), LocalTime.of(15, 0), "Period 6", true),
                new TimeSlot(null, LocalTime.of(15, 0), LocalTime.of(16, 0), "Period 7", true),
                new TimeSlot(null, LocalTime.of(16, 0), LocalTime.of(17, 0), "Period 8", true)
            );
            timeSlotRepository.saveAll(slots);
            System.out.println("✅ Time slots seeded");
        }
    }

    /** Seed sample rooms */
    private void seedRooms() {
        if (roomRepository.count() == 0) {
            List<Room> rooms = List.of(
                new Room(null, "A101", 60, "CLASSROOM", "Block A", 1, true, true),
                new Room(null, "A102", 60, "CLASSROOM", "Block A", 1, true, true),
                new Room(null, "A103", 60, "CLASSROOM", "Block A", 1, false, true),
                new Room(null, "B201", 40, "CLASSROOM", "Block B", 2, true, true),
                new Room(null, "B202", 40, "CLASSROOM", "Block B", 2, false, true),
                new Room(null, "L101", 30, "LAB",       "Lab Block", 1, false, true),
                new Room(null, "L102", 30, "LAB",       "Lab Block", 1, false, true),
                new Room(null, "SH01", 200, "SEMINAR_HALL", "Main Block", 0, true, true)
            );
            roomRepository.saveAll(rooms);
            System.out.println("✅ Rooms seeded");
        }
    }

    /** Seed sample faculty */
    private void seedFaculty() {
        if (facultyRepository.count() == 0) {
            List<Faculty> facultyList = List.of(
                new Faculty(null, "Dr. Rajesh Kumar",    "Computer Science", "rajesh@university.edu",  "9876543210", "Professor",       true),
                new Faculty(null, "Prof. Priya Sharma",  "Computer Science", "priya@university.edu",   "9876543211", "Associate Prof",  true),
                new Faculty(null, "Dr. Amit Singh",      "Computer Science", "amit@university.edu",    "9876543212", "Assistant Prof",  true),
                new Faculty(null, "Dr. Sunita Patel",    "Mathematics",      "sunita@university.edu",  "9876543213", "Professor",       true),
                new Faculty(null, "Prof. Vikram Rao",    "Electronics",      "vikram@university.edu",  "9876543214", "Associate Prof",  true),
                new Faculty(null, "Dr. Meena Joshi",     "Physics",          "meena@university.edu",   "9876543215", "Professor",       true)
            );
            facultyRepository.saveAll(facultyList);
            System.out.println("✅ Faculty seeded");
        }
    }

    /** Seed sample subjects */
    private void seedSubjects() {
        if (subjectRepository.count() == 0) {
            List<Faculty> faculty = facultyRepository.findAll();
            if (faculty.size() < 4) return;

            List<Subject> subjects = List.of(
                new Subject(null, "Data Structures",          "CS101", 1, "Computer Science", 4, "THEORY", faculty.get(0), true),
                new Subject(null, "Algorithms",               "CS102", 1, "Computer Science", 4, "THEORY", faculty.get(1), true),
                new Subject(null, "Database Management",      "CS201", 2, "Computer Science", 4, "THEORY", faculty.get(2), true),
                new Subject(null, "Operating Systems",        "CS202", 2, "Computer Science", 4, "THEORY", faculty.get(0), true),
                new Subject(null, "Computer Networks",        "CS301", 3, "Computer Science", 4, "THEORY", faculty.get(1), true),
                new Subject(null, "Software Engineering",     "CS302", 3, "Computer Science", 4, "THEORY", faculty.get(2), true),
                new Subject(null, "Programming Lab",          "CS103", 1, "Computer Science", 2, "LAB",    faculty.get(1), true),
                new Subject(null, "DBMS Lab",                 "CS203", 2, "Computer Science", 2, "LAB",    faculty.get(2), true),
                new Subject(null, "Engineering Mathematics",  "MA101", 1, "Mathematics",      4, "THEORY", faculty.get(3), true),
                new Subject(null, "Discrete Mathematics",     "MA201", 2, "Mathematics",      4, "THEORY", faculty.get(3), true)
            );
            subjectRepository.saveAll(subjects);
            System.out.println("✅ Subjects seeded");
        }
    }
}
