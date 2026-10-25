/**
 * ============================================================================
 * Student Expense Tracker - Dashboard, Budget, Filters & Charts (js/tracker.js)
 * ============================================================================
 * Handles:
 * 1. Route protection for tracker.html (redirects unauthenticated users)
 * 2. Dynamic calculation of Monthly Budget, Total Expenses, Remaining Budget,
 *    Monthly Spending, Transaction Count, and Category-wise Summaries
 * 3. Add, Edit, and Delete Expense operations with validation and modals
 * 4. Budget update form + automatic 80% warning and 100% exceeded alerts
 * 5. Combined Search, Category Filter, Month Filter, and Sort controls
 * 6. Visual Charts (Chart.js with built-in HTML5 Canvas fallback if offline)
 * ============================================================================
 */

let editingExpenseId = null;
let pendingConfirmAction = null;
let categoryChartInstance = null;
let trendChartInstance = null;

/**
 * Returns the active user's email, or redirects to signin.html if not logged in.
 */
function requireAuthenticatedUser() {
    const trackerRoot = document.getElementById('trackerDashboardRoot');
    if (!trackerRoot) return null;

    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.email) {
        window.location.href = 'signin.html';
        return null;
    }
    return currentUser;
}

/**
 * Gets all expenses belonging to the currently logged-in student.
 * @param {string} userEmail
 */
function getUserExpenses(userEmail) {
    const allExpenses = getStorageData(STORAGE_KEYS.EXPENSES, []);
    return allExpenses
        .filter(exp => exp.userEmail && exp.userEmail.toLowerCase() === userEmail.toLowerCase())
        .map(exp => ({
            ...exp,
            category: exp.category === 'Travel' ? 'Transport' : exp.category,
            amount: Number(exp.amount) || 0
        }));
}

/**
 * Saves updated expenses for the current user back into localStorage.
 * @param {string} userEmail
 * @param {Array} updatedUserExpenses
 */
function saveUserExpenses(userEmail, updatedUserExpenses) {
    const allExpenses = getStorageData(STORAGE_KEYS.EXPENSES, []);
    const otherUsersExpenses = allExpenses.filter(
        exp => !exp.userEmail || exp.userEmail.toLowerCase() !== userEmail.toLowerCase()
    );
    setStorageData(STORAGE_KEYS.EXPENSES, [...otherUsersExpenses, ...updatedUserExpenses]);
}

/**
 * Gets the monthly budget for the current user (defaults to ₹10,000).
 * @param {string} userEmail
 */
function getUserBudget(userEmail) {
    const budgets = getStorageData(STORAGE_KEYS.BUDGETS, {});
    const val = Number(budgets[userEmail.toLowerCase()]);
    return val > 0 ? val : 10000;
}

/**
 * Saves the monthly budget for the current user.
 * @param {string} userEmail
 * @param {number} newBudget
 */
function saveUserBudget(userEmail, newBudget) {
    const budgets = getStorageData(STORAGE_KEYS.BUDGETS, {});
    budgets[userEmail.toLowerCase()] = Number(newBudget);
    setStorageData(STORAGE_KEYS.BUDGETS, budgets);
}

/**
 * Populates the Month Filter dropdown dynamically based on existing transaction dates.
 * @param {Array} expenses
 */
function updateMonthFilterOptions(expenses) {
    const monthFilter = document.getElementById('filterMonth');
    if (!monthFilter) return;

    const currentVal = monthFilter.value;
    const monthsSet = new Set();

    // Always include current month
    const nowISO = getTodayISO().slice(0, 7);
    monthsSet.add(nowISO);

    expenses.forEach(exp => {
        if (exp.date && exp.date.length >= 7) {
            monthsSet.add(exp.date.slice(0, 7));
        }
    });

    const sortedMonths = Array.from(monthsSet).sort().reverse();
    monthFilter.innerHTML = '';

    const allOption = document.createElement('option');
    allOption.value = 'ALL';
    allOption.textContent = 'All Months';
    monthFilter.appendChild(allOption);

    sortedMonths.forEach(ym => {
        const [yr, mo] = ym.split('-');
        const dateObj = new Date(Number(yr), Number(mo) - 1, 1);
        const label = dateObj.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
        const opt = document.createElement('option');
        opt.value = ym;
        opt.textContent = label;
        monthFilter.appendChild(opt);
    });

    if (currentVal && (currentVal === 'ALL' || monthsSet.has(currentVal))) {
        monthFilter.value = currentVal;
    } else {
        monthFilter.value = 'ALL';
    }
}

