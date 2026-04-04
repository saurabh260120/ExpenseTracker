import React from 'react';
import {
  View,
  Text,
  StyleSheet
} from 'react-native';
import { calculateGroupShare } from '../utils/calculations';

const DailySpendingTrend = ({ expenses, daysToShow = 7 }) => {
  // Group expenses by date
  const dailyData = {};
  const today = new Date();

  // Initialize last N days with 0
  for (let i = daysToShow - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateKey = date.toISOString().split('T')[0];
    dailyData[dateKey] = 0;
  }

  // Add actual expenses
  expenses.forEach(exp => {
    const expDate = new Date(exp.expenseDate);
    const dateKey = expDate.toISOString().split('T')[0];
    if (dailyData.hasOwnProperty(dateKey)) {
      // For group expenses, add only the user's share
      const amountToAdd = exp.type === 'group' ? calculateGroupShare(exp) : exp.amount;
      dailyData[dateKey] += amountToAdd;
    }
  });

  const sortedDates = Object.keys(dailyData).sort();
  const dailyValues = sortedDates.map(date => ({
    date,
    amount: dailyData[date]
  }));

  const maxAmount = Math.max(...dailyValues.map(d => d.amount), 1);
  const maxBarHeight = 120;

  const getDayLabel = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split('T')[0]) {
      return 'Today';
    }
    if (dateStr === yesterday.toISOString().split('T')[0]) {
      return 'Yest';
    }
    return new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'short' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        {dailyValues.map((day, idx) => {
          const barHeight = (day.amount / maxAmount) * maxBarHeight;
          const hasExpense = day.amount > 0;

          return (
            <View key={idx} style={styles.dayColumn}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: hasExpense ? '#3b82f6' : '#e5e7eb'
                    }
                  ]}
                />
              </View>
              <Text style={styles.dayLabel}>{getDayLabel(day.date)}</Text>
              {hasExpense && (
                <Text style={styles.amount}>₹{day.amount.toFixed(0)}</Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 8
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 180,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    paddingVertical: 8
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4
  },
  barWrapper: {
    width: '70%',
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center'
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 6
  },
  dayLabel: {
    fontSize: 10,
    color: '#6b7280',
    fontWeight: '500'
  },
  amount: {
    fontSize: 9,
    color: '#1f2937',
    fontWeight: '600'
  }
});

export default DailySpendingTrend;
