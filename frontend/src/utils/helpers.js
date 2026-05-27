/**
 * Utility helper functions for the timetable application.
 */

/**
 * Format a time string (HH:MM:SS) to display format (HH:MM AM/PM)
 */
export const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

/**
 * Get badge color class based on day of week
 */
export const getDayColor = (day) => {
  const colors = {
    MONDAY:    '#3b82f6',
    TUESDAY:   '#8b5cf6',
    WEDNESDAY: '#10b981',
    THURSDAY:  '#f59e0b',
    FRIDAY:    '#ef4444',
  };
  return colors[day] || '#6b7280';
};

/**
 * Get badge color for room type
 */
export const getRoomTypeColor = (type) => {
  const colors = {
    CLASSROOM:    '#3b82f6',
    LAB:          '#10b981',
    SEMINAR_HALL: '#8b5cf6',
    AUDITORIUM:   '#f59e0b',
  };
  return colors[type] || '#6b7280';
};

/**
 * Get badge color for subject type
 */
export const getSubjectTypeColor = (type) => {
  const colors = {
    THEORY:   '#3b82f6',
    LAB:      '#10b981',
    TUTORIAL: '#f59e0b',
  };
  return colors[type] || '#6b7280';
};

/**
 * Capitalize first letter of a string
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Group timetable entries by day
 */
export const groupByDay = (entries) => {
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  const grouped = {};
  days.forEach(day => {
    grouped[day] = entries.filter(e => e.day === day)
      .sort((a, b) => a.startTime?.localeCompare(b.startTime));
  });
  return grouped;
};

/**
 * Get ordinal suffix for semester number (1st, 2nd, 3rd...)
 */
export const getSemesterLabel = (num) => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return num + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]) + ' Semester';
};