/**
 * Updates top summary cards, budget progress bar, and 80% / 100% budget alerts.
 * @param {string} userEmail
 */
function renderDashboardStats(userEmail) {
    const expenses = getUserExpenses(userEmail);
    const budget = getUserBudget(userEmail);

    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
    const remaining = budget - totalExpenses;
    const percentUsed = budget > 0 ? (totalExpenses / budget) * 100 : 0;

    // Calculate current month's spending
    const currentMonthPrefix = getTodayISO().slice(0, 7);
    const currentMonthTotal = expenses
        .filter(item => item.date && item.date.startsWith(currentMonthPrefix))
        .reduce((sum, item) => sum + item.amount, 0);

    // Update DOM elements
    const statBudgetEl = document.getElementById('statMonthlyBudget');
    const statExpensesEl = document.getElementById('statTotalExpenses');
    const statRemainingEl = document.getElementById('statRemainingBudget');
    const statTxCountEl = document.getElementById('statTxCount');
    const statMonthlyMetaEl = document.getElementById('statMonthlyMeta');
    const statRemainingMetaEl = document.getElementById('statRemainingMeta');
    const statTopCategoryMetaEl = document.getElementById('statTopCategoryMeta');

    if (statBudgetEl) statBudgetEl.textContent = formatINR(budget);
    if (statExpensesEl) statExpensesEl.textContent = formatINR(totalExpenses);
    if (statRemainingEl) {
        statRemainingEl.textContent = remaining >= 0
            ? formatINR(remaining)
            : `-${formatINR(Math.abs(remaining))}`;
        statRemainingEl.style.color = remaining < 0 ? 'var(--danger)' : '';
    }
    if (statTxCountEl) statTxCountEl.textContent = String(expenses.length);
    if (statMonthlyMetaEl) {
        statMonthlyMetaEl.textContent = `This month: ${formatINR(currentMonthTotal)}`;
    }
    if (statRemainingMetaEl) {
        statRemainingMetaEl.textContent = `${percentUsed.toFixed(1)}% of budget spent`;
    }

    // Find highest spending category
    const categoryTotals = {};
    expenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });
    const topCatEntry = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
    if (statTopCategoryMetaEl) {
        statTopCategoryMetaEl.textContent = topCatEntry
            ? `Top: ${topCatEntry[0]} (${formatINR(topCatEntry[1])})`
            : 'No expenses recorded yet';
    }

    // Update Budget Progress Bar
    const progressFill = document.getElementById('budgetProgressFill');
    const progressLabel = document.getElementById('budgetProgressLabel');
    if (progressFill) {
        const clampedWidth = Math.min(100, Math.max(0, percentUsed));
        progressFill.style.width = `${clampedWidth}%`;
        progressFill.className = 'budget-bar-fill';
        if (percentUsed >= 100) {
            progressFill.classList.add('danger');
        } else if (percentUsed >= 80) {
            progressFill.classList.add('warning');
        }
    }
    if (progressLabel) {
        progressLabel.textContent = `${formatINR(totalExpenses)} spent of ${formatINR(budget)} (${percentUsed.toFixed(1)}%)`;
    }

    // Budget Threshold Alert Banner (80% warning & 100%+ exceeded alert)
    if (totalExpenses > budget) {
        const overBy = totalExpenses - budget;
        showBanner(
            'budgetAlertBanner',
            `🚨 Budget Exceeded Alert: Your expenses (${formatINR(totalExpenses)}) have exceeded your monthly budget of ${formatINR(budget)} by ${formatINR(overBy)}!`,
            'error'
        );
    } else if (percentUsed >= 80) {
        showBanner(
            'budgetAlertBanner',
            `⚠️ Budget Warning: You have used ${percentUsed.toFixed(1)}% of your monthly budget. Only ${formatINR(remaining)} remaining!`,
            'warning'
        );
    } else {
        hideBanner('budgetAlertBanner');
    }
}

