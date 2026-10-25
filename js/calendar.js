/**
 * Student Expense Tracker - Day-Wise Expense Calendar Controller (js/calendar.js)
 */

let currentCalendarYear = new Date().getFullYear();
let currentCalendarMonth = new Date().getMonth();
let selectedCalendarDateISO = getTodayISO();
let editingCalendarExpenseId = null;
let pendingCalendarDelete = null;

function requireAuthenticatedCalendarUser() {
    const root = document.getElementById('calendarDashboardRoot');
    if (!root) return null;

    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.email) {
        window.location.href = 'signin.html';
        return null;
    }
    return currentUser;
}

function getMondayFirstDayIndex(year, monthZeroBased, day) {
    const jsDay = new Date(year, monthZeroBased, day).getDay();
    return (jsDay + 6) % 7;
}

function buildDailyExpenseMap(expenses) {
    const map = {};
    expenses.forEach(exp => {
        const d = exp.date;
        if (!d) return;
        if (!map[d]) {
            map[d] = { total: 0, items: [] };
        }
        map[d].total += Number(exp.amount) || 0;
        map[d].items.push(exp);
    });
    return map;
}

function renderCalendarAll(userEmail) {
    const expenses = getUserExpensesShared(userEmail);
    const dailyMap = buildDailyExpenseMap(expenses);

    const monthOneBased = currentCalendarMonth + 1;
    const monthPrefix = `${currentCalendarYear}-${String(monthOneBased).padStart(2, '0')}`;

    const monthLabel = new Date(currentCalendarYear, currentCalendarMonth, 1).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
    });

    const titleEl = document.getElementById('calMonthYearTitle');
    if (titleEl) titleEl.textContent = monthLabel;

    const monthExpenses = expenses.filter(e => e.date && e.date.startsWith(monthPrefix));
    const monthTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const activeDatesInMonth = Object.keys(dailyMap).filter(d => d.startsWith(monthPrefix));
    let highestDayDate = null;
    let highestDayAmount = 0;
    activeDatesInMonth.forEach(d => {
        if (dailyMap[d].total > highestDayAmount) {
            highestDayAmount = dailyMap[d].total;
            highestDayDate = d;
        }
    });

    const selectedEntry = dailyMap[selectedCalendarDateISO] || { total: 0, items: [] };

    const statMonthTotalEl = document.getElementById('calStatMonthTotal');
    const statMonthNameMetaEl = document.getElementById('calStatMonthNameMeta');
    const statSelectedTotalEl = document.getElementById('calStatSelectedTotal');
    const statSelectedDateMetaEl = document.getElementById('calStatSelectedDateMeta');
    const statActiveDaysEl = document.getElementById('calStatActiveDays');
    const statHighestDayMetaEl = document.getElementById('calStatHighestDayMeta');

    if (statMonthTotalEl) statMonthTotalEl.textContent = formatINR(monthTotal);
    if (statMonthNameMetaEl) statMonthNameMetaEl.textContent = `${monthExpenses.length} transaction(s) in ${monthLabel}`;
    if (statSelectedTotalEl) statSelectedTotalEl.textContent = formatINR(selectedEntry.total);
    if (statSelectedDateMetaEl) statSelectedDateMetaEl.textContent = `On ${formatDateDisplay(selectedCalendarDateISO)}`;
    if (statActiveDaysEl) statActiveDaysEl.textContent = String(activeDatesInMonth.length);
    if (statHighestDayMetaEl) {
        statHighestDayMetaEl.textContent = highestDayDate
            ? `Peak: ${formatDateDisplay(highestDayDate)} (${formatINR(highestDayAmount)})`
            : 'No expenses recorded this month';
    }

    renderCalendarGridCells(dailyMap, userEmail);
    renderSelectedDatePanel(dailyMap, userEmail);
}

