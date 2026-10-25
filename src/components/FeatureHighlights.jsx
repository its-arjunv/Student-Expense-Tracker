import React from 'react';

export default function FeatureHighlights() {
  const features = [
    {
      icon: '💰',
      title: 'Monthly Budget Alerts',
      description: 'Set your hostel or pocket-money budget in ₹ and receive automatic warnings at 80% and 100% usage.',
      linkText: 'Open Budget & Expenses →',
      href: 'tracker.html'
    },
    {
      icon: '🐷',
      title: 'Student Savings Goals',
      description: 'Create goals for a laptop, emergency fund, or college fees. Track deposits, withdrawals, and progress bars.',
      linkText: 'Manage Savings Goals →',
      href: 'savings.html'
    },
    {
      icon: '📅',
      title: 'Day-Wise Expense Calendar',
      description: 'Inspect daily spending on a Monday–Sunday calendar, view color-coded high/low days, and add expenses by date.',
      linkText: 'View Expense Calendar →',
      href: 'calendar.html'
    },
    {
      icon: '📊',
      title: 'Visual Spending Reports',
      description: 'Analyze category-wise doughnut charts and date trends powered by shared localStorage persistence.',
      linkText: 'Explore Charts & Reports →',
      href: 'tracker.html#reportsSection'
    }
  ];

  return (
    <section className="features-section" aria-label="Key Features">
      <div className="features-grid">
        {features.map(item => (
          <div className="feature-card" key={item.title}>
            <div>
              <h3>{item.icon} {item.title}</h3>
              <p>{item.description}</p>
            </div>
            <a href={item.href} className="feature-card-link">
              {item.linkText}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
