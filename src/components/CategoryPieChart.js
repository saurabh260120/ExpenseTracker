import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView
} from 'react-native';

const CategoryPieChart = ({ categories }) => {
  const total = Object.values(categories).reduce((sum, cat) => sum + cat.total, 0);

  if (total === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No expenses yet</Text>
      </View>
    );
  }

  // Convert to array and sort by amount (descending)
  const sortedCategories = Object.entries(categories)
    .map(([name, data]) => ({
      name,
      ...data,
      percentage: ((data.total / total) * 100).toFixed(1)
    }))
    .sort((a, b) => b.total - a.total);

  const colors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#6366f1'
  ];

  return (
    <View style={styles.container}>
      <View style={styles.listContainer}>
        {sortedCategories.map((category, idx) => (
          <View key={category.name} style={styles.categoryRow}>
            <View style={styles.categoryInfo}>
              <View
                style={[
                  styles.colorDot,
                  { backgroundColor: colors[idx % colors.length] }
                ]}
              />
              <View style={styles.categoryDetails}>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.transactionCount}>
                  {category.count} transaction{category.count !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
            <View style={styles.categoryAmount}>
              <Text style={styles.amount}>₹{category.total.toFixed(2)}</Text>
              <Text style={styles.percentage}>{category.percentage}%</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Legend/Summary Bar */}
      <View style={styles.summaryBar}>
        <View style={styles.barSegments}>
          {sortedCategories.map((category, idx) => (
            <View
              key={category.name}
              style={[
                styles.barSegment,
                {
                  backgroundColor: colors[idx % colors.length],
                  width: `${category.percentage}%`
                }
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af'
  },
  listContainer: {
    marginBottom: 16
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6'
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 12
  },
  categoryDetails: {
    flex: 1
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2
  },
  transactionCount: {
    fontSize: 11,
    color: '#9ca3af'
  },
  categoryAmount: {
    alignItems: 'flex-end',
    marginLeft: 12
  },
  amount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2
  },
  percentage: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600'
  },
  summaryBar: {
    marginTop: 8
  },
  barSegments: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden'
  },
  barSegment: {
    height: '100%'
  }
});

export default CategoryPieChart;