/**
 * Filters and sorts the user's transactions according to active search/filter controls
 * and renders the transaction list safely using DOM APIs.
 * @param {string} userEmail
 */
function renderExpenseList(userEmail) {
    const listContainer = document.getElementById('expenseListContainer');
    const summaryCountEl = document.getElementById('filterResultCount');
    if (!listContainer) return;

    const allUserExpenses = getUserExpenses(userEmail);

    const searchInput = document.getElementById('searchExpenseInput');
    const categorySelect = document.getElementById('filterCategory');
    const monthSelect = document.getElementById('filterMonth');
    const sortSelect = document.getElementById('sortExpenses');

    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const selectedCategory = categorySelect ? categorySelect.value : 'ALL';
    const selectedMonth = monthSelect ? monthSelect.value : 'ALL';
    const sortBy = sortSelect ? sortSelect.value : 'newest';

    // 1. Filter using Array.prototype.filter()
    const filtered = allUserExpenses.filter(exp => {
        const matchesSearch =
            !query ||
            exp.title.toLowerCase().includes(query) ||
            (exp.notes && exp.notes.toLowerCase().includes(query)) ||
            exp.category.toLowerCase().includes(query);

        const matchesCategory =
            selectedCategory === 'ALL' || exp.category === selectedCategory;

        const matchesMonth =
            selectedMonth === 'ALL' || (exp.date && exp.date.startsWith(selectedMonth));

        return matchesSearch && matchesCategory && matchesMonth;
    });

    // 2. Sort using Array.prototype.sort()
    filtered.sort((a, b) => {
        if (sortBy === 'newest') {
            return (b.date || '').localeCompare(a.date || '');
        }
        if (sortBy === 'oldest') {
            return (a.date || '').localeCompare(b.date || '');
        }
        if (sortBy === 'highest') {
            return b.amount - a.amount;
        }
        if (sortBy === 'lowest') {
            return a.amount - b.amount;
        }
        return 0;
    });

    const filteredSum = filtered.reduce((acc, item) => acc + item.amount, 0);
    if (summaryCountEl) {
        summaryCountEl.textContent = `Showing ${filtered.length} of ${allUserExpenses.length} transactions (${formatINR(filteredSum)})`;
    }

    // Clear container safely
    listContainer.innerHTML = '';

    if (filtered.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'empty-state';

        const iconDiv = document.createElement('div');
        iconDiv.className = 'empty-state-icon';
        iconDiv.textContent = '📭';

        const titleP = document.createElement('p');
        titleP.style.fontWeight = '700';
        titleP.style.marginBottom = '4px';
        titleP.textContent = allUserExpenses.length === 0
            ? 'No expenses added yet!'
            : 'No transactions match your search or filters.';

        const subP = document.createElement('p');
        subP.style.fontSize = '13px';
        subP.textContent = allUserExpenses.length === 0
            ? 'Use the "Add Expense" form on the left or click "Load Sample Data" to get started.'
            : 'Try clearing your search query or switching the category/month filter.';

        emptyDiv.appendChild(iconDiv);
        emptyDiv.appendChild(titleP);
        emptyDiv.appendChild(subP);
        listContainer.appendChild(emptyDiv);
        return;
    }

    // Render each transaction row using createElement + textContent (XSS-safe)
    filtered.forEach(exp => {
        const catInfo = getCategoryInfo(exp.category);

        const row = document.createElement('div');
        row.className = 'expense';

        const left = document.createElement('div');
        left.className = 'expense-info';

        const iconBadge = document.createElement('span');
        iconBadge.className = 'expense-icon';
        iconBadge.textContent = catInfo.icon;

        const details = document.createElement('div');
        details.className = 'expense-details';

        const titleEl = document.createElement('div');
        titleEl.className = 'expense-title';
        titleEl.textContent = exp.title;

        const metaEl = document.createElement('div');
        metaEl.className = 'expense-meta';
        const paymentLabel = exp.paymentMethod ? ` • ${exp.paymentMethod}` : '';
        metaEl.textContent = `${exp.category} • ${formatDateDisplay(exp.date)}${paymentLabel}`;

        details.appendChild(titleEl);
        details.appendChild(metaEl);

        if (exp.notes) {
            const notesEl = document.createElement('div');
            notesEl.className = 'expense-notes';
            notesEl.textContent = exp.notes;
            details.appendChild(notesEl);
        }

        left.appendChild(iconBadge);
        left.appendChild(details);

        const right = document.createElement('div');
        right.className = 'expense-right';

        const amountEl = document.createElement('b');
        amountEl.className = 'expense-amount';
        amountEl.textContent = formatINR(exp.amount);

        const actions = document.createElement('div');
        actions.className = 'expense-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'icon-btn';
        editBtn.title = 'Edit Expense';
        editBtn.setAttribute('aria-label', `Edit ${exp.title}`);
        editBtn.textContent = '✏️ Edit';
        editBtn.addEventListener('click', () => startEditExpense(exp.id, userEmail));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'icon-btn delete';
        deleteBtn.title = 'Delete Expense';
        deleteBtn.setAttribute('aria-label', `Delete ${exp.title}`);
        deleteBtn.textContent = '🗑️';
        deleteBtn.addEventListener('click', () => confirmDeleteExpense(exp, userEmail));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        right.appendChild(amountEl);
        right.appendChild(actions);

        row.appendChild(left);
        row.appendChild(right);

        listContainer.appendChild(row);
    });
}

