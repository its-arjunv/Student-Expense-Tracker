/**
 * Student Expense Tracker - Savings Management Controller (js/savings.js)
 */

let editingGoalId = null;
let pendingSavingsConfirm = null;

function requireAuthenticatedSavingsUser() {
    const root = document.getElementById('savingsDashboardRoot');
    if (!root) return null;

    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.email) {
        window.location.href = 'signin.html';
        return null;
    }
    return currentUser;
}

function renderSavingsSummary(userEmail) {
    const goals = getUserSavingsGoals(userEmail);
    const transactions = getUserSavingsTransactions(userEmail);
    const expenses = getUserExpensesShared(userEmail);
    const budgets = getStorageData(STORAGE_KEYS.BUDGETS, {});
    const monthlyBudget = Number(budgets[userEmail.toLowerCase()]) || 10000;
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const remainingSpendingBudget = monthlyBudget - totalExpenses;

    const totalSaved = goals.reduce((sum, g) => sum + g.savedAmount, 0);
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalRemaining = goals.reduce(
        (sum, g) => sum + Math.max(0, g.targetAmount - g.savedAmount),
        0
    );
    const completedCount = goals.filter(
        g => g.completed || (g.targetAmount > 0 && g.savedAmount >= g.targetAmount)
    ).length;
    const overallPct = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

    const statTotalSavingsEl = document.getElementById('statTotalSavings');
    const statSavingsTxMetaEl = document.getElementById('statSavingsTxMeta');
    const statGoalsCountEl = document.getElementById('statGoalsCount');
    const statCompletedGoalsMetaEl = document.getElementById('statCompletedGoalsMeta');
    const statSavingsRemainingEl = document.getElementById('statSavingsRemaining');
    const statSavingsProgressPctEl = document.getElementById('statSavingsProgressPct');
    const statBudgetReferenceMetaEl = document.getElementById('statBudgetReferenceMeta');
    const overallLabelEl = document.getElementById('overallSavingsProgressLabel');
    const overallFillEl = document.getElementById('overallSavingsProgressFill');
    const goalsPanelSummaryEl = document.getElementById('goalsPanelSummary');

    if (statTotalSavingsEl) statTotalSavingsEl.textContent = formatINR(totalSaved);
    if (statSavingsTxMetaEl) {
        statSavingsTxMetaEl.textContent = `${transactions.length} deposit/withdrawal records`;
    }
    if (statGoalsCountEl) statGoalsCountEl.textContent = String(goals.length);
    if (statCompletedGoalsMetaEl) {
        statCompletedGoalsMetaEl.textContent = `${completedCount} completed • Target: ${formatINR(totalTarget)}`;
    }
    if (statSavingsRemainingEl) statSavingsRemainingEl.textContent = formatINR(totalRemaining);
    if (statSavingsProgressPctEl) statSavingsProgressPctEl.textContent = `${overallPct.toFixed(1)}%`;
    if (statBudgetReferenceMetaEl) {
        statBudgetReferenceMetaEl.textContent = `Spending budget left: ${formatINR(remainingSpendingBudget)}`;
    }
    if (overallLabelEl) {
        overallLabelEl.textContent = `${formatINR(totalSaved)} saved toward ${formatINR(totalTarget)} total target (${overallPct.toFixed(1)}%)`;
    }
    if (overallFillEl) {
        overallFillEl.style.width = `${Math.min(100, Math.max(0, overallPct))}%`;
    }
    if (goalsPanelSummaryEl) {
        goalsPanelSummaryEl.textContent = `${goals.length} goal(s) • ${completedCount} completed`;
    }
}

