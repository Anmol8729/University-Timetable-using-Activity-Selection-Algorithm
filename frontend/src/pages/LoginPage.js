import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import './LoginPage.css';

/**
 * Admin Login Page.
 * Authenticates against the Spring Boot backend and stores JWT token.
 */
const LoginPage = () => {
  const [form, setForm]       = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  if (isAuthenticated) {
    navigate('/dashboard');
    return null;
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Please enter username and password');
      return;
    }

    setLoading(true);
    try {
      const authData = await authService.login(form.username, form.password);
      login(authData);
      toast.success(`Welcome back, ${authData.username}!`);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left panel — branding */}
      <div className="login-page__left">
        <div className="login-page__brand">
          <div className="login-page__logo">🎓</div>
          <h1 className="login-page__brand-name">UniSchedule</h1>
          <p className="login-page__brand-tagline">
            Smart University Timetable Scheduling System
          </p>
        </div>
        <div className="login-page__features">
          <div className="login-page__feature">
            <span>⚡</span>
            <span>Activity Selection Algorithm for clash-free scheduling</span>
          </div>
          <div className="login-page__feature">
            <span>📅</span>
            <span>Automated weekly timetable generation</span>
          </div>
          <div className="login-page__feature">
            <span>🏫</span>
            <span>Manage faculty, subjects, and rooms</span>
          </div>
          <div className="login-page__feature">
            <span>🔒</span>
            <span>Secure JWT-based authentication</span>
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="login-page__right">
        <div className="login-card">
          <div className="login-card__header">
            <h2>Admin Login</h2>
            <p>Sign in to manage the timetable system</p>
          </div>

          <form className="login-card__form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="username" className="form-label">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                className="form-input"
                placeholder="Enter your username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="form-input-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="form-input-toggle"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full btn--lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner spinner--sm"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="login-card__hint">
            <p>Default credentials: <strong>admin</strong> / <strong>admin123</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
