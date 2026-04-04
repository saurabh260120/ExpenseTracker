import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Modal,
  SafeAreaView,
  ScrollView
} from 'react-native';
import Card from './Card';

const SMSActionModal = ({ visible, sms, onClose, onMarkExpense, onMarkIgnore, onCreateExpense }) => {
  if (!sms) return null;

  const isExpense = sms.isExpense === 1 || sms.isExpense === true;
  const isIgnored = sms.isIgnored === 1 || sms.isIgnored === true;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalContainer}>
        <ScrollView style={styles.content}>
          {/* SMS Preview */}
          <Card style={styles.previewCard}>
            <Text style={styles.previewLabel}>SMS Details</Text>
            <Text style={styles.smsFrom}>From: {sms.phoneNumber}</Text>
            <Text style={styles.smsDate}>
              {new Date(sms.receivedDate).toLocaleString()}
            </Text>
            <Text style={styles.smsMessage}>{sms.messageText}</Text>
          </Card>

          {/* Parsed Data */}
          {sms.parsedAmount && (
            <Card>
              <Text style={styles.label}>Parsed Transaction Details</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount:</Text>
                <Text style={styles.detailValue}>₹{sms.parsedAmount.toFixed(2)}</Text>
              </View>
              {sms.parsedBank && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Bank:</Text>
                  <Text style={styles.detailValue}>{sms.parsedBank}</Text>
                </View>
              )}
              {sms.parsedMerchant && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Merchant:</Text>
                  <Text style={styles.detailValue}>{sms.parsedMerchant}</Text>
                </View>
              )}
            </Card>
          )}

          {/* Action Buttons */}
          <Card>
            <View style={styles.actionGroup}>
              <TouchableOpacity
                style={[styles.actionButton, styles.markExpenseBtn]}
                onPress={() => {
                  onMarkExpense();
                  onClose();
                }}
              >
                <Text style={styles.actionButtonText}>
                  {isExpense ? '✓ Marked as Expense' : 'Mark as Expense'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.ignoreBtn]}
                onPress={() => {
                  onMarkIgnore();
                  onClose();
                }}
              >
                <Text style={styles.actionButtonText}>
                  {isIgnored ? '✓ Ignored' : 'Ignore'}
                </Text>
              </TouchableOpacity>

              {isExpense && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.createBtn]}
                  onPress={() => {
                    onCreateExpense();
                    onClose();
                  }}
                >
                  <Text style={styles.actionButtonText}>Create Expense</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={[styles.actionButton, styles.closeBtn]} onPress={onClose}>
                <Text style={styles.actionButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#f3f4f6'
  },
  content: {
    padding: 12
  },
  previewCard: {
    marginBottom: 12
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8
  },
  smsFrom: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
    marginBottom: 4
  },
  smsDate: {
    fontSize: 11,
    color: '#9ca3af',
    marginBottom: 12
  },
  smsMessage: {
    fontSize: 13,
    color: '#1f2937',
    lineHeight: 20
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomColor: '#e5e7eb',
    borderBottomWidth: 1
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600'
  },
  detailValue: {
    fontSize: 12,
    color: '#1f2937',
    fontWeight: '600'
  },
  actionGroup: {
    gap: 12
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  markExpenseBtn: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6',
    borderWidth: 1
  },
  ignoreBtn: {
    backgroundColor: '#fee2e2',
    borderColor: '#ef4444',
    borderWidth: 1
  },
  createBtn: {
    backgroundColor: '#dcfce7',
    borderColor: '#22c55e',
    borderWidth: 1
  },
  closeBtn: {
    backgroundColor: '#f3f4f6',
    borderColor: '#d1d5db',
    borderWidth: 1
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937'
  }
});

export default SMSActionModal;
