import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';

const ExpenseListItem = ({ expense }) => {
  const getTypeColor = () => {
    switch (expense.type) {
      case 'group':
        return '#f97316';
      case 'cc_transfer':
        return '#ef4444';
      default:
        return '#3b82f6';
    }
  };

  const getTypeLabel = () => {
    switch (expense.type) {
      case 'group':
        return `Group (${expense.groupName})`;
      case 'cc_transfer':
        return 'CC Transfer';
      default:
        return 'Personal';
    }
  };

  return (
    <Card style={styles.card}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.category}>{expense.category}</Text>
          <Text numberOfLines={1} style={styles.description}>
            {expense.description || 'No description'}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.date}>
              {new Date(expense.expenseDate).toLocaleDateString()}
            </Text>
            <View
              style={[styles.typeBadge, { borderLeftColor: getTypeColor() }]}
            >
              <Text style={styles.typeLabel}>{getTypeLabel()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.rightContent}>
          <Text style={styles.amount}>₹{expense.amount.toFixed(2)}</Text>
          {expense.type === 'group' && expense.myShare && (
            <Text style={styles.share}>
              My share: ₹{expense.myShare.toFixed(2)}
            </Text>
          )}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 4,
    marginHorizontal: 12
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  content: {
    flex: 1
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4
  },
  description: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 8
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  date: {
    fontSize: 12,
    color: '#9ca3af'
  },
  typeBadge: {
    borderLeftWidth: 3,
    paddingLeft: 8
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280'
  },
  rightContent: {
    alignItems: 'flex-end',
    marginLeft: 12
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8
  },
  share: {
    fontSize: 12,
    color: '#f97316',
    fontWeight: '600'
  }
});

export default ExpenseListItem;
