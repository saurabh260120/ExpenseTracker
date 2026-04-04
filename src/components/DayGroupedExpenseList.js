import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity
} from 'react-native';
import { calculateGroupShare } from '../utils/calculations';
import ExpenseListItem from './ExpenseListItem';

const DayGroupedExpenseList = ({
  expenses,
  onEditExpense,
  onDeleteExpense,
  emptyMessage
}) => {
  const formatDayLabel = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const dateNoTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    const todayNoTime = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const yesterdayNoTime = new Date(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate()
    );

    if (dateNoTime.getTime() === todayNoTime.getTime()) {
      return 'Today';
    }
    if (dateNoTime.getTime() === yesterdayNoTime.getTime()) {
      return 'Yesterday';
    }

    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-IN', options);
  };

  // Group expenses by day
  const groupedData = expenses.reduce((acc, expense) => {
    const expDate = new Date(expense.expenseDate);
    const day = new Date(expDate.getFullYear(), expDate.getMonth(), expDate.getDate());
    const dayKey = day.toISOString().split('T')[0];
    const dayLabel = formatDayLabel(day);

    let section = acc.find(s => s.dayKey === dayKey);
    if (!section) {
      section = { dayKey, dayLabel, data: [] };
      acc.push(section);
    }
    section.data.push(expense);
    return acc;
  }, []);

  // Sort sections by date (newest first)
  groupedData.sort((a, b) => new Date(b.dayKey) - new Date(a.dayKey));

  // Calculate totals for each day
  groupedData.forEach(section => {
    section.total = section.data.reduce((sum, exp) => {
      // For group expenses, add only the user's share
      const amountToAdd = exp.type === 'group' ? calculateGroupShare(exp) : (exp.amount || 0);
      return sum + amountToAdd;
    }, 0);
  });

  if (expenses.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{emptyMessage || 'No expenses'}</Text>
      </View>
    );
  }

  return (
    <SectionList
      sections={groupedData}
      keyExtractor={(item, index) => item.id?.toString() || index.toString()}
      renderItem={({ item }) => (
        <View style={styles.expenseRow}>
          <View style={styles.expenseItemWrapper}>
            <ExpenseListItem expense={item} />
          </View>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => onEditExpense(item)}
            >
              <Text style={styles.editBtnText}>✎</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => onDeleteExpense(item)}
            >
              <Text style={styles.deleteBtnText}>🗑</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      renderSectionHeader={({ section: { dayLabel, total } }) => (
        <View style={styles.sectionHeader}>
          <Text style={styles.dayLabel}>{dayLabel}</Text>
          <Text style={styles.dayTotal}>₹{total.toFixed(2)}</Text>
        </View>
      )}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 8
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f3f4f6',
    marginBottom: 8,
    marginTop: 8
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937'
  },
  dayTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3b82f6'
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom: 8,
    gap: 8
  },
  expenseItemWrapper: {
    flex: 1
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 6
  },
  editBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#dbeafe',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  editBtnText: {
    fontSize: 16,
    color: '#1e40af'
  },
  deleteBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  deleteBtnText: {
    fontSize: 14
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af'
  }
});

export default DayGroupedExpenseList;
