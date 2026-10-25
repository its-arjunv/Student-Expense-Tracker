import React from 'react';

export default function HeroSection({ currentUser }) {
  const primaryHref = currentUser ? 'tracker.html' : 'signin.html';
  const primaryLabel = currentUser
    ? `Go to Dashboard (${currentUser.name.split(' ')[0]}) →`
    : 'Start Tracking →';

  return (
    <section className="hero-content">
      <div>
        <span className="hero-badge">🎓 SMART SPENDING FOR STUDENTS</span>
        <span className="react-pill">⚛️ React Homepage</span>
      </div>

      <h1>
        Take control of your{' '}
        <span>college expenses.</span>
      </h1>

      <p className="hero-text">
        Track every rupee, manage your monthly hostel or pocket-money budget,
        build student savings goals, and inspect day-wise spending on an
        interactive calendar.
      </p>

      <div className="hero-actions">
        <a href={primaryHref} className="primary-button" id="startTrackingBtn">
          {primaryLabel}
        </a>
        {!currentUser ? (
          <a href="signup.html" className="secondary-button">
            Create Free Account
          </a>
        ) : (
          <a href="savings.html" className="secondary-button">
            🐷 Manage Savings Goals
          </a>
        )}
      </div>

      <div className="hero-quick-links">
        <a href="calendar.html" className="quick-chip">📅 Day-Wise Calendar</a>
        <a href="savings.html" className="quick-chip">🐷 Savings Tracker</a>
        <a href="tracker.html#reportsSection" className="quick-chip">📊 Visual Reports</a>
      </div>
    </section>
  );
}