function renderSavingsGoalsList(userEmail) {
    const listContainer = document.getElementById('savingsGoalsList');
    if (!listContainer) return;

    const goals = getUserSavingsGoals(userEmail);
    listContainer.innerHTML = '';

    if (goals.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML = '<div class="empty-state-icon">🐷</div>';
        const p = document.createElement('p');
        p.style.fontWeight = '700';
        p.textContent = 'No savings goals created yet! Use the form on the left to set your first goal.';
        empty.appendChild(p);
        listContainer.appendChild(empty);
        return;
    }

    goals.forEach(goal => {
        const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
        const pct = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
        const isCompleted = Boolean(goal.completed) || (goal.targetAmount > 0 && goal.savedAmount >= goal.targetAmount);

        const card = document.createElement('div');
        card.className = `goal-card ${isCompleted ? 'completed' : ''}`;
        card.dataset.goalId = goal.id;

        const header = document.createElement('div');
        header.className = 'goal-card-header';

        const titleGroup = document.createElement('div');
        titleGroup.className = 'goal-title-group';

        const h3 = document.createElement('h3');
        h3.textContent = `🎯 ${goal.name}`;
        titleGroup.appendChild(h3);

        if (goal.description) {
            const descP = document.createElement('p');
            descP.className = 'goal-desc';
            descP.textContent = goal.description;
            titleGroup.appendChild(descP);
        }

        if (goal.deadline) {
            const dlP = document.createElement('p');
            dlP.className = 'goal-desc';
            dlP.style.marginTop = '2px';
            dlP.textContent = `📅 Target Date: ${formatDateDisplay(goal.deadline)}`;
            titleGroup.appendChild(dlP);
        }

        const badge = document.createElement('span');
        badge.className = `goal-status-badge ${isCompleted ? 'completed' : ''}`;
        badge.textContent = isCompleted ? '✅ Completed' : `${pct.toFixed(0)}% Saved`;

        header.appendChild(titleGroup);
        header.appendChild(badge);
        card.appendChild(header);

        const metricsGrid = document.createElement('div');
        metricsGrid.className = 'goal-metrics-grid';

        [
            { label: 'Target', value: formatINR(goal.targetAmount) },
            { label: 'Amount Saved', value: formatINR(goal.savedAmount) },
            { label: 'Remaining', value: formatINR(remaining) },
            { label: 'Progress', value: `${pct.toFixed(1)}%` }
        ].forEach(m => {
            const cell = document.createElement('div');
            cell.className = 'goal-metric';
            const span = document.createElement('span');
            span.textContent = m.label;
            const strong = document.createElement('strong');
            strong.textContent = m.value;
            cell.appendChild(span);
            cell.appendChild(strong);
            metricsGrid.appendChild(cell);
        });
        card.appendChild(metricsGrid);

        const barTrack = document.createElement('div');
        barTrack.className = 'budget-bar-track';
        const barFill = document.createElement('div');
        barFill.className = 'budget-bar-fill';
        barFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        barTrack.appendChild(barFill);
        card.appendChild(barTrack);

        const actionsRow = document.createElement('div');
        actionsRow.className = 'goal-card-actions';

        const leftBtns = document.createElement('div');
        leftBtns.style.display = 'flex';
        leftBtns.style.gap = '6px';
        leftBtns.style.flexWrap = 'wrap';

        const depositBtn = document.createElement('button');
        depositBtn.type = 'button';
        depositBtn.className = 'primary-button sm-button js-open-deposit';
        depositBtn.textContent = '+ Add Money';

        const withdrawBtn = document.createElement('button');
        withdrawBtn.type = 'button';
        withdrawBtn.className = 'secondary-button sm-button js-open-withdraw';
        withdrawBtn.textContent = '− Withdraw';

        leftBtns.appendChild(depositBtn);
        leftBtns.appendChild(withdrawBtn);

        const rightBtns = document.createElement('div');
        rightBtns.style.display = 'flex';
        rightBtns.style.gap = '6px';
        rightBtns.style.flexWrap = 'wrap';

        const completeBtn = document.createElement('button');
        completeBtn.type = 'button';
        completeBtn.className = 'icon-btn';
        completeBtn.textContent = isCompleted ? '↩️ Reopen' : '✔️ Mark Done';
        completeBtn.addEventListener('click', () => toggleGoalCompleted(goal.id, userEmail));

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'icon-btn js-edit-goal';
        editBtn.textContent = '✏️ Edit';
        editBtn.addEventListener('click', () => startEditSavingsGoal(goal.id, userEmail));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'icon-btn delete js-delete-goal';
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', () => confirmDeleteSavingsGoal(goal, userEmail));

        rightBtns.appendChild(completeBtn);
        rightBtns.appendChild(editBtn);
        rightBtns.appendChild(delBtn);

        actionsRow.appendChild(leftBtns);
        actionsRow.appendChild(rightBtns);
        card.appendChild(actionsRow);

        const drawer = document.createElement('div');
        drawer.className = 'goal-tx-drawer';

        const txForm = document.createElement('form');
        txForm.noValidate = true;

        const txModeTitle = document.createElement('div');
        txModeTitle.style.fontWeight = '700';
        txModeTitle.style.fontSize = '13px';
        txModeTitle.style.marginBottom = '8px';

        const formRow = document.createElement('div');
        formRow.className = 'form-row-2';

        const amtInput = document.createElement('input');
        amtInput.type = 'number';
        amtInput.min = '1';
        amtInput.step = 'any';
        amtInput.placeholder = 'Amount in ₹';
        amtInput.required = true;
        amtInput.className = 'js-goal-tx-amount';

        const noteInput = document.createElement('input');
        noteInput.type = 'text';
        noteInput.placeholder = 'Optional note (e.g. Stipend saved)';
        noteInput.className = 'js-goal-tx-note';

        formRow.appendChild(amtInput);
        formRow.appendChild(noteInput);

        const txBtnRow = document.createElement('div');
        txBtnRow.style.display = 'flex';
        txBtnRow.style.gap = '8px';
        txBtnRow.style.marginTop = '10px';

        const submitTxBtn = document.createElement('button');
        submitTxBtn.type = 'submit';
        submitTxBtn.className = 'primary-button sm-button js-submit-goal-tx';
        submitTxBtn.textContent = 'Confirm Deposit';

        const cancelTxBtn = document.createElement('button');
        cancelTxBtn.type = 'button';
        cancelTxBtn.className = 'secondary-button sm-button';
        cancelTxBtn.textContent = 'Cancel';

        txBtnRow.appendChild(submitTxBtn);
        txBtnRow.appendChild(cancelTxBtn);

        txForm.appendChild(txModeTitle);
        txForm.appendChild(formRow);
        txForm.appendChild(txBtnRow);
        drawer.appendChild(txForm);
        card.appendChild(drawer);

        let currentTxType = 'deposit';

        depositBtn.addEventListener('click', () => {
            currentTxType = 'deposit';
            txModeTitle.textContent = `⬆️ Add Money (Deposit) to "${goal.name}"`;
            submitTxBtn.textContent = 'Confirm Deposit';
            drawer.classList.add('open');
            amtInput.focus();
        });

        withdrawBtn.addEventListener('click', () => {
            currentTxType = 'withdraw';
            txModeTitle.textContent = `⬇️ Withdraw Money from "${goal.name}" (Available: ${formatINR(goal.savedAmount)})`;
            submitTxBtn.textContent = 'Confirm Withdrawal';
            drawer.classList.add('open');
            amtInput.focus();
        });

        cancelTxBtn.addEventListener('click', () => {
            drawer.classList.remove('open');
            txForm.reset();
        });

        txForm.addEventListener('submit', e => {
            e.preventDefault();
            const rawAmt = Number(amtInput.value);
            const noteText = noteInput.value.trim();
            handleGoalFundTransaction(goal.id, currentTxType, rawAmt, noteText, userEmail);
        });

        listContainer.appendChild(card);
    });
}

