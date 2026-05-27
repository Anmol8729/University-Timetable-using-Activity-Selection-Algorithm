import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

/**
 * Sidebar navigation component.
 * Shows all main navigation links and handles logout.
 */
const Sidebar = ({ isOpen, onToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/faculty',   icon: '👨‍🏫', label: 'Faculty' },
    { path: '/subjects',  icon: '📚', label: 'Subjects' },
    { path: '/rooms',     icon: '🏫', label: 'Rooms' },
    { path: '/generate',  icon: '⚡', label: 'Generate Timetable' },
    { path: '/timetable', icon: '📅', label: 'View Timetable' },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : 'sidebar--closed'}`}>
      {/* Logo / Brand */}
      <div className="sidebar__brand">
        <div className="sidebar__logo">🎓</div>
        {isOpen && (
          <div className="sidebar__brand-text">
            <span className="sidebar__brand-name">UniSchedule</span>
            <span className="sidebar__brand-sub">Timetable System</span>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
            title={!isOpen ? item.label : ''}
          >
            <span className="sidebar__icon">{item.icon}</span>
            {isOpen && <span className="sidebar__label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User info + Logout */}
      <div className="sidebar__footer">
        {isOpen && user && (
          <div className="sidebar__user">
            <div className="sidebar__user-avatar">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{user.username}</span>
              <span className="sidebar__user-role">{user.role}</span>
            </div>
          </div>
        )}
        <button className="sidebar__logout" onClick={handleLogout} title="Logout">
          <span>🚪</span>
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
