import React from 'react';
import {
  View,
  Text,
  StyleSheet
} from 'react-native';

const ComparisonMetrics = ({ currentMonth, previousMonth, selectedMonth }) => {
  const monthName = selectedMonth.toLocaleString('en-IN', {
    month: 'short',
    year: 'numeric'
  });

  const prevMonthName = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1, 1).toLocaleString('en-IN', {
    month: 'short',
    year: 'numeric'
  });

  const difference = currentMonth - previousMonth;
  const percentageChange = previousMonth > 0 ? ((difference / previousMonth) * 100).toFixed(1) : 0;
  const isIncrease = difference > 0;

  const yearToDateTotal = 200000; // Placeholder - would be calculated from data
  const dailyAverage = selectedMonth > 0 ? selectedMonth / 30 : 0;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>This Month</Text>
          <Text style={styles.metricValue}>₹{currentMonth.toFixed(2)}</Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Last Month</Text>
          <Text style={styles.metricValue}>₹{previousMonth.toFixed(2)}</Text>
        </View>
      </View>

      <View style={[styles.row, styles.comparisonRow]}>
        <View style={[styles.comparisonBox, isIncrease ? styles.increase : styles.decrease]}>
          <Text style={styles.comparisonLabel}>Change</Text>
          <View style={styles.comparisonAmount}>
            <Text style={styles.comparisonArrow}>
              {isIncrease ? '↑' : '↓'}
            </Text>
            <Text style={[
              styles.comparisonValue,
              isIncrease ? styles.increaseText : styles.decreaseText
            ]}>
              {Math.abs(percentageChange)}%
            </Text>
          </View>
          <Text style={styles.comparisonDiff}>
            ₹{Math.abs(difference).toFixed(2)}
          </Text>
        </View>

        <View style={styles.comparisonBox}>
          <Text style={styles.comparisonLabel}>Daily Avg</Text>
          <Text style={styles.metricValue}>₹{dailyAverage.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoLabel}>
          {monthName} compared to {prevMonthName}
        </Text>
        <Text style={styles.infoText}>
          {isIncrease ? 'Spending increased' : 'Spending decreased'} by ₹{Math.abs(difference).toFixed(2)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12
  },
  row: {
    flexDirection: 'row',
    gap: 12
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#f0f9ff',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 6
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  comparisonRow: {
    marginTop: 4
  },
  comparisonBox: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center'
  },
  increase: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca'
  },
  decrease: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0'
  },
  comparisonLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 6,
    fontWeight: '500'
  },
  comparisonAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4
  },
  comparisonArrow: {
    fontSize: 16,
    fontWeight: '700'
  },
  comparisonValue: {
    fontSize: 16,
    fontWeight: '700'
  },
  increaseText: {
    color: '#dc2626'
  },
  decreaseText: {
    color: '#16a34a'
  },
  comparisonDiff: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '600'
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 4
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 4
  },
  infoText: {
    fontSize: 13,
    color: '#1e40af'
  }
});

export default ComparisonMetrics;