function handleGoalFundTransaction(goalId, txType, amount, note, userEmail) {
    hideBanner('savingsGlobalBanner');

    if (isNaN(amount) || amount <= 0) {
        showBanner('savingsGlobalBanner', 'Please enter a valid positive rupee amount greater than ₹0.', 'error');
        return;
    }

    const goals = getUserSavingsGoals(userEmail);
    const targetGoal = goals.find(g => g.id === goalId);
    if (!targetGoal) return;

    if (txType === 'withdraw' && amount > targetGoal.savedAmount) {
        showBanner(
            'savingsGlobalBanner',
            `Withdrawal rejected: You cannot withdraw ${formatINR(amount)} because "${targetGoal.name}" only has ${formatINR(targetGoal.savedAmount)} available.`,
            'error'
        );
        return;
    }

    const newSavedAmount = txType === 'deposit'
        ? targetGoal.savedAmount + amount
        : targetGoal.savedAmount - amount;

    const autoCompleted = targetGoal.targetAmount > 0 && newSavedAmount >= targetGoal.targetAmount;

    const updatedGoals = goals.map(g =>
        g.id === goalId
            ? {
                  ...g,
                  savedAmount: newSavedAmount,
                  completed: autoCompleted ? true : g.completed
              }
            : g
    );
    saveUserSavingsGoals(userEmail, updatedGoals);

    const transactions = getUserSavingsTransactions(userEmail);
    transactions.unshift({
        id: 'stx_' + Date.now(),
        userEmail: userEmail,
        goalId: targetGoal.id,
        goalName: targetGoal.name,
        type: txType,
        amount: amount,
        date: getTodayISO(),
        note: note || (txType === 'deposit' ? 'Savings deposit' : 'Savings withdrawal')
    });
    saveUserSavingsTransactions(userEmail, transactions);

    refreshAllSavingsViews(userEmail);

    const actionWord = txType === 'deposit' ? 'Deposited' : 'Withdrew';
    const prepWord = txType === 'deposit' ? 'into' : 'from';
    showBanner(
        'savingsGlobalBanner',
        `${actionWord} ${formatINR(amount)} ${prepWord} "${targetGoal.name}". New saved balance: ${formatINR(newSavedAmount)}!`,
        'success'
    );
}

