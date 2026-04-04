import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Card from './Card';

const SMSListItem = ({ sms, onMarkExpense, onMarkIgnore }) => {
  const isExpense = sms.isExpense === 1 || sms.isExpense === true;
  const isIgnored = sms.isIgnored === 1 || sms.isIgnored === true;
  const isPending = !isExpense && !isIgnored;

  return (
    <Card style={styles.card}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.bank}>{sms.parsedBank || sms.phoneNumber}</Text>
          <Text numberOfLines={2} style={styles.merchant}>
            {sms.parsedMerchant || sms.messageText.substring(0, 50)}
          </Text>
          <Text style={styles.date}>
            {new Date(sms.receivedDate).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.rightContent}>
          {sms.parsedAmount && (
            <Text style={styles.amount}>₹{sms.parsedAmount.toFixed(2)}</Text>
          )}

          <View style={styles.statusContainer}>
            {isExpense && (
              <View style={[styles.badge, styles.expenseBadge]}>
                <Text style={styles.badgeText}>Expense</Text>
              </View>
            )}
            {isIgnored && (
              <View style={[styles.badge, styles.ignoredBadge]}>
                <Text style={styles.badgeText}>Ignored</Text>
              </View>
            )}
            {isPending && (
              <Text style={styles.pendingText}>Pending</Text>
            )}
          </View>
        </View>
      </View>

      {isPending && (
        <View style={styles.actionsBox}>
          <TouchableOpacity style={[styles.actionBtn, styles.expenseActionBtn]} onPress={onMarkExpense}>
            <Text style={styles.expenseActionBtnText}>Mark Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.ignoreActionBtn]} onPress={onMarkIgnore}>
            <Text style={styles.ignoreActionBtnText}>Ignore</Text>
          </TouchableOpacity>
        </View>
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  content: {
    flex: 1
  },
  bank: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4
  },
  merchant: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4
  },
  date: {
    fontSize: 12,
    color: '#9ca3af'
  },
  rightContent: {
    alignItems: 'flex-end',
    marginLeft: 12
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#059669',
    marginBottom: 8
  },
  statusContainer: {
    alignItems: 'flex-end'
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginVertical: 2
  },
  expenseBadge: {
    backgroundColor: '#dbeafe'
  },
  ignoredBadge: {
    backgroundColor: '#fee2e2'
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1f2937'
  },
  pendingText: {
    fontSize: 11,
    color: '#f59e0b',
    fontWeight: '600'
  },
  actionsBox: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    justifyContent: 'space-between',
    gap: 8
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1
  },
  expenseActionBtn: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6'
  },
  ignoreActionBtn: {
    backgroundColor: '#fef2f2',
    borderColor: '#ef4444'
  },
  expenseActionBtnText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '600'
  },
  ignoreActionBtnText: {
    color: '#b91c1c',
    fontSize: 12,
    fontWeight: '600'
  }
});

export default SMSListItem;
