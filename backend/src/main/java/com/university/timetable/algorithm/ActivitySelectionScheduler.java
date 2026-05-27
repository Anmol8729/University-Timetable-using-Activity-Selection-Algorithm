package com.university.timetable.algorithm;

import com.university.timetable.model.*;
import org.springframework.stereotype.Component;

import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * ============================================================
 * ACTIVITY SELECTION ALGORITHM — Greedy Scheduling
 * ============================================================
 *
 * PROBLEM: Given a set of class activities, each with a start
 * time and end time, select the maximum number of non-overlapping
 * activities (classes) that can be scheduled.
 *
 * GREEDY STRATEGY:
 *   1. Sort all activities by their FINISH (end) time.
 *   2. Always pick the activity that finishes earliest and
 *      does not conflict with the last selected activity.
 *   3. Repeat until all activities are considered.
 *
 * TIME COMPLEXITY:  O(n log n) — dominated by sorting step
 * SPACE COMPLEXITY: O(n) — for storing selected activities
 *
 * CONFLICT PREVENTION:
 *   - Faculty clash: same faculty cannot teach two classes at the same time
 *   - Room clash:    same room cannot host two classes at the same time
 *   - Semester clash: same semester cannot have two classes at the same time
 * ============================================================
 */
@Component
public class ActivitySelectionScheduler {

    /**
     * Inner class representing a schedulable class activity.
     * Each activity maps to a potential timetable entry.
     */
    public static class Activity {
        public Subject subject;
        public Faculty faculty;
        public Room room;
        public String day;
        public LocalTime startTime;
        public LocalTime endTime;
        public String academicYear;

        public Activity(Subject subject, Faculty faculty, Room room,
                        String day, LocalTime startTime, LocalTime endTime,
                        String academicYear) {
            this.subject = subject;
            this.faculty = faculty;
            this.room = room;
            this.day = day;
            this.startTime = startTime;
            this.endTime = endTime;
            this.academicYear = academicYear;
        }
    }

    /**
     * Core Activity Selection Algorithm.
     *
     * Selects the maximum set of non-conflicting activities using
     * the Greedy approach: sort by end time, then greedily pick.
     *
     * @param activities List of all candidate activities to schedule
     * @return List of selected non-overlapping Timetable entries
     */
    public List<Timetable> selectActivities(List<Activity> activities) {
        if (activities == null || activities.isEmpty()) {
            return Collections.emptyList();
        }

        // -------------------------------------------------------
        // STEP 1: Sort activities by END TIME (Greedy criterion)
        // Sorting by finish time ensures we always pick the activity
        // that leaves the most room for future activities.
        // -------------------------------------------------------
        List<Activity> sorted = activities.stream()
                .sorted(Comparator.comparing(a -> a.endTime))
                .collect(Collectors.toList());

        List<Timetable> selectedSchedule = new ArrayList<>();

        // -------------------------------------------------------
        // STEP 2: Track last selected end times per resource
        // to detect and prevent conflicts.
        // Key format: "day_facultyId", "day_roomId", "day_semester"
        // -------------------------------------------------------
        Map<String, LocalTime> lastFacultyEndTime  = new HashMap<>();
        Map<String, LocalTime> lastRoomEndTime     = new HashMap<>();
        Map<String, LocalTime> lastSemesterEndTime = new HashMap<>();

        // -------------------------------------------------------
        // STEP 3: Greedy selection — iterate sorted activities
        // -------------------------------------------------------
        for (Activity activity : sorted) {
            String facultyKey  = activity.day + "_faculty_"   + activity.faculty.getId();
            String roomKey     = activity.day + "_room_"      + activity.room.getId();
            String semesterKey = activity.day + "_semester_"  + activity.subject.getSemester()
                                 + "_" + activity.subject.getDepartment();

            // Check if this activity conflicts with any already-selected activity
            boolean facultyConflict  = hasConflict(lastFacultyEndTime,  facultyKey,  activity.startTime);
            boolean roomConflict     = hasConflict(lastRoomEndTime,     roomKey,     activity.startTime);
            boolean semesterConflict = hasConflict(lastSemesterEndTime, semesterKey, activity.startTime);

            // Skip this activity if any conflict is detected
            if (facultyConflict || roomConflict || semesterConflict) {
                continue; // Greedy: skip conflicting activity
            }

            // -------------------------------------------------------
            // STEP 4: Select this activity — no conflicts found
            // -------------------------------------------------------
            Timetable entry = new Timetable();
            entry.setSubject(activity.subject);
            entry.setFaculty(activity.faculty);
            entry.setRoom(activity.room);
            entry.setSemester(activity.subject.getSemester());
            entry.setDepartment(activity.subject.getDepartment());
            entry.setDay(activity.day);
            entry.setStartTime(activity.startTime);
            entry.setEndTime(activity.endTime);
            entry.setAcademicYear(activity.academicYear);
            entry.setIsActive(true);

            selectedSchedule.add(entry);

            // Update last end times for conflict tracking
            lastFacultyEndTime.put(facultyKey,   activity.endTime);
            lastRoomEndTime.put(roomKey,          activity.endTime);
            lastSemesterEndTime.put(semesterKey,  activity.endTime);
        }

        return selectedSchedule;
    }