function toggleGoalCompleted(goalId, userEmail) {
    const goals = getUserSavingsGoals(userEmail);
    const updated = goals.map(g =>
        g.id === goalId ? { ...g, completed: !g.completed } : g
    );
    saveUserSavingsGoals(userEmail, updated);
    refreshAllSavingsViews(userEmail);
}

function startEditSavingsGoal(goalId, userEmail) {
    const goals = getUserSavingsGoals(userEmail);
    const target = goals.find(g => g.id === goalId);
    if (!target) return;

    editingGoalId = target.id;
    const nameInput = document.getElementById('goalNameInput');
    const targetInput = document.getElementById('goalTargetInput');
    const initialGroup = document.getElementById('initialDepositGroup');
    const deadlineInput = document.getElementById('goalDeadlineInput');
    const descInput = document.getElementById('goalDescInput');
    const heading = document.getElementById('goalFormHeading');
    const submitBtn = document.getElementById('goalSubmitBtn');
    const cancelBtn = document.getElementById('cancelGoalEditBtn');

    if (nameInput) nameInput.value = target.name;
    if (targetInput) targetInput.value = String(target.targetAmount);
    if (initialGroup) initialGroup.style.display = 'none';
    if (deadlineInput) deadlineInput.value = target.deadline || '';
    if (descInput) descInput.value = target.description || '';
    if (heading) heading.textContent = 'Edit Savings Goal';
    if (submitBtn) submitBtn.textContent = 'Update Goal';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';

    hideBanner('goalFormBanner');
    if (nameInput) nameInput.focus();
}

function resetGoalFormMode() {
    editingGoalId = null;
    const form = document.getElementById('savingsGoalForm');
    if (form) form.reset();

    const initialGroup = document.getElementById('initialDepositGroup');
    const initialInput = document.getElementById('goalInitialDepositInput');
    const heading = document.getElementById('goalFormHeading');
    const submitBtn = document.getElementById('goalSubmitBtn');
    const cancelBtn = document.getElementById('cancelGoalEditBtn');

    if (initialGroup) initialGroup.style.display = 'block';
    if (initialInput) initialInput.value = '0';
    if (heading) heading.textContent = 'Create Savings Goal';
    if (submitBtn) submitBtn.textContent = 'Create Savings Goal';
    if (cancelBtn) cancelBtn.style.display = 'none';
}

function confirmDeleteSavingsGoal(goal, userEmail) {
    const modal = document.getElementById('savingsConfirmModal');
    const msg = document.getElementById('savingsConfirmMessage');
    if (!modal) return;

    if (msg) {
        msg.textContent = `Are you sure you want to delete "${goal.name}" (Saved: ${formatINR(goal.savedAmount)} / Target: ${formatINR(goal.targetAmount)})?`;
    }
    pendingSavingsConfirm = () => {
        const goals = getUserSavingsGoals(userEmail).filter(g => g.id !== goal.id);
        saveUserSavingsGoals(userEmail, goals);
        if (editingGoalId === goal.id) resetGoalFormMode();
        refreshAllSavingsViews(userEmail);
        showBanner('savingsGlobalBanner', `Deleted savings goal "${goal.name}".`, 'success');
    };
    modal.classList.add('open');
}

