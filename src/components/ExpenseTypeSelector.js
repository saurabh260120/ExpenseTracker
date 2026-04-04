import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from 'react-native';

const EXPENSE_TYPES = [
  {
    value: 'personal',
    label: 'Personal',
    icon: '👤',
    description: 'I paid for myself'
  },
  {
    value: 'group',
    label: 'Group',
    icon: '👥',
    description: 'Shared with others'
  },
  {
    value: 'cc_transfer',
    label: 'CC Transfer',
    icon: '💳',
    description: 'Paid via credit card'
  }
];

const ExpenseTypeSelector = ({ selectedType, onSelect }) => {
  return (
    <View style={styles.container}>
      {EXPENSE_TYPES.map(type => (
        <TouchableOpacity
          key={type.value}
          style={[
            styles.typeButton,
            selectedType === type.value && styles.typeButtonSelected
          ]}
          onPress={() => onSelect(type.value)}
        >
          <Text style={styles.icon}>{type.icon}</Text>
          <View style={styles.content}>
            <Text style={styles.label}>{type.label}</Text>
            <Text style={styles.description}>{type.description}</Text>
          </View>
          {selectedType === type.value && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12
  },
  typeButtonSelected: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6',
    borderWidth: 2
  },
  icon: {
    fontSize: 24
  },
  content: {
    flex: 1
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2
  },
  description: {
    fontSize: 12,
    color: '#6b7280'
  },
  checkmark: {
    fontSize: 18,
    color: '#3b82f6',
    fontWeight: '700'
  }
});

export default ExpenseTypeSelector;