    /**
     * Checks if a new activity's start time conflicts with the last
     * scheduled end time for a given resource (faculty/room/semester).
     *
     * Conflict exists when: newStartTime < lastEndTime
     * (i.e., the new activity starts before the previous one ends)
     *
     * @param endTimeMap  Map tracking last end times per resource key
     * @param key         Resource identifier key
     * @param newStart    Start time of the candidate activity
     * @return true if conflict exists, false otherwise
     */
    private boolean hasConflict(Map<String, LocalTime> endTimeMap,
                                 String key, LocalTime newStart) {
        LocalTime lastEnd = endTimeMap.get(key);
        // No previous activity for this resource — no conflict
        if (lastEnd == null) return false;
        // Conflict if new activity starts before last one ends
        return newStart.isBefore(lastEnd);
    }

    /**
     * Generates all possible candidate activities from the given
     * subjects, rooms, and time slots for a specific day.
     *
     * This creates the input pool for the Activity Selection Algorithm.
     *
     * @param subjects  List of subjects to schedule
     * @param rooms     List of available rooms
     * @param timeSlots List of available time slots
     * @param day       Day of the week
     * @param year      Academic year
     * @return List of all candidate Activity objects
     */
    public List<Activity> generateCandidateActivities(
            List<Subject> subjects,
            List<Room> rooms,
            List<TimeSlot> timeSlots,
            String day,
            String year) {

        List<Activity> candidates = new ArrayList<>();

        for (Subject subject : subjects) {
            // Skip subjects without assigned faculty
            if (subject.getFaculty() == null) continue;

            for (Room room : rooms) {
                for (TimeSlot slot : timeSlots) {
                    // Match room type to subject type (LAB subjects need LAB rooms)
                    if (isRoomSuitable(room, subject)) {
                        candidates.add(new Activity(
                                subject,
                                subject.getFaculty(),
                                room,
                                day,
                                slot.getStartTime(),
                                slot.getEndTime(),
                                year
                        ));
                    }
                }
            }
        }

        return candidates;
    }

    /**
     * Determines if a room is suitable for a given subject type.
     * LAB subjects require LAB rooms; theory subjects use CLASSROOM.
     */
    private boolean isRoomSuitable(Room room, Subject subject) {
        if (subject.getSubjectType() == null) return true;
        if ("LAB".equalsIgnoreCase(subject.getSubjectType())) {
            return "LAB".equalsIgnoreCase(room.getType());
        }
        return !"LAB".equalsIgnoreCase(room.getType());
    }
}