function renderCalendarGridCells(dailyMap, userEmail) {
    const grid = document.getElementById('calendarDaysGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const daysInMonth = new Date(currentCalendarYear, currentCalendarMonth + 1, 0).getDate();
    const startOffset = getMondayFirstDayIndex(currentCalendarYear, currentCalendarMonth, 1);
    const todayISO = getTodayISO();

    for (let i = 0; i < startOffset; i++) {
        const pad = document.createElement('div');
        pad.className = 'calendar-day-cell empty-pad';
        grid.appendChild(pad);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateISO = toLocalISODate(currentCalendarYear, currentCalendarMonth + 1, day);
        const dayRecord = dailyMap[dateISO];
        const dayTotal = dayRecord ? dayRecord.total : 0;
        const txCount = dayRecord ? dayRecord.items.length : 0;

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'calendar-day-cell';
        cell.dataset.date = dateISO;
        cell.setAttribute('aria-label', `${formatDateDisplay(dateISO)}, ${formatINR(dayTotal)} spent`);

        if (dateISO === todayISO) {
            cell.classList.add('is-today');
        }
        if (dateISO === selectedCalendarDateISO) {
            cell.classList.add('is-selected');
        }
        if (dayTotal > 0 && dayTotal < 500) {
            cell.classList.add('spend-low');
        } else if (dayTotal >= 500) {
            cell.classList.add('spend-high');
        }

        const topRow = document.createElement('div');
        topRow.className = 'calendar-day-top';

        const numSpan = document.createElement('span');
        numSpan.className = 'calendar-day-num';
        numSpan.textContent = String(day);
        topRow.appendChild(numSpan);

        if (dateISO === todayISO) {
            const todayBadge = document.createElement('span');
            todayBadge.className = 'today-dot';
            todayBadge.textContent = 'Today';
            topRow.appendChild(todayBadge);
        }

        const bottomGroup = document.createElement('div');
        if (dayTotal > 0) {
            const amtDiv = document.createElement('div');
            amtDiv.className = 'calendar-day-amount';
            amtDiv.textContent = formatINR(dayTotal);

            const cntDiv = document.createElement('div');
            cntDiv.className = 'calendar-day-count';
            cntDiv.textContent = `${txCount} tx`;

            bottomGroup.appendChild(amtDiv);
            bottomGroup.appendChild(cntDiv);
        } else {
            const dashDiv = document.createElement('div');
            dashDiv.className = 'calendar-day-count';
            dashDiv.textContent = '—';
            bottomGroup.appendChild(dashDiv);
        }

        cell.appendChild(topRow);
        cell.appendChild(bottomGroup);

        cell.addEventListener('click', () => {
            selectCalendarDate(dateISO, userEmail);
        });

        grid.appendChild(cell);
    }
}

function selectCalendarDate(dateISO, userEmail) {
    selectedCalendarDateISO = dateISO;
    const parts = dateISO.split('-');
    if (parts.length === 3) {
        currentCalendarYear = Number(parts[0]);
        currentCalendarMonth = Number(parts[1]) - 1;
    }

    const jumpInput = document.getElementById('calJumpDateInput');
    if (jumpInput) jumpInput.value = dateISO;

    const formDateInput = document.getElementById('calExpenseDate');
    if (formDateInput && !editingCalendarExpenseId) {
        formDateInput.value = dateISO;
    }

    renderCalendarAll(userEmail);
}

function renderSelectedDatePanel(dailyMap, userEmail) {
    const entry = dailyMap[selectedCalendarDateISO] || { total: 0, items: [] };
    const headingEl = document.getElementById('selectedDateHeading');
    const badgeEl = document.getElementById('selectedDateTxCountBadge');
    const totalEl = document.getElementById('selectedDateTotalAmount');
    const countEl = document.getElementById('selectedDateTxCount');
    const catBreakdownEl = document.getElementById('selectedDateCategoryBreakdown');
    const savingsInfoEl = document.getElementById('selectedDateSavingsInfo');
    const listContainer = document.getElementById('selectedDateExpenseList');
    const formDateInput = document.getElementById('calExpenseDate');

    if (headingEl) headingEl.textContent = formatDateDisplay(selectedCalendarDateISO);
    if (badgeEl) {
        badgeEl.textContent = `${entry.items.length} Transaction${entry.items.length === 1 ? '' : 's'}`;
    }
    if (totalEl) totalEl.textContent = formatINR(entry.total);
    if (countEl) countEl.textContent = String(entry.items.length);
    if (formDateInput && !editingCalendarExpenseId) {
        formDateInput.value = selectedCalendarDateISO;
    }

    if (catBreakdownEl) {
        catBreakdownEl.innerHTML = '';
        if (entry.items.length > 0) {
            const catSums = {};
            entry.items.forEach(item => {
                catSums[item.category] = (catSums[item.category] || 0) + item.amount;
            });
            Object.entries(catSums).forEach(([cat, amt]) => {
                const info = getCategoryInfo(cat);
                const pill = document.createElement('span');
                pill.className = 'date-cat-pill';
                pill.textContent = `${info.icon} ${cat}: ${formatINR(amt)}`;
                catBreakdownEl.appendChild(pill);
            });
        }
    }

    if (savingsInfoEl) {
        const savingsTxOnDate = getUserSavingsTransactions(userEmail).filter(
            t => t.date === selectedCalendarDateISO
        );
        if (savingsTxOnDate.length > 0) {
            const sumSavings = savingsTxOnDate.reduce((s, t) => s + t.amount, 0);
            savingsInfoEl.style.display = 'block';
            savingsInfoEl.textContent = `🐷 Note: You also recorded ${savingsTxOnDate.length} savings transaction(s) (${formatINR(sumSavings)}) on this date. Savings activity is kept separate and is not added to the daily expense total above.`;
        } else {
            savingsInfoEl.style.display = 'none';
        }
    }

    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (entry.items.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.style.padding = '22px 12px';
        empty.innerHTML = '<div class="empty-state-icon">🗓️</div>';
        const p = document.createElement('p');
        p.style.fontWeight = '700';
        p.textContent = `No expenses recorded on ${formatDateDisplay(selectedCalendarDateISO)}.`;
        const sub = document.createElement('p');
        sub.style.fontSize = '12px';
        sub.style.marginTop = '4px';
        sub.textContent = 'Use the form below to add an expense directly for this date.';
        empty.appendChild(p);
        empty.appendChild(sub);
        listContainer.appendChild(empty);
        return;
    }

    entry.items.forEach(exp => {
        const catInfo = getCategoryInfo(exp.category);
        const row = document.createElement('div');
        row.className = 'expense';

        const left = document.createElement('div');
        left.className = 'expense-info';

        const icon = document.createElement('span');
        icon.className = 'expense-icon';
        icon.textContent = catInfo.icon;

        const details = document.createElement('div');
        details.className = 'expense-details';

        const title = document.createElement('div');
        title.className = 'expense-title';
        title.textContent = exp.title;

        const meta = document.createElement('div');
        meta.className = 'expense-meta';
        meta.textContent = `${exp.category}${exp.paymentMethod ? ' • ' + exp.paymentMethod : ''}`;

        details.appendChild(title);
        details.appendChild(meta);

        if (exp.notes) {
            const notesEl = document.createElement('div');
            notesEl.className = 'expense-notes';
            notesEl.textContent = exp.notes;
            details.appendChild(notesEl);
        }

        left.appendChild(icon);
        left.appendChild(details);

        const right = document.createElement('div');
        right.className = 'expense-right';

        const amt = document.createElement('b');
        amt.className = 'expense-amount';
        amt.textContent = formatINR(exp.amount);

        const actions = document.createElement('div');
        actions.className = 'expense-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'icon-btn js-cal-edit-exp';
        editBtn.textContent = '✏️ Edit';
        editBtn.addEventListener('click', () => startEditCalendarExpense(exp));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'icon-btn delete js-cal-delete-exp';
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', () => confirmDeleteCalendarExpense(exp, userEmail));

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        right.appendChild(amt);
        right.appendChild(actions);
        row.appendChild(left);
        row.appendChild(right);
        listContainer.appendChild(row);
    });
}

function startEditCalendarExpense(exp) {
    editingCalendarExpenseId = exp.id;
    document.getElementById('calExpenseTitle').value = exp.title;
    document.getElementById('calExpenseCategory').value = exp.category;
    document.getElementById('calExpenseAmount').value = String(exp.amount);
    document.getElementById('calExpenseDate').value = exp.date;
    document.getElementById('calExpensePayment').value = exp.paymentMethod || 'UPI';
    document.getElementById('calExpenseNotes').value = exp.notes || '';

    document.getElementById('calExpenseFormHeading').textContent = 'Edit Expense on Calendar';
    document.getElementById('calExpenseSubmitBtn').textContent = 'Update Expense';
    document.getElementById('calCancelEditBtn').style.display = 'inline-block';
    hideBanner('calExpenseFormBanner');
    document.getElementById('calExpenseTitle').focus();
}

function resetCalendarExpenseForm() {
    editingCalendarExpenseId = null;
    const form = document.getElementById('calExpenseForm');
    if (form) form.reset();
    const dateInput = document.getElementById('calExpenseDate');
    if (dateInput) dateInput.value = selectedCalendarDateISO;
    document.getElementById('calExpenseFormHeading').textContent = 'Add Expense for Selected Date';
    document.getElementById('calExpenseSubmitBtn').textContent = '+ Save Expense on Date';
    document.getElementById('calCancelEditBtn').style.display = 'none';
}

function confirmDeleteCalendarExpense(exp, userEmail) {
    const modal = document.getElementById('calConfirmModal');
    const msg = document.getElementById('calConfirmMessage');
    if (!modal) return;

    if (msg) {
        msg.textContent = `Are you sure you want to delete "${exp.title}" (${formatINR(exp.amount)}) from ${formatDateDisplay(exp.date)}?`;
    }
    pendingCalendarDelete = () => {
        const updated = getUserExpensesShared(userEmail).filter(item => item.id !== exp.id);
        saveUserExpensesShared(userEmail, updated);
        if (editingCalendarExpenseId === exp.id) resetCalendarExpenseForm();
        renderCalendarAll(userEmail);
        showBanner('calendarGlobalBanner', `Deleted "${exp.title}" from ${formatDateDisplay(exp.date)}.`, 'success');
    };
    modal.classList.add('open');
}

function initCalendarPage() {
    const currentUser = requireAuthenticatedCalendarUser();
    if (!currentUser) return;
    const userEmail = currentUser.email;

    const welcomeHeading = document.getElementById('calendarWelcomeHeading');
    if (welcomeHeading) {
        welcomeHeading.textContent = `${currentUser.name.split(' ')[0]}'s Expense Calendar 📅`;
    }

    const todayISO = getTodayISO();
    selectedCalendarDateISO = todayISO;
    const [yr, mo] = todayISO.split('-');
    currentCalendarYear = Number(yr);
    currentCalendarMonth = Number(mo) - 1;

    const jumpInput = document.getElementById('calJumpDateInput');
    if (jumpInput) {
        jumpInput.value = todayISO;
        jumpInput.addEventListener('change', () => {
            if (jumpInput.value) {
                selectCalendarDate(jumpInput.value, userEmail);
            }
        });
    }

    const prevBtn = document.getElementById('calPrevMonthBtn');
    const nextBtn = document.getElementById('calNextMonthBtn');
    const todayBtn = document.getElementById('calTodayBtn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentCalendarMonth -= 1;
            if (currentCalendarMonth < 0) {
                currentCalendarMonth = 11;
                currentCalendarYear -= 1;
            }
            renderCalendarAll(userEmail);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentCalendarMonth += 1;
            if (currentCalendarMonth > 11) {
                currentCalendarMonth = 0;
                currentCalendarYear += 1;
            }
            renderCalendarAll(userEmail);
        });
    }

    if (todayBtn) {
        todayBtn.addEventListener('click', () => {
            selectCalendarDate(getTodayISO(), userEmail);
        });
    }

    const calForm = document.getElementById('calExpenseForm');
    if (calForm) {
        calForm.addEventListener('submit', e => {
            e.preventDefault();
            hideBanner('calExpenseFormBanner');
            hideBanner('calendarGlobalBanner');

            const title = document.getElementById('calExpenseTitle').value.trim();
            const category = document.getElementById('calExpenseCategory').value;
            const amount = Number(document.getElementById('calExpenseAmount').value);
            const date = document.getElementById('calExpenseDate').value || selectedCalendarDateISO;
            const paymentMethod = document.getElementById('calExpensePayment').value;
            const notes = document.getElementById('calExpenseNotes').value.trim();

            if (!title) {
                showBanner('calExpenseFormBanner', 'Please enter an expense title.', 'error');
                return;
            }
            if (isNaN(amount) || amount <= 0) {
                showBanner('calExpenseFormBanner', 'Please enter a valid positive rupee amount.', 'error');
                return;
            }

            const expenses = getUserExpensesShared(userEmail);

            if (editingCalendarExpenseId) {
                const updated = expenses.map(item =>
                    item.id === editingCalendarExpenseId
                        ? { ...item, title, category, amount, date, paymentMethod, notes }
                        : item
                );
                saveUserExpensesShared(userEmail, updated);
                selectedCalendarDateISO = date;
                resetCalendarExpenseForm();
                selectCalendarDate(date, userEmail);
                showBanner('calExpenseFormBanner', `Updated "${title}" (${formatINR(amount)}) on ${formatDateDisplay(date)}!`, 'success');
            } else {
                const newExp = {
                    id: 'tx_' + Date.now(),
                    userEmail: userEmail,
                    title: title,
                    category: category,
                    amount: amount,
                    date: date,
                    paymentMethod: paymentMethod,
                    notes: notes
                };
                expenses.unshift(newExp);
                saveUserExpensesShared(userEmail, expenses);
                selectedCalendarDateISO = date;
                resetCalendarExpenseForm();
                selectCalendarDate(date, userEmail);
                showBanner('calExpenseFormBanner', `Added "${title}" (${formatINR(amount)}) on ${formatDateDisplay(date)}!`, 'success');
            }
        });
    }

    const cancelEditBtn = document.getElementById('calCancelEditBtn');
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', () => {
            resetCalendarExpenseForm();
            hideBanner('calExpenseFormBanner');
        });
    }

    const cancelModalBtn = document.getElementById('calConfirmCancelBtn');
    const confirmModalBtn = document.getElementById('calConfirmActionBtn');
    const modal = document.getElementById('calConfirmModal');

    if (cancelModalBtn && modal) {
        cancelModalBtn.addEventListener('click', () => {
            modal.classList.remove('open');
            pendingCalendarDelete = null;
        });
    }
    if (confirmModalBtn && modal) {
        confirmModalBtn.addEventListener('click', () => {
            if (typeof pendingCalendarDelete === 'function') {
                pendingCalendarDelete();
            }
            modal.classList.remove('open');
            pendingCalendarDelete = null;
        });
    }

    renderCalendarAll(userEmail);
}

document.addEventListener('DOMContentLoaded', () => {
    initCalendarPage();
});
