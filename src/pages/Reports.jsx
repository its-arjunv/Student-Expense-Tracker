import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { reportsImages } from '../data/images.js';
import { formatINR, formatDateDisplay, getCategoryInfo } from '../utils/formatters.js';
import CanvasCharts from '../components/CanvasCharts.jsx';

export default function Reports() {
  const { expenses, isDarkMode } = useApp();

  const analytics = useMemo(() => {
    const total = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const byCategory = {};
    const byPayment = {};
    const byDate = {};

    expenses.forEach((e) => {
      const amt = Number(e.amount) || 0;
      const cat = e.category === 'Travel' ? 'Transport' : e.category || 'Other';
      const pay = e.paymentMethod || 'UPI';

      byCategory[cat] = (byCategory[cat] || 0) + amt;
      byPayment[pay] = (byPayment[pay] || 0) + amt;
      if (e.date) byDate[e.date] = (byDate[e.date] || 0) + amt;
    });

    const categoryRows = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const paymentRows = Object.entries(byPayment).sort((a, b) => b[1] - a[1]);
    const topDay = Object.entries(byDate).sort((a, b) => b[1] - a[1])[0] || null;

    return { total, categoryRows, paymentRows, topDay };
  }, [expenses]);

  return (
    <main className="tracker-container">
      <div className="page-banner-card">
        <div className="page-banner-copy">
          <h1>Reports & Visual Analytics 📊</h1>
          <p>
            Interactive HTML5 Canvas doughnut and bar charts rendered via React{' '}
            <code>useRef</code> and synchronized automatically with your live expenses and theme.
          </p>
        </div>
        <div className="page-banner-media">
          {reportsImages.map((img) => (
            <img key={img.id} src={img.src} alt={img.alt} />
          ))}
        </div>
      </div>

      <section className="summary-grid" style={{ marginBottom: '22px' }}>
        <div className="summary-card">
          <span className="summary-label">Total Analyzed Spend</span>
          <h2 className="summary-value">{formatINR(analytics.total)}</h2>
          <small>{expenses.length} total transactions</small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Top Category</span>
          <h2 className="summary-value">
            {analytics.categoryRows[0] ? analytics.categoryRows[0][0] : '—'}
          </h2>
          <small>
            {analytics.categoryRows[0]
              ? formatINR(analytics.categoryRows[0][1])
              : 'No data'}
          </small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Highest Spending Day</span>
          <h2 className="summary-value">
            {analytics.topDay ? formatINR(analytics.topDay[1]) : '—'}
          </h2>
          <small>
            {analytics.topDay ? formatDateDisplay(analytics.topDay[0]) : 'No data'}
          </small>
        </div>

        <div className="summary-card">
          <span className="summary-label">Top Payment Method</span>
          <h2 className="summary-value">
            {analytics.paymentRows[0] ? analytics.paymentRows[0][0] : '—'}
          </h2>
          <small>
            {analytics.paymentRows[0]
              ? formatINR(analytics.paymentRows[0][1])
              : 'No data'}
          </small>
        </div>
      </section>

      <CanvasCharts expenses={expenses} isDarkMode={isDarkMode} />

      <div className="tracker-grid" style={{ marginTop: '22px' }}>
        <section className="card">
          <h2>Category Breakdown</h2>
          {analytics.categoryRows.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>
              No expenses available for breakdown.
            </p>
          ) : (
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {analytics.categoryRows.map(([cat, amt]) => {
                  const meta = getCategoryInfo(cat);
                  const pct = analytics.total > 0 ? (amt / analytics.total) * 100 : 0;
                  return (
                    <tr key={cat}>
                      <td>
                        {meta.icon} {cat}
                      </td>
                      <td>
                        <strong>{formatINR(amt)}</strong>
                      </td>
                      <td>{pct.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Payment Method Breakdown</h2>
          {analytics.paymentRows.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>
              No payment records yet.
            </p>
          ) : (
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {analytics.paymentRows.map(([method, amt]) => {
                  const pct = analytics.total > 0 ? (amt / analytics.total) * 100 : 0;
                  return (
                    <tr key={method}>
                      <td>{method}</td>
                      <td>
                        <strong>{formatINR(amt)}</strong>
                      </td>
                      <td>{pct.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
