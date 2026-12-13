import React, { useEffect, useRef } from 'react';
import { formatINR, getCategoryInfo } from '../utils/formatters.js';

/**
 * HTML5 Canvas Charts Component (Doughnut + Bar Charts)
 * Demonstrates:
 * - useRef (doughnutCanvasRef, barCanvasRef) to directly access <canvas> 2D contexts.
 * - useEffect to redraw both charts whenever expenses, theme, or viewport width change,
 *   including proper window.removeEventListener('resize', ...) cleanup.
 */
export default function CanvasCharts({ expenses, isDarkMode }) {
  const doughnutCanvasRef = useRef(null);
  const barCanvasRef = useRef(null);

  useEffect(() => {
    const drawCharts = () => {
      const textColor = isDarkMode ? '#e8f5ee' : '#17352a';
      const mutedColor = isDarkMode ? '#9eb8aa' : '#587066';
      const gridColor = isDarkMode ? '#264438' : '#e2eee7';
      const cardBg = isDarkMode ? '#162b22' : '#ffffff';

      // --- 1. Category Doughnut Chart ---
      const dCanvas = doughnutCanvasRef.current;
      if (dCanvas) {
        const ctx = dCanvas.getContext('2d');
        const width = dCanvas.width;
        const height = dCanvas.height;
        ctx.clearRect(0, 0, width, height);

        const totalsByCategory = {};
        expenses.forEach((e) => {
          const cat = e.category === 'Travel' ? 'Transport' : e.category || 'Other';
          totalsByCategory[cat] = (totalsByCategory[cat] || 0) + (Number(e.amount) || 0);
        });

        const entries = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);
        const grandTotal = entries.reduce((sum, [, val]) => sum + val, 0);

        const cx = width / 2;
        const cy = height / 2;
        const outerR = Math.min(width, height) * 0.38;
        const innerR = outerR * 0.58;

        if (grandTotal <= 0) {
          ctx.beginPath();
          ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
          ctx.strokeStyle = gridColor;
          ctx.lineWidth = outerR - innerR;
          ctx.stroke();

          ctx.fillStyle = mutedColor;
          ctx.font = '600 14px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('No expense data yet', cx, cy + 5);
        } else {
          let startAngle = -Math.PI / 2;
          entries.forEach(([cat, val]) => {
            const sliceAngle = (val / grandTotal) * Math.PI * 2;
            const color = getCategoryInfo(cat).color;

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, outerR, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();

            startAngle += sliceAngle;
          });

          // Hollow inner circle for doughnut effect
          ctx.beginPath();
          ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
          ctx.fillStyle = cardBg;
          ctx.fill();

          ctx.fillStyle = mutedColor;
          ctx.font = '600 12px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Total Spent', cx, cy - 6);

          ctx.fillStyle = textColor;
          ctx.font = '700 17px Inter, sans-serif';
          ctx.fillText(formatINR(grandTotal), cx, cy + 16);
        }
      }

      // --- 2. Daily Spending Bar Chart (Last 7 Active Dates) ---
      const bCanvas = barCanvasRef.current;
      if (bCanvas) {
        const ctx = bCanvas.getContext('2d');
        const width = bCanvas.width;
        const height = bCanvas.height;
        ctx.clearRect(0, 0, width, height);

        const byDate = {};
        expenses.forEach((e) => {
          if (!e.date) return;
          byDate[e.date] = (byDate[e.date] || 0) + (Number(e.amount) || 0);
        });

        const sortedDates = Object.keys(byDate).sort().slice(-7);
        const padLeft = 48;
        const padRight = 18;
        const padTop = 22;
        const padBottom = 38;
        const chartW = width - padLeft - padRight;
        const chartH = height - padTop - padBottom;

        if (sortedDates.length === 0) {
          ctx.fillStyle = mutedColor;
          ctx.font = '600 14px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Add expenses to view daily bar chart', width / 2, height / 2);
          return;
        }

        const values = sortedDates.map((d) => byDate[d]);
        const maxVal = Math.max(...values, 100);

        // Horizontal grid lines
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const y = padTop + (chartH / 4) * i;
          ctx.beginPath();
          ctx.moveTo(padLeft, y);
          ctx.lineTo(width - padRight, y);
          ctx.stroke();

          const labelVal = Math.round(maxVal - (maxVal / 4) * i);
          ctx.fillStyle = mutedColor;
          ctx.font = '500 11px Inter, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`₹${labelVal}`, padLeft - 6, y + 4);
        }

        const slotW = chartW / sortedDates.length;
        const barW = Math.min(38, slotW * 0.56);

        sortedDates.forEach((dateStr, idx) => {
          const val = byDate[dateStr];
          const barH = (val / maxVal) * chartH;
          const x = padLeft + idx * slotW + (slotW - barW) / 2;
          const y = padTop + chartH - barH;

          ctx.fillStyle = isDarkMode ? '#10b960' : '#0a9f50';
          ctx.fillRect(x, y, barW, barH);

          // Date label (MM-DD)
          ctx.fillStyle = mutedColor;
          ctx.font = '600 11px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(dateStr.slice(5), x + barW / 2, height - 14);

          // Value label on top
          ctx.fillStyle = textColor;
          ctx.font = '600 10.5px Inter, sans-serif';
          ctx.fillText(`₹${Math.round(val)}`, x + barW / 2, Math.max(padTop - 4, y - 5));
        });
      }
    };

    drawCharts();
    window.addEventListener('resize', drawCharts);
    return () => {
      window.removeEventListener('resize', drawCharts);
    };
  }, [expenses, isDarkMode]);

  return (
    <div className="charts-grid">
      <div className="chart-card">
        <h3>Category Distribution (Doughnut)</h3>
        <canvas
          ref={doughnutCanvasRef}
          width={320}
          height={240}
          aria-label="Category spending doughnut chart"
          style={{ width: '100%', maxWidth: '340px', height: 'auto', display: 'block', margin: '0 auto' }}
        />
      </div>

      <div className="chart-card">
        <h3>Recent Daily Spending (Bar Chart)</h3>
        <canvas
          ref={barCanvasRef}
          width={420}
          height={240}
          aria-label="Daily spending bar chart"
          style={{ width: '100%', maxWidth: '460px', height: 'auto', display: 'block', margin: '0 auto' }}
        />
      </div>
    </div>
  );
}