function renderSavingsTransactionHistory(userEmail) {
    const container = document.getElementById('savingsTxHistoryContainer');
    const filterSelect = document.getElementById('filterSavingsGoalTx');
    if (!container) return;

    const goals = getUserSavingsGoals(userEmail);
    const transactions = getUserSavingsTransactions(userEmail);

    if (filterSelect) {
        const currentFilter = filterSelect.value || 'ALL';
        filterSelect.innerHTML = '<option value="ALL">All Savings Goals</option>';
        goals.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g.id;
            opt.textContent = g.name;
            filterSelect.appendChild(opt);
        });
        if (currentFilter === 'ALL' || goals.some(g => g.id === currentFilter)) {
            filterSelect.value = currentFilter;
        }
    }

    const activeGoalFilter = filterSelect ? filterSelect.value : 'ALL';
    const filteredTx = transactions.filter(
        tx => activeGoalFilter === 'ALL' || tx.goalId === activeGoalFilter
    );

    container.innerHTML = '';

    if (filteredTx.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'No savings deposits or withdrawals recorded for this selection yet.';
        container.appendChild(empty);
        return;
    }

    filteredTx.forEach(tx => {
        const isDeposit = tx.type === 'deposit';
        const row = document.createElement('div');
        row.className = 'expense';

        const left = document.createElement('div');
        left.className = 'expense-info';

        const icon = document.createElement('span');
        icon.className = 'expense-icon';
        icon.textContent = isDeposit ? '⬆️' : '⬇️';

        const details = document.createElement('div');
        details.className = 'expense-details';

        const title = document.createElement('div');
        title.className = 'expense-title';
        title.textContent = `${tx.goalName} `;

        const badge = document.createElement('span');
        badge.className = `tx-badge ${isDeposit ? 'deposit' : 'withdraw'}`;
        badge.textContent = isDeposit ? 'Deposit' : 'Withdrawal';
        title.appendChild(badge);

        const meta = document.createElement('div');
        meta.className = 'expense-meta';
        meta.textContent = `${formatDateDisplay(tx.date)}${tx.note ? ' • ' + tx.note : ''}`;

        details.appendChild(title);
        details.appendChild(meta);
        left.appendChild(icon);
        left.appendChild(details);

        const right = document.createElement('div');
        right.className = 'expense-right';

        const amt = document.createElement('b');
        amt.className = 'expense-amount';
        amt.style.color = isDeposit ? 'var(--success)' : 'var(--warning)';
        amt.textContent = `${isDeposit ? '+' : '-'}${formatINR(tx.amount)}`;

        right.appendChild(amt);
        row.appendChild(left);
        row.appendChild(right);
        container.appendChild(row);
    });
}

function refreshAllSavingsViews(userEmail) {
    renderSavingsSummary(userEmail);
    renderSavingsGoalsList(userEmail);
    renderSavingsTransactionHistory(userEmail);
}

