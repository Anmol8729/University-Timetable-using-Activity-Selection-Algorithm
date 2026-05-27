import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import timetableService from '../services/timetableService';
import ActivityVisualizer from '../components/ActivityVisualizer';
import './GeneratePage.css';

/**
 * Generate Timetable Page.
 * Triggers the Activity Selection Algorithm on the backend
 * and displays the result summary.
 * Also embeds the interactive Activity Selection Visualizer.
 */
const GeneratePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    semester: '',
    department: '',
    academicYear: '2024-2025',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);

  const departments = [
    'Computer Science', 'Mathematics', 'Physics',
    'Electronics', 'Mechanical', 'Civil',
  ];

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const payload = {
        academicYear: form.academicYear,
        semester:     form.semester   ? parseInt(form.semester)  : null,
        department:   form.department ? form.department           : null,
      };
      const data = await timetableService.generate(payload);
      setResult(data);
      toast.success(`Timetable generated! ${data.length} classes scheduled.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate timetable');
    } finally {
      setLoading(false);
    }
  };

  const daySummary = result
    ? ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'].map(day => ({
        day,
        count: result.filter(r => r.day === day).length,
      }))
    : [];

  return (
    <div className="generate-page">

      {/* ── Algorithm explanation card ── */}
      <div className="algo-card">
        <div className="algo-card__header">
          <span className="algo-card__icon">🧮</span>
          <div>
            <h3>Activity Selection Algorithm</h3>
            <p>Greedy approach for maximum non-overlapping class scheduling</p>
          </div>
        </div>
        <div className="algo-card__steps">
          {[
            { n: 1, title: 'Collect Activities',   desc: 'All subject-faculty-room-timeslot combinations are gathered as candidate activities' },
            { n: 2, title: 'Sort by End Time',      desc: 'Activities are sorted by finish time — the core greedy criterion (O(n log n))' },
            { n: 3, title: 'Greedy Selection',      desc: "Select each activity that doesn't conflict with the last selected one" },
            { n: 4, title: 'Conflict Prevention',   desc: 'Faculty, room, and semester clashes are automatically prevented' },
          ].map(({ n, title, desc }) => (
            <div key={n} className="algo-step">
              <div className="algo-step__num">{n}</div>
              <div>
                <strong>{title}</strong>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Interactive Visualizer ── */}
      <div className="generate-viz-wrapper">
        <div className="generate-viz-header">
          <h3 className="generate-viz-title">
            📊 Interactive Algorithm Visualizer
          </h3>
          <p className="generate-viz-sub">
            Step through the greedy selection process. Watch activities get selected or rejected in real time.
          </p>
        </div>
        <ActivityVisualizer />
      </div>

      {/* ── Generation form ── */}
      <div className="generate-form-card">
        <h3 className="generate-form-card__title">Generate University Timetable</h3>
        <p className="generate-form-card__sub">
          Leave semester/department blank to generate for all. Existing entries will be replaced.
        </p>

        <form onSubmit={handleGenerate} className="generate-form">
          <div className="generate-form__row">
            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <input
                className="form-input"
                value={form.academicYear}
                onChange={e => setForm(p => ({ ...p, academicYear: e.target.value }))}
                placeholder="2024-2025"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Semester (optional)</label>
              <select
                className="form-input"
                value={form.semester}
                onChange={e => setForm(p => ({ ...p, semester: e.target.value }))}
              >
                <option value="">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department (optional)</label>
              <select
                className="form-input"
                value={form.department}
                onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
              >
                <option value="">All Departments</option>
                {departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--accent btn--lg"
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner spinner--sm"></span> Running Algorithm...</>
            ) : (
              '⚡ Generate Timetable'
            )}
          </button>
        </form>
      </div>

      {/* ── Result summary ── */}
      {result && (
        <div className="generate-result">
          <div className="generate-result__header">
            <h3>✅ Generation Complete</h3>
            <span className="badge badge--green">{result.length} classes scheduled</span>
          </div>

          <div className="generate-result__days">
            {daySummary.map(({ day, count }) => (
              <div key={day} className="day-summary">
                <div className="day-summary__name">{day}</div>
                <div className="day-summary__count">{count}</div>
                <div className="day-summary__label">classes</div>
              </div>
            ))}
          </div>

          <div className="generate-result__actions">
            <button className="btn btn--primary" onClick={() => navigate('/timetable')}>
              📅 View Full Timetable
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneratePage;