/**
 * Renders the Category-Wise Report section and updates visual charts.
 * @param {string} userEmail
 */
function renderReportsAndCharts(userEmail) {
    const expenses = getUserExpenses(userEmail);
    const reportContainer = document.getElementById('categoryReportList');
    if (!reportContainer) return;

    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    const categoriesOrder = ['Food', 'Transport', 'Education', 'Shopping', 'Entertainment', 'Bills', 'Other'];

    const summaryByCategory = categoriesOrder.map(cat => {
        const matching = expenses.filter(e => e.category === cat);
        const sum = matching.reduce((acc, item) => acc + item.amount, 0);
        const pct = totalSpent > 0 ? (sum / totalSpent) * 100 : 0;
        return {
            category: cat,
            count: matching.length,
            amount: sum,
            percentage: pct,
            meta: getCategoryInfo(cat)
        };
    }).filter(item => item.amount > 0);

    reportContainer.innerHTML = '';

    if (summaryByCategory.length === 0) {
        const emptyReport = document.createElement('div');
        emptyReport.className = 'empty-state';
        emptyReport.textContent = 'Add expenses to view your category-wise spending breakdown.';
        reportContainer.appendChild(emptyReport);
    } else {
        summaryByCategory.sort((a, b) => b.amount - a.amount).forEach(item => {
            const card = document.createElement('div');
            card.className = 'category-report-item';

            const topRow = document.createElement('div');
            topRow.className = 'category-report-top';

            const labelSpan = document.createElement('span');
            labelSpan.innerHTML = '';
            labelSpan.textContent = `${item.meta.icon} ${item.category} (${item.count} tx)`;

            const valueBold = document.createElement('b');
            valueBold.textContent = `${formatINR(item.amount)} (${item.percentage.toFixed(1)}%)`;

            topRow.appendChild(labelSpan);
            topRow.appendChild(valueBold);

            const barTrack = document.createElement('div');
            barTrack.className = 'category-report-bar';

            const barFill = document.createElement('div');
            barFill.className = 'category-report-fill';
            barFill.style.width = `${Math.max(3, item.percentage)}%`;
            barFill.style.backgroundColor = item.meta.color;

            barTrack.appendChild(barFill);
            card.appendChild(topRow);
            card.appendChild(barTrack);
            reportContainer.appendChild(card);
        });
    }

    updateVisualCharts(summaryByCategory, expenses);
}

/**
 * Updates Chart.js charts if Chart.js CDN is loaded, or falls back to native Canvas 2D drawing
 * so charts always render cleanly even without internet access!
 * @param {Array} categoryData
 * @param {Array} expenses
 */
