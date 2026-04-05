import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import Button from '../components/Button';
import Card from '../components/Card';
import CategoryPieChart from '../components/CategoryPieChart';
import SimpleBarChart from '../components/SimpleBarChart';
import DailySpendingTrend from '../components/DailySpendingTrend';
import ComparisonMetrics from '../components/ComparisonMetrics';
import RecentTransactions from '../components/RecentTransactions';
import { getExpenses, resetDatabase } from '../database/db';
import { setExpenses } from '../store/slices/expensesSlice';
import { setSMSMessages } from '../store/slices/smsSlice';
import {
  calculateTotalExpenses,
  calculateByCategory,
  getMonthDateRange
} from '../utils/calculations';

const DashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { expenses } = useSelector(state => state.expenses);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [categoryBreakdown, setCategoryBreakdown] = useState({});
  const [previousMonthTotal, setPreviousMonthTotal] = useState(0);
  const [topCategories, setTopCategories] = useState([]);
  const [yearToDateTotal, setYearToDateTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'personal' | 'group'
  const [paidForOthers, setPaidForOthers] = useState(0);

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, typeFilter]);

  const loadDashboardData = async () => {
    try {
      const currentYear = selectedMonth.getFullYear();
      const currentMonth = selectedMonth.getMonth() + 1;

      // Load current month data
      const { fromDate, toDate } = getMonthDateRange(currentYear, currentMonth);
      const queryFilters = {
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString()
      };
      if (typeFilter !== 'all') queryFilters.type = typeFilter;

      const currentExps = await getExpenses(queryFilters);
      dispatch(setExpenses(currentExps || []));

      // Calculate current month metrics
      const total = calculateTotalExpenses(currentExps || [], fromDate, toDate);
      const breakdown = calculateByCategory(currentExps || [], fromDate, toDate);
      setMonthlyTotal(total);
      setCategoryBreakdown(breakdown);

      // Calculate top 5 categories
      const topCats = Object.entries(breakdown)
        .map(([name, data]) => ({
          name,
          value: data.total,
          color: getCategoryColor(name),
          count: data.count
        }))
        .filter(c => c.value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);
      setTopCategories(topCats);

      // Paid for others (from group expenses, all time this month)
      const allGroupExps = currentExps?.filter(e => e.type === 'group') || [];
      const othersTotal = allGroupExps.reduce((sum, e) => sum + (e.othersShare || 0), 0);
      setPaidForOthers(othersTotal);

      // Load previous month data
      const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
      const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
      const { fromDate: prevFromDate, toDate: prevToDate } = getMonthDateRange(prevYear, prevMonth);
      const prevExps = await getExpenses({
        fromDate: prevFromDate.toISOString(),
        toDate: prevToDate.toISOString()
      });
      const prevTotal = calculateTotalExpenses(prevExps || [], prevFromDate, prevToDate);
      setPreviousMonthTotal(prevTotal);

      // Calculate year-to-date total
      const { fromDate: yearFromDate, toDate: yearToDate } = getMonthDateRange(currentYear, 12);
      yearFromDate.setMonth(0);
      yearFromDate.setDate(1);
      yearToDate.setDate(toDate.getDate());

      const yearExpenses = await getExpenses({
        fromDate: yearFromDate.toISOString(),
        toDate: yearToDate.toISOString()
      });
      const yearTotal = calculateTotalExpenses(yearExpenses || [], yearFromDate, yearToDate);
      setYearToDateTotal(yearTotal);
    } catch (_error) {
      console.error('Error loading dashboard data:', _error);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      Food: '#f87171',
      Transport: '#fb923c',
      Entertainment: '#a78bfa',
      Shopping: '#ec4899',
      Bills: '#3b82f6',
      Health: '#10b981',
      Education: '#8b5cf6',
      Other: '#6b7280'
    };
    return colors[category] || '#6b7280';
  };

  const handlePreviousMonth = () => {
    const prev = new Date(selectedMonth);
    prev.setMonth(prev.getMonth() - 1);
    setSelectedMonth(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(selectedMonth);
    next.setMonth(next.getMonth() + 1);
    setSelectedMonth(next);
  };

  const monthName = selectedMonth.toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric'
  });

  const transactionCount = expenses.length;
  const avgPerTransaction = transactionCount > 0 ? monthlyTotal / transactionCount : 0;
  const daysInSelectedMonth = daysInMonth(selectedMonth);
  const avgPerDay = monthlyTotal / daysInSelectedMonth;

  const handleResetDatabase = () => {
    Alert.alert(
      'Reset Database',
      'Are you sure you want to permanently delete all data? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetDatabase();
              await loadDashboardData();
              dispatch(setSMSMessages([]));
              Alert.alert('Success', 'Database has been fully reset.');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset database.');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with Month Navigation */}
        <Card style={styles.monthCard}>
          <View style={styles.monthHeader}>
            <TouchableOpacity onPress={handlePreviousMonth} style={styles.navButton}>
              <Text style={styles.navArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthName}>{monthName}</Text>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
              <Text style={styles.navArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Main Summary Card */}
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Spent</Text>
          <Text style={styles.totalAmount}>₹{monthlyTotal.toFixed(2)}</Text>
          <View style={styles.summaryMeta}>
            <Text style={styles.summarySubtext}>
              {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.summarySeparator}>•</Text>
            <Text style={styles.summarySubtext}>
              ₹{avgPerDay.toFixed(2)}/day
            </Text>
          </View>
        </Card>

        {/* Personal / Group Filter */}
        <View style={styles.typeFilterRow}>
          {['all','personal','group'].map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.typeFilterBtn, typeFilter === t && styles.typeFilterBtnActive]}
              onPress={() => setTypeFilter(t)}
            >
              <Text style={[styles.typeFilterText, typeFilter === t && styles.typeFilterTextActive]}>
                {t === 'all' ? '🌐 All' : t === 'personal' ? '👤 Personal' : '👥 Group'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Paid for Others card - show when group expenses exist */}
        {paidForOthers > 0 && (
          <Card style={styles.othersCard}>
            <Text style={styles.othersLabel}>🤝 Paid for Others this month</Text>
            <Text style={styles.othersAmount}>₹{paidForOthers.toFixed(2)}</Text>
            <Text style={styles.othersSubtext}>Amount you spent on behalf of others in group expenses</Text>
          </Card>
        )}

        {/* Year-to-Date Summary */}
        <Card style={styles.yearCard}>
          <Text style={styles.yearLabel}>📅 Year to Date</Text>
          <Text style={styles.yearTotal}>₹{yearToDateTotal.toFixed(2)}</Text>
          <Text style={styles.yearSubtext}>
            {(yearToDateTotal / monthlyTotal).toFixed(1)}x this month
          </Text>
        </Card>

        {/* Comparison Metrics */}
        {previousMonthTotal > 0 && (
          <Card>
            <Text style={styles.sectionTitle}>📊 Month Comparison</Text>
            <ComparisonMetrics
              currentMonth={monthlyTotal}
              previousMonth={previousMonthTotal}
              selectedMonth={selectedMonth}
            />
          </Card>
        )}

        {/* Daily Spending Trend */}
        <Card>
          <Text style={styles.sectionTitle}>📈 Daily Trend (Last 7 Days)</Text>
          <DailySpendingTrend expenses={expenses} daysToShow={7} />
        </Card>

        {/* Top Categories Bar Chart */}
        {topCategories.length > 0 && (
          <Card>
            <Text style={styles.sectionTitle}>🏆 Top Categories</Text>
            <SimpleBarChart
              data={topCategories}
              maxValue={topCategories[0]?.value || 1}
              height={220}
            />
          </Card>
        )}

        {/* Category Breakdown */}
        {Object.keys(categoryBreakdown).length > 0 && (
          <Card>
            <Text style={styles.sectionTitle}>🍱 All Categories</Text>
            <CategoryPieChart categories={categoryBreakdown} />
          </Card>
        )}

        {/* Key Statistics */}
        <Card>
          <Text style={styles.sectionTitle}>📋 Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>₹{avgPerDay.toFixed(2)}</Text>
              <Text style={styles.statLabel}>Daily Avg</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statValue}>{transactionCount}</Text>
              <Text style={styles.statLabel}>Transactions</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statValue}>₹{avgPerTransaction.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Avg Amount</Text>
            </View>
          </View>
        </Card>

        {/* Recent Transactions */}
        {expenses.length > 0 && (
          <Card>
            <Text style={styles.sectionTitle}>⏰ Recent Transactions</Text>
            <RecentTransactions expenses={expenses} limit={5} />
          </Card>
        )}

        {/* Empty State */}
        {monthlyTotal === 0 && (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>No expenses this month</Text>
            <Text style={styles.emptySubtext}>
              Start adding expenses to see your dashboard
            </Text>
          </Card>
        )}

        <View style={styles.resetContainer}>
          <TouchableOpacity style={styles.resetButton} onPress={handleResetDatabase}>
            <Text style={styles.resetButtonText}>⚠️ Reset Database</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
};

