import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList
} from 'react-native';

const RecentTransactions = ({ expenses, limit = 5 }) => {
  // Sort by date (newest first) and take limit
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.expenseDate) - new Date(a.expenseDate))
    .slice(0, limit);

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

  const getTypeEmoji = (type) => {
    switch (type) {
      case 'personal':
        return '👤';
      case 'group':
        return '👥';
      case 'cc_transfer':
        return '💳';
      default:
        return '💰';
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (recentExpenses.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No recent transactions</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={recentExpenses}
        keyExtractor={item => item.id?.toString() || Math.random().toString()}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={styles.transactionRow}>
            <View style={styles.transactionInfo}>
              <View style={styles.categoryHeader}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: getCategoryColor(item.category) }
                  ]}
                />
                <Text style={styles.categoryName}>{item.category}</Text>
                <Text style={styles.typeEmoji}>{getTypeEmoji(item.type)}</Text>
              </View>
              <View style={styles.descriptionRow}>
                <Text
                  style={styles.description}
                  numberOfLines={1}
                >
                  {item.description || 'No description'}
                </Text>
              </View>
              <Text style={styles.dateTime}>{formatDate(item.expenseDate)}</Text>
            </View>

            <View style={styles.amountBox}>
              <Text style={styles.amount}>₹{item.amount.toFixed(2)}</Text>
              {item.type === 'group' && item.myShare && (
                <Text style={styles.share}>
                  (₹{item.myShare.toFixed(2)})
                </Text>
              )}
            </View>
          </View>
        )}
      />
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
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6'
  },
  transactionInfo: {
    flex: 1,
    gap: 4
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937'
  },
  typeEmoji: {
    fontSize: 12
  },
  descriptionRow: {
    flexDirection: 'row'
  },
  description: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1
  },
  dateTime: {
    fontSize: 11,
    color: '#9ca3af',
    marginLeft: 18
  },
  amountBox: {
    alignItems: 'flex-end',
    marginLeft: 12
  },
  amount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937'
  },
  share: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2
  }
});

export default RecentTransactions;
