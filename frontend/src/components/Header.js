import React from 'react';
import { useLocation } from 'react-router-dom';
import './Header.css';

/**
 * Top header bar with page title and menu toggle.
 */
const Header = ({ onMenuClick }) => {
  const location = useLocation();

  const pageTitles = {
    '/dashboard': 'Dashboard',
    '/faculty':   'Faculty Management',
    '/subjects':  'Subject Management',
    '/rooms':     'Room Management',
    '/generate':  'Generate Timetable',
    '/timetable': 'View Timetable',
  };

  const title = pageTitles[location.pathname] || 'UniSchedule';

  return (
    <header className="header">
      <div className="header__left">
        <button className="header__menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
          ☰
        </button>
        <h1 className="header__title">{title}</h1>
      </div>
      <div className="header__right">
        <span className="header__badge">Admin Portal</span>
      </div>
    </header>
  );
};

export default Header;
