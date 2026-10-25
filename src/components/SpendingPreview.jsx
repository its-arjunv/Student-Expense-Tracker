import React, { useState } from 'react';

export default function SpendingPreview({
  currentUser,
  spendingSummary,
  savingsSummary,
  formatINR
}) {
  const [activeTab, setActiveTab] = useState('spending');

  const statusText = currentUser
    ? `${currentUser.name.split(' ')[0]}'s Live Data`
    : 'Live Demo Summary';

  return (
    <section className="dashboard-preview" aria-label="Live Financial Preview">
      <div className="preview-header">
        <div>
          <h2 style={{ fontSize: '20px' }}>
            {activeTab === 'spending' ? 'Monthly Spending' : 'Savings Goals'}
          </h2>
          <span className="preview-status-badge" id="previewStatusBadge">
            {statusText}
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
            <a href="savings.html" className="feature-card-link">
              Open Savings Dashboard →
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
