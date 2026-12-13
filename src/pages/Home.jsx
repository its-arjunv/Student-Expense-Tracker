import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { heroImages, featureImages } from '../data/images.js';
import { formatINR } from '../utils/formatters.js';

export default function Home() {
  const { currentUser, expenses, savingsGoals } = useApp();
  const [activeTab, setActiveTab] = useState('spending');

  const spendingSummary = useMemo(() => {
    const totals = { total: 0, Food: 0, Transport: 0, Education: 0, Others: 0 };
    expenses.forEach((exp) => {
      const amt = Number(exp.amount) || 0;
      totals.total += amt;
      const cat = exp.category === 'Travel' ? 'Transport' : exp.category;
      if (cat === 'Food') totals.Food += amt;
      else if (cat === 'Transport') totals.Transport += amt;
      else if (cat === 'Education') totals.Education += amt;
      else totals.Others += amt;
    });
    return totals;
  }, [expenses]);

  const savingsSummary = useMemo(() => {
    const totalSaved = savingsGoals.reduce((s, g) => s + (Number(g.savedAmount) || 0), 0);
    const totalTarget = savingsGoals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
    const remaining = Math.max(0, totalTarget - totalSaved);
    const progressPercent = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
    return {
      totalSaved,
      totalTarget,
      remaining,
      progressPercent,
      goalCount: savingsGoals.length
    };
  }, [savingsGoals]);

  const primaryTo = currentUser ? '/dashboard' : '/login';
  const primaryLabel = currentUser
    ? `Go to Dashboard (${currentUser.name.split(' ')[0]}) →`
    : 'Start Tracking →';

  return (
    <>
      <main className="hero">
        <section className="hero-content">
          <div>
            <span className="hero-badge">🎓 SMART SPENDING FOR STUDENTS</span>
            <span className="react-pill">⚛️ Full React 18 SPA</span>
          </div>

          <h1>
            Take control of your <span>college expenses.</span>
          </h1>

          <p className="hero-text">
            Track every rupee, manage your monthly hostel or pocket-money budget,
            build student savings goals, and inspect day-wise spending on an
            interactive calendar — all in a fast single-page React application.
          </p>

          <div className="hero-actions">
            <Link to={primaryTo} className="primary-button" id="startTrackingBtn">
              {primaryLabel}
            </Link>
            {!currentUser ? (
              <Link to="/signup" className="secondary-button">
                Create Free Account
              </Link>
            ) : (
              <Link to="/savings" className="secondary-button">
                🐷 Manage Savings Goals
              </Link>
            )}
          </div>

          <div className="hero-quick-links">
            <Link to="/calendar" className="quick-chip">
              📅 Day-Wise Calendar
            </Link>
            <Link to="/savings" className="quick-chip">
              🐷 Savings Tracker
            </Link>
            <Link to="/reports" className="quick-chip">
              📊 Visual Reports
            </Link>
          </div>

          <div className="hero-illustration-wrap">
            {heroImages.map((img) => (
              <img
                key={img.id}
                src={img.src}
                alt={img.alt}
                className="hero-illustration-img"
              />
            ))}
          </div>
        </section>

        <section className="dashboard-preview" aria-label="Live Financial Preview">
          <div className="preview-header">
            <div>
              <h2 style={{ fontSize: '20px' }}>
                {activeTab === 'spending' ? 'Monthly Spending' : 'Savings Goals'}
              </h2>
              <span className="preview-status-badge" id="previewStatusBadge">
                {currentUser
                  ? `${currentUser.name.split(' ')[0]}'s Live Data`
                  : 'Live Demo Summary'}
              </span>
            </div>

            <div className="preview-tabs" role="tablist" aria-label="Preview Mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'spending'}
                className={`preview-tab-btn ${activeTab === 'spending' ? 'active' : ''}`}
                onClick={() => setActiveTab('spending')}
              >
                💸 Spending
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'savings'}
                className={`preview-tab-btn ${activeTab === 'savings' ? 'active' : ''}`}
                onClick={() => setActiveTab('savings')}
              >
                🐷 Savings
              </button>
            </div>
          </div>

          {activeTab === 'spending' ? (
            <div id="spendingPreviewPanel">
              <h1 id="previewTotalAmount">{formatINR(spendingSummary.total)}</h1>

              <div className="preview-row">
                <span>🍔 Food</span>
                <b id="previewFoodAmount">{formatINR(spendingSummary.Food)}</b>
              </div>

              <div className="preview-row">
                <span>🚌 Transport</span>
                <b id="previewTransportAmount">{formatINR(spendingSummary.Transport)}</b>
              </div>

              <div className="preview-row">
                <span>📚 Education</span>
                <b id="previewEducationAmount">{formatINR(spendingSummary.Education)}</b>
              </div>

              <div className="preview-row">
                <span>🛍️ Others</span>
                <b id="previewOthersAmount">{formatINR(spendingSummary.Others)}</b>
              </div>
            </div>
          ) : (
            <div id="savingsPreviewPanel">
              <h1>{formatINR(savingsSummary.totalSaved)}</h1>

              <div className="preview-row">
                <span>🎯 Total Target ({savingsSummary.goalCount} Goals)</span>
                <b>{formatINR(savingsSummary.totalTarget)}</b>
              </div>

              <div className="preview-row">
                <span>⏳ Remaining to Save</span>
                <b>{formatINR(savingsSummary.remaining)}</b>
              </div>

              <div className="preview-row">
                <span>📈 Overall Progress</span>
                <b>{savingsSummary.progressPercent.toFixed(1)}%</b>
              </div>

              <div style={{ marginTop: '14px', textAlign: 'right' }}>
                <Link to="/savings" className="feature-card-link">
                  Open Savings Dashboard →
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>

      <section className="feature-highlights" aria-label="Core Features">
        <div className="section-heading">
          <h2>Everything a student needs to stay financially confident</h2>
          <p>
            Built as a complete React SPA with Hooks, React Router, HTML5 Canvas
            charts, and Promise-based data persistence.
          </p>
        </div>

        <div className="feature-grid">
          {featureImages.map((feat) => (
            <article className="feature-card" key={feat.id}>
              <div className="feature-img-box">
                <img src={feat.src} alt={feat.alt} />
              </div>
              <h3>{feat.title}</h3>
              <p>{feat.description}</p>
              <Link to={feat.route} className="feature-card-link">
                {feat.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