function updateVisualCharts(categoryData, expenses) {
    const catCanvas = document.getElementById('categoryChartCanvas');
    const trendCanvas = document.getElementById('trendChartCanvas');
    const catEmptyMsg = document.getElementById('categoryChartEmpty');
    const trendEmptyMsg = document.getElementById('trendChartEmpty');

    if (!catCanvas || !trendCanvas) return;

    if (expenses.length === 0) {
        catCanvas.style.display = 'none';
        trendCanvas.style.display = 'none';
        if (catEmptyMsg) catEmptyMsg.style.display = 'block';
        if (trendEmptyMsg) trendEmptyMsg.style.display = 'block';
        return;
    }

    catCanvas.style.display = 'block';
    trendCanvas.style.display = 'block';
    if (catEmptyMsg) catEmptyMsg.style.display = 'none';
    if (trendEmptyMsg) trendEmptyMsg.style.display = 'none';

    const labels = categoryData.map(c => c.category);
    const values = categoryData.map(c => c.amount);
    const colors = categoryData.map(c => c.meta.color);

    // Group expenses by date/month for spending trend
    const dateTotals = {};
    expenses.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).forEach(exp => {
        const label = formatDateDisplay(exp.date).slice(0, 6);
        dateTotals[label] = (dateTotals[label] || 0) + exp.amount;
    });
    const trendLabels = Object.keys(dateTotals);
    const trendValues = Object.values(dateTotals);

    if (typeof window.Chart !== 'undefined') {
        if (categoryChartInstance) categoryChartInstance.destroy();
        if (trendChartInstance) trendChartInstance.destroy();

        categoryChartInstance = new window.Chart(catCanvas, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });

        trendChartInstance = new window.Chart(trendCanvas, {
            type: 'bar',
            data: {
                labels: trendLabels,
                datasets: [{
                    label: 'Spending (₹)',
                    data: trendValues,
                    backgroundColor: '#0a9f50',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    } else {
        // Offline / Sandbox native HTML5 Canvas 2D fallback chart renderer
        drawFallbackDoughnutChart(catCanvas, labels, values, colors);
        drawFallbackBarChart(trendCanvas, trendLabels, trendValues);
    }
}

/**
 * Native HTML5 2D Canvas Doughnut Chart fallback when offline.
 */
function drawFallbackDoughnutChart(canvas, labels, values, colors) {
    const ctx = canvas.getContext('2d');
    const width = (canvas.width = canvas.parentElement.clientWidth || 320);
    const height = (canvas.height = canvas.parentElement.clientHeight || 250);
    ctx.clearRect(0, 0, width, height);

    const total = values.reduce((a, b) => a + b, 0);
    if (total <= 0) return;

    const cx = Math.min(width * 0.35, 110);
    const cy = height / 2;
    const radius = Math.min(cx - 15, cy - 20, 80);
    let startAngle = -Math.PI / 2;

    values.forEach((val, idx) => {
        const sliceAngle = (val / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[idx % colors.length];
        ctx.fill();
        startAngle += sliceAngle;
    });

    // Inner hole for doughnut look
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.55, 0, Math.PI * 2);
    const isDark = document.body.classList.contains('dark-mode');
    ctx.fillStyle = isDark ? '#162b22' : '#ffffff';
    ctx.fill();

    // Legend on the right
    ctx.font = '12px Arial, sans-serif';
    const legendX = cx + radius + 24;
    let legendY = Math.max(28, cy - (labels.length * 22) / 2);

    labels.forEach((label, idx) => {
        ctx.fillStyle = colors[idx % colors.length];
        ctx.fillRect(legendX, legendY - 10, 12, 12);
        ctx.fillStyle = isDark ? '#e8f5ee' : '#17352a';
        const pct = ((values[idx] / total) * 100).toFixed(0);
        ctx.fillText(`${label}: ${formatINR(values[idx])} (${pct}%)`, legendX + 18, legendY);
        legendY += 22;
    });
}

/**
 * Native HTML5 2D Canvas Bar Chart fallback when offline.
 */
function drawFallbackBarChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    const width = (canvas.width = canvas.parentElement.clientWidth || 320);
    const height = (canvas.height = canvas.parentElement.clientHeight || 250);
    ctx.clearRect(0, 0, width, height);

    if (values.length === 0) return;
    const isDark = document.body.classList.contains('dark-mode');
    const maxVal = Math.max(...values, 100);
    const padLeft = 52;
    const padBottom = 34;
    const padTop = 20;
    const chartW = width - padLeft - 16;
    const chartH = height - padBottom - padTop;

    ctx.strokeStyle = isDark ? '#2c4c3e' : '#cbded4';
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + chartH);
    ctx.lineTo(padLeft + chartW, padTop + chartH);
    ctx.stroke();

    const barGap = 14;
    const barWidth = Math.min(48, Math.max(16, (chartW - barGap * (values.length + 1)) / values.length));

    values.forEach((val, idx) => {
        const barH = (val / maxVal) * (chartH - 15);
        const x = padLeft + barGap + idx * (barWidth + barGap);
        const y = padTop + chartH - barH;

        ctx.fillStyle = '#0a9f50';
        ctx.fillRect(x, y, barWidth, barH);

        ctx.fillStyle = isDark ? '#a3c2b3' : '#587066';
        ctx.font = '11px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(labels[idx], x + barWidth / 2, padTop + chartH + 16);
        ctx.fillText(`₹${val}`, x + barWidth / 2, y - 5);
    });
}

/**
 * Populates the Add/Edit Expense form with an existing transaction for editing.
 */
function startEditExpense(expenseId, userEmail) {
    const expenses = getUserExpenses(userEmail);
    const target = expenses.find(item => item.id === expenseId);
    if (!target) return;

    editingExpenseId = target.id;

    const titleInput = document.getElementById('expenseTitle');
    const categoryInput = document.getElementById('expenseCategory');
    const amountInput = document.getElementById('expenseAmount');
    const dateInput = document.getElementById('expenseDate');
    const paymentInput = document.getElementById('expensePayment');
    const notesInput = document.getElementById('expenseNotes');
    const formHeading = document.getElementById('expenseFormHeading');
    const submitBtn = document.getElementById('expenseSubmitBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');

    if (titleInput) titleInput.value = target.title;
    if (categoryInput) categoryInput.value = target.category;
    if (amountInput) amountInput.value = String(target.amount);
    if (dateInput) dateInput.value = target.date;
    if (paymentInput) paymentInput.value = target.paymentMethod || 'UPI';
    if (notesInput) notesInput.value = target.notes || '';

    if (formHeading) formHeading.textContent = 'Edit Expense';
    if (submitBtn) submitBtn.textContent = 'Update Expense';
    if (cancelEditBtn) cancelEditBtn.style.display = 'inline-block';

    hideBanner('expenseFormBanner');
    if (titleInput) titleInput.focus();
}

/**
 * Resets the Add/Edit Expense form back to "Add Expense" mode.
 */
function resetExpenseFormMode() {
    editingExpenseId = null;
    const form = document.getElementById('expenseForm');
    if (form) form.reset();

    const dateInput = document.getElementById('expenseDate');
    if (dateInput) dateInput.value = getTodayISO();

    const formHeading = document.getElementById('expenseFormHeading');
    const submitBtn = document.getElementById('expenseSubmitBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');

    if (formHeading) formHeading.textContent = 'Add Expense';
    if (submitBtn) submitBtn.textContent = 'Add Expense';
    if (cancelEditBtn) cancelEditBtn.style.display = 'none';
}

/**
 * Opens the confirmation modal for deleting a single transaction or resetting all data.
 */
function openConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    const modalTitle = document.getElementById('confirmModalTitle');
    const modalMessage = document.getElementById('confirmModalMessage');
    if (!modal) return;

    if (modalTitle) modalTitle.textContent = title;
    if (modalMessage) modalMessage.textContent = message;
    pendingConfirmAction = onConfirm;
    modal.classList.add('open');
}

