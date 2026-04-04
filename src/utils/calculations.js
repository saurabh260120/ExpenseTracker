/**
 * Calculation utilities for expenses
 */

/**
 * Calculate total expenses for a date range
 * For group expenses, only counts the user's share
 */
export const calculateTotalExpenses = (expenses, fromDate, toDate) => {
  return expenses
    .filter(exp => {
      const expDate = new Date(exp.expenseDate);
      return expDate >= fromDate && expDate <= toDate && !exp.isDeleted;
    })
    .reduce((sum, exp) => {
      // For group expenses, add only the user's share
      if (exp.type === 'group') {
        return sum + calculateGroupShare(exp);
      }
      // For personal and CC transfer, add full amount
      return sum + exp.amount;
    }, 0);
};

/**
 * Calculate expenses by category
 * For group expenses, only counts the user's share
 */
export const calculateByCategory = (expenses, fromDate, toDate) => {
  const byCategory = {};

  expenses
    .filter(exp => {
      const expDate = new Date(exp.expenseDate);
      return expDate >= fromDate && expDate <= toDate && !exp.isDeleted;
    })
    .forEach(exp => {
      if (!byCategory[exp.category]) {
        byCategory[exp.category] = { total: 0, count: 0, items: [] };
      }
      // For group expenses, add only the user's share
      const amountToAdd = exp.type === 'group' ? calculateGroupShare(exp) : exp.amount;
      byCategory[exp.category].total += amountToAdd;
      byCategory[exp.category].count += 1;
      byCategory[exp.category].items.push(exp);
    });

  return byCategory;
};

/**
 * Calculate monthly totals
 */
export const calculateMonthlyTotals = (expenses) => {
  const monthly = {};

  expenses
    .filter(exp => !exp.isDeleted)
    .forEach(exp => {
      const date = new Date(exp.expenseDate);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!monthly[month]) {
        monthly[month] = { total: 0, count: 0 };
      }

      monthly[month].total += exp.amount;
      monthly[month].count += 1;
    });

  return monthly;
};

/**
 * Calculate group expense share
 */
export const calculateGroupShare = (expense) => {
  if (expense.type !== 'group' || !expense.myShare) {
    return 0;
  }

  if (expense.shareType === 'percentage') {
    return (expense.amount * expense.myShare) / 100;
  }

  return expense.myShare;
};

/**
 * Calculate total personal share in group expenses
 */
export const calculatePersonalShare = (expenses, fromDate, toDate) => {
  return expenses
    .filter(exp => {
      const expDate = new Date(exp.expenseDate);
      return (
        exp.type === 'group' &&
        expDate >= fromDate &&
        expDate <= toDate &&
        !exp.isDeleted
      );
    })
    .reduce((sum, exp) => sum + calculateGroupShare(exp), 0);
};

/**
 * Get date range for month
 */
export const getMonthDateRange = (year, month) => {
  const fromDate = new Date(year, month - 1, 1);
  const toDate = new Date(year, month, 0, 23, 59, 59);
  return { fromDate, toDate };
};

/**
 * Get current month date range
 */
export const getCurrentMonthDateRange = () => {
  const now = new Date();
  return getMonthDateRange(now.getFullYear(), now.getMonth() + 1);
};

export default {
  calculateTotalExpenses,
  calculateByCategory,
  calculateMonthlyTotals,
  calculateGroupShare,
  calculatePersonalShare,
  getMonthDateRange,
  getCurrentMonthDateRange
};
