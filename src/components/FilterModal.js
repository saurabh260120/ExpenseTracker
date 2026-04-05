import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  TextInput
} from 'react-native';
import DatePicker from './DatePicker';

const FilterModal = ({ visible, onClose, onApply, filterState, setFilterState }) => {
  const statusOptions = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Marked as Expense', value: 'expense' },
    { label: 'Ignored', value: 'ignored' }
  ];

  const txnTypeOptions = [
    { label: 'All', value: 'all' },
    { label: 'Debit Only', value: 'debit' },
    { label: 'Credit Only', value: 'credit' }
  ];

  const bankOptions = [
    { label: 'All Banks', value: 'all' },
    { label: 'ICICI', value: 'ICICI' },
    { label: 'SBI', value: 'SBI' },
    { label: 'Bank of Baroda', value: 'BOB' },
    { label: 'Baroda UP Gramin', value: 'GRAMIN' }
  ];

  const handleApply = () => {
    onApply(filterState);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <SafeAreaView style={styles.modalContainer}>
        <ScrollView style={styles.filterContent}>
          <View style={styles.filterHeader}>
            <Text style={styles.filterTitle}>Filter SMS</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Status Filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Status</Text>
            <View style={styles.optionsContainer}>
              {statusOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    filterState.status === option.value && styles.optionButtonActive
                  ]}
                  onPress={() => setFilterState({ ...filterState, status: option.value })}
                >
                  <Text
                    style={[
                      styles.optionText,
                      filterState.status === option.value && styles.optionTextActive
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Transaction Type Filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Transaction Type</Text>
            <View style={styles.optionsContainer}>
              {txnTypeOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    (filterState.txnType || 'all') === option.value && styles.optionButtonActive
                  ]}
                  onPress={() => setFilterState({ ...filterState, txnType: option.value })}
                >
                  <Text
                    style={[
                      styles.optionText,
                      (filterState.txnType || 'all') === option.value && styles.optionTextActive
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bank Filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Bank</Text>
            <View style={styles.optionsContainer}>
              {bankOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    filterState.bank === option.value && styles.optionButtonActive
                  ]}
                  onPress={() => setFilterState({ ...filterState, bank: option.value })}
                >
                  <Text
                    style={[
                      styles.optionText,
                      filterState.bank === option.value && styles.optionTextActive
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Amount Range (optional) */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Min Amount</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencyPrefix}>₹</Text>
              <TextInput
                style={styles.amountInput}
                keyboardType="decimal-pad"
                placeholder="0"
                value={filterState.minAmount ? filterState.minAmount.toString() : ''}
                onChangeText={(text) => setFilterState({ ...filterState, minAmount: text })}
              />
            </View>
          </View>

          {/* Date Filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Date Filter</Text>
            {filterState.date ? (
              <View style={styles.dateRow}>
                <View style={{ flex: 1 }}>
                  <DatePicker 
                    selectedDate={filterState.date} 
                    onSelect={(date) => setFilterState({ ...filterState, date })}
                  />
                </View>
                <TouchableOpacity 
                  onPress={() => setFilterState({ ...filterState, date: null })}
                  style={styles.clearDateBtn}
                >
                  <Text style={styles.clearDateText}>Clear</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <DatePicker 
                selectedDate={new Date()} 
                onSelect={(date) => setFilterState({ ...filterState, date })}
              />
            )}
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.resetButton]}
              onPress={() => {
                setFilterState({ status: 'all', bank: 'all', minAmount: 0, date: null, txnType: 'all' });
              }}
            >
              <Text style={styles.resetButtonText}>Reset Filters</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.button, styles.applyButton]} onPress={handleApply}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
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
  filterContent: {
    flex: 1,
    padding: 16
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  closeButton: {
    fontSize: 24,
    color: '#6b7280'
  },
  filterSection: {
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12
  },
  filterHint: {
    fontSize: 12,
    color: '#9ca3af'
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb'
  },
  optionButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6'
  },
  optionText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500'
  },
  optionTextActive: {
    color: '#fff'
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 24
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  resetButton: {
    backgroundColor: '#e5e7eb'
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151'
  },
  applyButton: {
    backgroundColor: '#3b82f6'
  },
  applyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    backgroundColor: '#fff'
  },
  currencyPrefix: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8
  },
  amountInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1f2937'
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  clearDateBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    marginBottom: 8
  },
  clearDateText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600'
  }
});

export default FilterModal;