function initSavingsPage() {
    const currentUser = requireAuthenticatedSavingsUser();
    if (!currentUser) return;

    const userEmail = currentUser.email;
    ensureUserSavingsSeeded(userEmail);

    const welcomeHeading = document.getElementById('savingsWelcomeHeading');
    if (welcomeHeading) {
        welcomeHeading.textContent = `${currentUser.name.split(' ')[0]}'s Savings Goals 🐷`;
    }

    const presetButtons = document.querySelectorAll('.js-goal-preset');
    presetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nameInput = document.getElementById('goalNameInput');
            const targetInput = document.getElementById('goalTargetInput');
            const descInput = document.getElementById('goalDescInput');
            if (nameInput) nameInput.value = btn.dataset.name || '';
            if (targetInput) targetInput.value = btn.dataset.target || '';
            if (descInput) descInput.value = btn.dataset.desc || '';
        });
    });

    const goalForm = document.getElementById('savingsGoalForm');
    if (goalForm) {
        goalForm.addEventListener('submit', e => {
            e.preventDefault();
            hideBanner('goalFormBanner');
            hideBanner('savingsGlobalBanner');

            const name = document.getElementById('goalNameInput').value.trim();
            const targetAmount = Number(document.getElementById('goalTargetInput').value);
            const initialDeposit = Number(document.getElementById('goalInitialDepositInput').value || 0);
            const deadline = document.getElementById('goalDeadlineInput').value || '';
            const description = document.getElementById('goalDescInput').value.trim();

            if (!name) {
                showBanner('goalFormBanner', 'Please enter a savings goal name.', 'error');
                return;
            }
            if (isNaN(targetAmount) || targetAmount <= 0) {
                showBanner('goalFormBanner', 'Target amount must be a valid positive number in ₹.', 'error');
                return;
            }
            if (!editingGoalId && (isNaN(initialDeposit) || initialDeposit < 0)) {
                showBanner('goalFormBanner', 'Initial deposit cannot be negative.', 'error');
                return;
            }

            const goals = getUserSavingsGoals(userEmail);

            if (editingGoalId) {
                const updated = goals.map(g =>
                    g.id === editingGoalId
                        ? {
                              ...g,
                              name,
                              targetAmount,
                              deadline,
                              description,
                              completed: g.savedAmount >= targetAmount ? true : g.completed
                          }
                        : g
                );
                saveUserSavingsGoals(userEmail, updated);
                resetGoalFormMode();
                refreshAllSavingsViews(userEmail);
                showBanner('goalFormBanner', `Updated savings goal "${name}"!`, 'success');
            } else {
                const newGoalId = 'goal_' + Date.now();
                const isDone = initialDeposit >= targetAmount;
                const newGoal = {
                    id: newGoalId,
                    userEmail: userEmail,
                    name: name,
                    targetAmount: targetAmount,
                    savedAmount: initialDeposit,
                    deadline: deadline,
                    description: description,
                    completed: isDone,
                    createdAt: getTodayISO()
                };
                goals.unshift(newGoal);
                saveUserSavingsGoals(userEmail, goals);

                if (initialDeposit > 0) {
                    const txList = getUserSavingsTransactions(userEmail);
                    txList.unshift({
                        id: 'stx_' + Date.now(),
                        userEmail: userEmail,
                        goalId: newGoalId,
                        goalName: name,
                        type: 'deposit',
                        amount: initialDeposit,
                        date: getTodayISO(),
                        note: 'Initial goal deposit'
                    });
                    saveUserSavingsTransactions(userEmail, txList);
                }

                resetGoalFormMode();
                refreshAllSavingsViews(userEmail);
                showBanner('goalFormBanner', `Created savings goal "${name}" (Target: ${formatINR(targetAmount)})!`, 'success');
            }
        });
    }

    const cancelGoalEditBtn = document.getElementById('cancelGoalEditBtn');
    if (cancelGoalEditBtn) {
        cancelGoalEditBtn.addEventListener('click', () => {
            resetGoalFormMode();
            hideBanner('goalFormBanner');
        });
    }

    const filterSelect = document.getElementById('filterSavingsGoalTx');
    if (filterSelect) {
        filterSelect.addEventListener('change', () => renderSavingsTransactionHistory(userEmail));
    }

    const cancelConfirmBtn = document.getElementById('savingsConfirmCancelBtn');
    const actionConfirmBtn = document.getElementById('savingsConfirmActionBtn');
    const modal = document.getElementById('savingsConfirmModal');

    if (cancelConfirmBtn && modal) {
        cancelConfirmBtn.addEventListener('click', () => {
            modal.classList.remove('open');
            pendingSavingsConfirm = null;
        });
    }
    if (actionConfirmBtn && modal) {
        actionConfirmBtn.addEventListener('click', () => {
            if (typeof pendingSavingsConfirm === 'function') {
                pendingSavingsConfirm();
            }
            modal.classList.remove('open');
            pendingSavingsConfirm = null;
        });
    }

    refreshAllSavingsViews(userEmail);
}

document.addEventListener('DOMContentLoaded', () => {
    initSavingsPage();
});
