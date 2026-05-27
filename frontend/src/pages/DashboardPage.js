import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import timetableService from '../services/timetableService';
import facultyService from '../services/facultyService';
import subjectService from '../services/subjectService';
import roomService from '../services/roomService';
import './DashboardPage.css';

/**
 * Dashboard Page — shows system statistics and quick navigation cards.
 */
const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalFaculty: 0, totalSubjects: 0, totalRooms: 0, totalScheduled: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch counts in parallel
        const [faculty, subjects, rooms, timetableStats] = await Promise.all([
          facultyService.getAll(),
          subjectService.getAll(),
          roomService.getAll(),
          timetableService.getStats(),
        ]);
        setStats({
          totalFaculty:   faculty.length,
          totalSubjects:  subjects.length,
          totalRooms:     rooms.length,
          totalScheduled: timetableStats.totalScheduled || 0,
        });
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Faculty',    value: stats.totalFaculty,   icon: '👨‍🏫', color: '#3b82f6', path: '/faculty' },
    { label: 'Total Subjects',   value: stats.totalSubjects,  icon: '📚', color: '#8b5cf6', path: '/subjects' },
    { label: 'Total Rooms',      value: stats.totalRooms,     icon: '🏫', color: '#10b981', path: '/rooms' },
    { label: 'Scheduled Classes',value: stats.totalScheduled, icon: '📅', color: '#f59e0b', path: '/timetable' },
  ];

  const quickActions = [
    { label: 'Manage Faculty',    icon: '👨‍🏫', path: '/faculty',   desc: 'Add, edit, or remove faculty members' },
    { label: 'Manage Subjects',   icon: '📚', path: '/subjects',  desc: 'Configure courses and assign faculty' },
    { label: 'Manage Rooms',      icon: '🏫', path: '/rooms',     desc: 'Set up classrooms and labs' },
    { label: 'Generate Timetable',icon: '⚡', path: '/generate',  desc: 'Run the Activity Selection Algorithm' },
    { label: 'View Timetable',    icon: '📅', path: '/timetable', desc: 'Browse the weekly schedule grid' },
  ];

  return (
    <div className="dashboard">
      {/* Welcome banner */}
      <div className="dashboard__welcome">
        <div>
          <h2 className="dashboard__welcome-title">
            Welcome back, {user?.username}! 👋
          </h2>
          <p className="dashboard__welcome-sub">
            University Timetable Scheduling System — powered by Activity Selection Algorithm
          </p>
        </div>
        <button
          className="btn btn--accent btn--lg"
          onClick={() => navigate('/generate')}
        >
          ⚡ Generate Timetable
        </button>
      </div>

      {/* Stats cards */}
      <div className="dashboard__stats">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="stat-card"
            onClick={() => navigate(card.path)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(card.path)}
            style={{ '--card-color': card.color }}
          >
            <div className="stat-card__icon">{card.icon}</div>
            <div className="stat-card__content">
              <div className="stat-card__value">
                {loading ? '—' : card.value}
              </div>
              <div className="stat-card__label">{card.label}</div>
            </div>
            <div className="stat-card__bar" style={{ background: card.color }}></div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="dashboard__section">
        <h3 className="dashboard__section-title">Quick Actions</h3>
        <div className="dashboard__actions">
          {quickActions.map((action) => (
            <div
              key={action.label}
              className="action-card"
              onClick={() => navigate(action.path)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(action.path)}
            >
              <div className="action-card__icon">{action.icon}</div>
              <div className="action-card__content">
                <div className="action-card__label">{action.label}</div>
                <div className="action-card__desc">{action.desc}</div>
              </div>
              <span className="action-card__arrow">→</span>
            </div>
          ))}
        </div>
      </div>

      {/* Algorithm info */}
      <div className="dashboard__algo-info">
        <div className="algo-info__header">
          <span className="algo-info__icon">🧮</span>
          <h3>Activity Selection Algorithm</h3>
        </div>
        <p>
          The timetable generator uses the <strong>Greedy Activity Selection Algorithm</strong> to
          produce a clash-free schedule. It sorts all class activities by their finish time and
          greedily selects the maximum number of non-overlapping classes — preventing faculty,
          room, and semester conflicts automatically.
        </p>
        <div className="algo-info__badges">
          <span className="badge badge--blue">O(n log n) Time Complexity</span>
          <span className="badge badge--green">Greedy Strategy</span>
          <span className="badge badge--purple">Conflict-Free</span>
          <span className="badge badge--orange">Maximized Schedule</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