function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    if (modal) modal.classList.remove('open');
    pendingConfirmAction = null;
}

function confirmDeleteExpense(expense, userEmail) {
    openConfirmModal(
        'Delete Expense?',
        `Are you sure you want to delete "${expense.title}" (${formatINR(expense.amount)})? This action cannot be undone.`,
        () => {
            const current = getUserExpenses(userEmail);
            const updated = current.filter(item => item.id !== expense.id);
            saveUserExpenses(userEmail, updated);
            if (editingExpenseId === expense.id) {
                resetExpenseFormMode();
            }
            refreshAllTrackerViews(userEmail);
            showBanner('expenseFormBanner', `Deleted "${expense.title}".`, 'success');
        }
    );
}

/**
 * Refreshes every dashboard widget, transaction list, filter option, and chart.
 * @param {string} userEmail
 */
function refreshAllTrackerViews(userEmail) {
    const expenses = getUserExpenses(userEmail);
    updateMonthFilterOptions(expenses);
    renderDashboardStats(userEmail);
    renderExpenseList(userEmail);
    renderReportsAndCharts(userEmail);
}

/**
 * Initializes the entire Tracker page (tracker.html).
 */
function initTrackerDashboard() {
    const currentUser = requireAuthenticatedUser();
    if (!currentUser) return;

    const userEmail = currentUser.email;

    // Personalize greeting header
    const welcomeHeading = document.getElementById('welcomeUserHeading');
    if (welcomeHeading) {
        welcomeHeading.textContent = `Welcome, ${currentUser.name}! 👋`;
    }

    // Set default date to today on Add Expense form
    const dateInput = document.getElementById('expenseDate');
    if (dateInput && !dateInput.value) {
        dateInput.value = getTodayISO();
    }

    // Wire up Add / Edit Expense Form
    const expenseForm = document.getElementById('expenseForm');
    if (expenseForm) {
        expenseForm.addEventListener('submit', event => {
            event.preventDefault();
            hideBanner('expenseFormBanner');

            const titleInput = document.getElementById('expenseTitle');
            const categoryInput = document.getElementById('expenseCategory');
            const amountInput = document.getElementById('expenseAmount');
            const dateField = document.getElementById('expenseDate');
            const paymentInput = document.getElementById('expensePayment');
            const notesInput = document.getElementById('expenseNotes');

            const title = titleInput ? titleInput.value.trim() : '';
            const category = categoryInput ? categoryInput.value : 'Food';
            const amount = amountInput ? Number(amountInput.value) : NaN;
            const date = dateField && dateField.value ? dateField.value : getTodayISO();
            const paymentMethod = paymentInput ? paymentInput.value : 'UPI';
            const notes = notesInput ? notesInput.value.trim() : '';

            if (!title) {
                showBanner('expenseFormBanner', 'Please enter an expense title or description.', 'error');
                return;
            }
            if (isNaN(amount) || amount <= 0) {
                showBanner('expenseFormBanner', 'Please enter a valid positive amount greater than ₹0.', 'error');
                return;
            }

            const expenses = getUserExpenses(userEmail);

            if (editingExpenseId) {
                const updated = expenses.map(item =>
                    item.id === editingExpenseId
                        ? { ...item, title, category, amount, date, paymentMethod, notes }
                        : item
                );
                saveUserExpenses(userEmail, updated);
                resetExpenseFormMode();
                refreshAllTrackerViews(userEmail);
                showBanner('expenseFormBanner', `Updated "${title}" (${formatINR(amount)}) successfully!`, 'success');
            } else {
                const newExpense = {
                    id: 'tx_' + Date.now(),
                    userEmail: userEmail,
                    title: title,
                    category: category,
                    amount: amount,
                    date: date,
                    paymentMethod: paymentMethod,
                    notes: notes
                };
                expenses.unshift(newExpense);
                saveUserExpenses(userEmail, expenses);
                resetExpenseFormMode();
                refreshAllTrackerViews(userEmail);
                showBanner('expenseFormBanner', `Added "${title}" (${formatINR(amount)}) to your expenses!`, 'success');
            }
        });
    }

    const cancelEditBtn = document.getElementById('cancelEditBtn');
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', () => {
            resetExpenseFormMode();
            hideBanner('expenseFormBanner');
        });
    }

    // Wire up Budget Editor
    const toggleBudgetBtn = document.getElementById('toggleBudgetEditBtn');
    const budgetEditor = document.getElementById('budgetInlineEditor');
    const budgetInput = document.getElementById('monthlyBudgetInput');
    const budgetForm = document.getElementById('budgetUpdateForm');
    const cancelBudgetBtn = document.getElementById('cancelBudgetEditBtn');

    if (toggleBudgetBtn && budgetEditor) {
        toggleBudgetBtn.addEventListener('click', () => {
            budgetEditor.classList.toggle('active');
            if (budgetInput) {
                budgetInput.value = String(getUserBudget(userEmail));
                budgetInput.focus();
            }
        });
    }

    if (cancelBudgetBtn && budgetEditor) {
        cancelBudgetBtn.addEventListener('click', () => {
            budgetEditor.classList.remove('active');
        });
    }

    if (budgetForm) {
        budgetForm.addEventListener('submit', event => {
            event.preventDefault();
            const newBudgetVal = budgetInput ? Number(budgetInput.value) : NaN;
            if (isNaN(newBudgetVal) || newBudgetVal <= 0) {
                showBanner('expenseFormBanner', 'Monthly budget must be a valid positive amount in ₹.', 'error');
                return;
            }
            saveUserBudget(userEmail, newBudgetVal);
            if (budgetEditor) budgetEditor.classList.remove('active');
            refreshAllTrackerViews(userEmail);
            showBanner('expenseFormBanner', `Monthly budget updated to ${formatINR(newBudgetVal)}.`, 'success');
        });
    }

    // Wire up Search, Filter, and Sort controls
    const filterIds = ['searchExpenseInput', 'filterCategory', 'filterMonth', 'sortExpenses'];
    filterIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => renderExpenseList(userEmail));
            el.addEventListener('change', () => renderExpenseList(userEmail));
        }
    });

    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', () => {
            const searchEl = document.getElementById('searchExpenseInput');
            const catEl = document.getElementById('filterCategory');
            const monthEl = document.getElementById('filterMonth');
            const sortEl = document.getElementById('sortExpenses');
            if (searchEl) searchEl.value = '';
            if (catEl) catEl.value = 'ALL';
            if (monthEl) monthEl.value = 'ALL';
            if (sortEl) sortEl.value = 'newest';
            renderExpenseList(userEmail);
        });
    }

    // Wire up Load Sample Data & Clear All Data buttons
    const loadSampleBtn = document.getElementById('loadSampleDataBtn');
    if (loadSampleBtn) {
        loadSampleBtn.addEventListener('click', () => {
            const sample = createSampleTransactions(userEmail).map((item, idx) => ({
                ...item,
                id: `tx_${Date.now()}_${idx}`
            }));
            saveUserExpenses(userEmail, sample);
            refreshAllTrackerViews(userEmail);
            showBanner('expenseFormBanner', 'Loaded 5 sample student transactions (₹3,450 total).', 'success');
        });
    }

    const clearAllBtn = document.getElementById('clearAllDataBtn');
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            openConfirmModal(
                'Clear All Transactions?',
                'Are you sure you want to remove all saved transactions from your account? Your budget and login account will remain intact.',
                () => {
                    saveUserExpenses(userEmail, []);
                    resetExpenseFormMode();
                    refreshAllTrackerViews(userEmail);
                    showBanner('expenseFormBanner', 'All transactions have been cleared.', 'success');
                }
            );
        });
    }

    // Wire up Confirmation Modal buttons
    const confirmModalCancel = document.getElementById('confirmModalCancelBtn');
    const confirmModalConfirm = document.getElementById('confirmModalConfirmBtn');
    if (confirmModalCancel) {
        confirmModalCancel.addEventListener('click', closeConfirmModal);
    }
    if (confirmModalConfirm) {
        confirmModalConfirm.addEventListener('click', () => {
            if (typeof pendingConfirmAction === 'function') {
                pendingConfirmAction();
            }
            closeConfirmModal();
        });
    }

    // Close modal on Escape key
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeConfirmModal();
        }
    });

    // Initial render
    refreshAllTrackerViews(userEmail);
}

document.addEventListener('DOMContentLoaded', () => {
    initTrackerDashboard();
});
