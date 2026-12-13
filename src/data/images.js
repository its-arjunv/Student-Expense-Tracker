/**
 * CE3 Mandatory Concept #4: Images Stored in JavaScript Arrays
 * -------------------------------------------------------------
 * Every single image rendered across the Student Expense Tracker React SPA
 * is declared inside structured JavaScript arrays below and rendered via
 * Array.prototype.map() with unique React keys. No hardcoded <img> paths
 * exist inside component JSX.
 */

export const heroImages = [
  {
    id: 'hero-finance',
    src: '/images/hero-finance.svg',
    alt: 'Student Expense Tracker smart budgeting and bar chart illustration',
    caption: 'Real-time student budgeting & visual spending overview'
  }
];

export const featureImages = [
  {
    id: 'feat-expenses',
    src: '/images/feature-expenses.svg',
    alt: 'Daily expense tracking illustration',
    title: 'Expense Management',
    description:
      'Add, edit, delete, search, filter, and sort every hostel, canteen, and academic expense with instant totals.',
    route: '/expenses',
    cta: 'Manage Expenses →'
  },
  {
    id: 'feat-budget',
    src: '/images/feature-budget.svg',
    alt: 'Monthly budget alerts illustration',
    title: 'Monthly Budget Alerts',
    description:
      'Set your monthly pocket-money limit with automatic 80% warning and 100% over-budget visual alerts.',
    route: '/budget',
    cta: 'Check Budget →'
  },
  {
    id: 'feat-savings',
    src: '/images/feature-savings.svg',
    alt: 'Student savings goals piggy bank illustration',
    title: 'Savings Goals Tracker',
    description:
      'Build separate savings goals for laptops, books, or emergency funds with deposits, withdrawals, and history.',
    route: '/savings',
    cta: 'Open Savings →'
  },
  {
    id: 'feat-calendar',
    src: '/images/feature-calendar.svg',
    alt: 'Day-wise expense calendar illustration',
    title: 'Day-Wise Expense Calendar',
    description:
      'Explore spending day by day on an interactive Mon–Sun monthly calendar and add date-specific expenses.',
    route: '/calendar',
    cta: 'Open Calendar →'
  },
  {
    id: 'feat-reports',
    src: '/images/feature-reports.svg',
    alt: 'Visual spending charts and analytics illustration',
    title: 'Canvas Analytics & Reports',
    description:
      'Inspect category-wise doughnut charts, daily bar charts, and payment breakdowns powered by HTML5 Canvas.',
    route: '/reports',
    cta: 'View Reports →'
  },
  {
    id: 'feat-security',
    src: '/images/feature-security.svg',
    alt: 'Private local storage and theme settings illustration',
    title: 'Dark Mode & Local Privacy',
    description:
      'Switch smoothly between light and dark themes while keeping your student financial records persisted locally.',
    route: '/settings',
    cta: 'Open Settings →'
  }
];

export const dashboardImages = [
  {
    id: 'dashboard-banner',
    src: '/images/dashboard-banner.svg',
    alt: 'Student financial dashboard overview illustration'
  }
];

export const savingsImages = [
  {
    id: 'savings-banner',
    src: '/images/savings-banner.svg',
    alt: 'Student savings milestones and progress illustration'
  }
];

export const calendarImages = [
  {
    id: 'calendar-banner',
    src: '/images/calendar-banner.svg',
    alt: 'Interactive monthly day-wise spending calendar illustration'
  }
];

export const reportsImages = [
  {
    id: 'reports-banner',
    src: '/images/reports-banner.svg',
    alt: 'Expense doughnut and bar analytics chart illustration'
  }
];

export const authImages = [
  {
    id: 'auth-student',
    src: '/images/auth-student.svg',
    alt: 'Student account sign-in and registration illustration'
  }
];

export const settingsImages = [
  {
    id: 'settings-profile',
    src: '/images/settings-profile.svg',
    alt: 'Student profile and app preferences illustration'
  }
];
