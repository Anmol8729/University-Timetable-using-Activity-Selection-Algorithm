import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import timetableService from '../services/timetableService';
import { formatTime, getDayColor, groupByDay } from '../utils/helpers';
import './TimetablePage.css';

/**
 * Timetable View Page.
 * Displays the generated schedule in a weekly grid format.
 * Supports filtering by semester and department.
 */
const TimetablePage = () => {
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState({ semester: '', department: '' });
  const [viewMode, setViewMode]   = useState('grid'); // 'grid' | 'list'

  const departments = ['Computer Science', 'Mathematics', 'Physics', 'Electronics', 'Mechanical', 'Civil'];
  const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

  const fetchTimetable = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (filter.semester && filter.department) {
        // Fetch by semester then filter client-side for department
        const bySem = await timetableService.getBySemester(parseInt(filter.semester));
        data = bySem.filter(e => e.department === filter.department);
      } else if (filter.semester) {
        data = await timetableService.getBySemester(parseInt(filter.semester));
      } else if (filter.department) {
        data = await timetableService.getByDepartment(filter.department);
      } else {
        data = await timetableService.getAll();
      }
      setTimetable(data);
    } catch {
      toast.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchTimetable(); }, [fetchTimetable]);

  const grouped = groupByDay(timetable);

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="timetable-page">
        <div className="timetable-loading">
          <div className="spinner"></div>
          <span>Loading timetable...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="timetable-page">
      {/* Toolbar */}
      <div className="timetable-toolbar">
        <div className="timetable-toolbar__filters">
          <select className="form-input" value={filter.semester}
            onChange={e => setFilter(p => ({...p, semester: e.target.value}))}>
            <option value="">All Semesters</option>
            {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
          </select>
          <select className="form-input" value={filter.department}
            onChange={e => setFilter(p => ({...p, department: e.target.value}))}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="timetable-toolbar__actions">
          <span className="timetable-count">{timetable.length} classes</span>
          <button
            className={`btn btn--sm ${viewMode === 'grid' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setViewMode('grid')}
          >
            📅 Grid
          </button>
          <button
            className={`btn btn--sm ${viewMode === 'list' ? 'btn--primary' : 'btn--outline'}`}
            onClick={() => setViewMode('list')}
          >
            📋 List
          </button>
          <button className="btn btn--sm btn--outline" onClick={handlePrint}>
            🖨️ Print
          </button>
          <button className="btn btn--sm btn--accent" onClick={() => navigate('/generate')}>
            ⚡ Regenerate
          </button>
        </div>
      </div>

      {timetable.length === 0 ? (
        <div className="timetable-empty">
          <div className="timetable-empty__icon">📅</div>
          <h3>No timetable generated yet</h3>
          <p>Use the Generate Timetable page to create a schedule using the Activity Selection Algorithm.</p>
          <button className="btn btn--primary" onClick={() => navigate('/generate')}>
            ⚡ Generate Now
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View — weekly schedule */
        <div className="timetable-grid-container">
          {DAYS.map(day => (
            <div key={day} className="timetable-day">
              <div className="timetable-day__header" style={{ borderLeftColor: getDayColor(day) }}>
                <span className="timetable-day__name">{day}</span>
                <span className="timetable-day__count">{grouped[day]?.length || 0} classes</span>
              </div>
              <div className="timetable-day__slots">
                {grouped[day]?.length === 0 ? (
                  <div className="timetable-day__empty">No classes scheduled</div>
                ) : (
                  grouped[day]?.map((entry) => (
                    <div key={entry.id} className="timetable-slot"
                      style={{ borderLeftColor: getDayColor(day) }}>
                      <div className="timetable-slot__time">
                        {formatTime(entry.startTime)} – {formatTime(entry.endTime)}
                      </div>
                      <div className="timetable-slot__subject">{entry.subjectName}</div>
                      <div className="timetable-slot__code">{entry.subjectCode}</div>
                      <div className="timetable-slot__details">
                        <span>👨‍🏫 {entry.facultyName}</span>
                        <span>🏫 {entry.roomNumber}</span>
                      </div>
                      <div className="timetable-slot__meta">
                        <span className="badge badge--blue" style={{ fontSize: '0.7rem' }}>
                          Sem {entry.semester}
                        </span>
                        <span className="badge badge--gray" style={{ fontSize: '0.7rem' }}>
                          {entry.department}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View — table format */
        <div className="timetable-list">
          <div className="timetable-list__wrapper">
            <table className="timetable-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Day</th>
                  <th>Time</th>
                  <th>Subject</th>
                  <th>Faculty</th>
                  <th>Room</th>
                  <th>Semester</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {timetable
                  .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) ||
                    (a.startTime || '').localeCompare(b.startTime || ''))
                  .map((entry, idx) => (
                    <tr key={entry.id}>
                      <td>{idx + 1}</td>
                      <td>
                        <span className="badge" style={{
                          background: getDayColor(entry.day) + '20',
                          color: getDayColor(entry.day)
                        }}>
                          {entry.day}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {formatTime(entry.startTime)} – {formatTime(entry.endTime)}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{entry.subjectName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {entry.subjectCode}
                        </div>
                      </td>
                      <td>{entry.facultyName}</td>
                      <td>{entry.roomNumber}</td>
                      <td>{entry.semester}</td>
                      <td>{entry.department}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetablePage;
