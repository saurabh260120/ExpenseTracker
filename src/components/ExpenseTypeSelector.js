import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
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
          <Text style={styles.label}>{type.label}</Text>
          <Text style={styles.description}>{type.description}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8
  },
  typeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#f9fafb',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 10,
    gap: 2
  },
  typeButtonSelected: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6',
    borderWidth: 2
  },
  icon: {
    fontSize: 18
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f2937'
  },
  description: {
    fontSize: 10,
    color: '#6b7280',
    textAlign: 'center'
  },
  checkmark: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '700',
    marginTop: 2
  }
});

export default ExpenseTypeSelector;