const daysInMonth = (date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6'
  },
  scrollView: {
    padding: 12
  },
  monthCard: {
    marginBottom: 12
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12
  },
  navButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 6
  },
  navArrow: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2937'
  },
  monthName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    flex: 1,
    textAlign: 'center'
  },
  summaryCard: {
    backgroundColor: '#3b82f6',
    marginBottom: 12,
    padding: 24
  },
  summaryLabel: {
    fontSize: 13,
    color: '#93c5fd',
    fontWeight: '500',
    marginBottom: 8
  },
  totalAmount: {
    fontSize: 42,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8
  },
  summaryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  summarySubtext: {
    fontSize: 12,
    color: '#dbeafe'
  },
  summarySeparator: {
    color: '#dbeafe',
    fontSize: 12
  },
  yearCard: {
    backgroundColor: '#10b981',
    marginBottom: 12,
    padding: 16
  },
  yearLabel: {
    fontSize: 12,
    color: '#6ee7b7',
    fontWeight: '600',
    marginBottom: 6
  },
  yearTotal: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6
  },
  yearSubtext: {
    fontSize: 12,
    color: '#a7f3d0'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#dbeafe'
  },
  categoryRow: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomColor: '#e5e7eb',
    borderBottomWidth: 1
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937'
  },
  categoryCount: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937'
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600'
  },
  categoryBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden'
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 3
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  statBox: {
    flex: 1,
    backgroundColor: '#f0f9ff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3b82f6',
    marginBottom: 4
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500'
  },
  emptyCard: {
    paddingVertical: 40,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af'
  },
  resetContainer: {
    padding: 16,
    alignItems: 'center',
    marginTop: 10
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fca5a5'
  },
  resetButtonText: {
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 14
  },
  spacer: {
    height: 24
  },
  typeFilterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 4
  },
  typeFilterBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  typeFilterBtnActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6'
  },
  typeFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151'
  },
  typeFilterTextActive: {
    color: '#fff'
  },
  othersCard: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    marginBottom: 12,
    padding: 16
  },
  othersLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#166534',
    marginBottom: 4
  },
  othersAmount: {
    fontSize: 26,
    fontWeight: '700',
    color: '#15803d',
    marginBottom: 4
  },
  othersSubtext: {
    fontSize: 11,
    color: '#4ade80'
  }
});

export default DashboardScreen;
