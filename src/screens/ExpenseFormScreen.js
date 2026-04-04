import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  ScrollView,
  Text,
  SafeAreaView,
  Alert,
  Modal,
  TouchableOpacity
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../components/Button';
import DayGroupedExpenseList from '../components/DayGroupedExpenseList';
import CategoryPicker from '../components/CategoryPicker';
import DatePicker from '../components/DatePicker';
import ExpenseTypeSelector from '../components/ExpenseTypeSelector';
import { setExpenses } from '../store/slices/expensesSlice';
import { createExpense, getExpenses, getCategories, updateExpense, deleteExpense, addCategory } from '../database/db';
import { getCurrentMonthDateRange } from '../utils/calculations';

const ExpenseFormScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { expenses } = useSelector(state => state.expenses);
  
  // Extract SMS data from route params if coming from SMS screen
  const smsData = route?.params?.smsData;

  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    description: '',
    expenseDate: new Date(),
    type: 'personal',
    groupName: '',
    myShare: '',
    shareType: 'amount',
    isCCTransfer: false
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle SMS data and open modal
  useEffect(() => {
    if (smsData?.amount) {
      setFormData(prev => ({
        ...prev,
        amount: smsData.amount.toString(),
        description: smsData.merchant || ''
      }));
      setShowForm(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smsData]);

  const loadData = async () => {
    try {
      const cats = await getCategories();
      setCategoriesList(cats || []);

      const { fromDate, toDate } = getCurrentMonthDateRange();
      const exps = await getExpenses({
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString()
      });
      dispatch(setExpenses(exps || []));
    } catch (_error) {
      console.error('Error loading data:', _error);
    }
  };

  const handleCreateExpense = async () => {
    try {
      if (!formData.amount || !formData.category) {
        Alert.alert('Validation Error', 'Please fill in amount and category');
        return;
      }

      if (formData.type === 'group' && !formData.myShare) {
        Alert.alert('Validation Error', 'Please enter your share for group expenses');
        return;
      }

      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount),
        expenseDate: formData.expenseDate.toISOString(),
        myShare: formData.myShare ? parseFloat(formData.myShare) : null
      };

      if (isEditing) {
        await updateExpense(editingId, expenseData);
        Alert.alert('Success', 'Expense updated successfully');
        setIsEditing(false);
        setEditingId(null);
      } else {
        await createExpense(expenseData);
        Alert.alert('Success', 'Expense created successfully');
      }

      setFormData({
        amount: '',
        category: '',
        description: '',
        expenseDate: new Date(),
        type: 'personal',
        groupName: '',
        myShare: '',
        shareType: 'amount',
        isCCTransfer: false
      });
      setShowForm(false);
      await loadData();
    } catch (_error) {
      console.error('Error:', _error);
      Alert.alert('Error', 'Failed to save expense');
    }
  };

  const handleEditExpense = (expense) => {
    setFormData({
      amount: expense.amount.toString(),
      category: expense.category,
      description: expense.description || '',
      expenseDate: new Date(expense.expenseDate),
      type: expense.type,
      groupName: expense.groupName || '',
      myShare: expense.myShare ? expense.myShare.toString() : '',
      shareType: expense.shareType || 'amount',
      isCCTransfer: expense.isCCTransfer || false
    });
    setEditingId(expense.id);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDeleteExpense = (expense) => {
    Alert.alert(
      'Delete Expense?',
      `Are you sure you want to delete ₹${expense.amount.toFixed(2)} from ${new Date(expense.expenseDate).toLocaleDateString()}?`,
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await deleteExpense(expense.id);
              Alert.alert('Success', 'Expense deleted');
              await loadData();
            } catch (_error) {
              Alert.alert('Error', 'Failed to delete expense');
            }
          },
          style: 'destructive'
        }
      ]
    );
  };

  const handleAddCustomCategory = async (categoryName) => {
    try {
      await addCategory({ name: categoryName, isCustom: true });
      await loadData();
      setFormData(prev => ({ ...prev, category: categoryName }));
    } catch (_error) {
      Alert.alert('Error', 'Failed to add category');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>💰 My Expenses</Text>
        <Button
          label="+ Add Expense"
          onPress={() => setShowForm(true)}
          style={styles.addButton}
        />
      </View>

      <DayGroupedExpenseList
        expenses={expenses}
        onEditExpense={handleEditExpense}
        onDeleteExpense={handleDeleteExpense}
        emptyMessage="No expenses yet. Create your first expense!"
      />

      <Modal
        visible={showForm}
        animationType="slide"
        transparent={false}
        onRequestClose={() => {
          setShowForm(false);
          setIsEditing(false);
          setEditingId(null);
          // Reset form
          setFormData({
            amount: '',
            category: '',
            description: '',
            expenseDate: new Date(),
            type: 'personal',
            groupName: '',
            myShare: '',
            shareType: 'amount',
            isCCTransfer: false
          });
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                setShowForm(false);
                setIsEditing(false);
                setEditingId(null);
              }}
              style={styles.backButton}
            >
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {isEditing ? 'Edit Expense' : 'Create Expense'}
            </Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.formContainer}>
            <Text style={styles.sectionTitle}>📊 Amount & Category</Text>

            <Text style={styles.label}>Amount (₹) *</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="decimal-pad"
              placeholderTextColor="#9ca3af"
              value={formData.amount}
              onChangeText={text => setFormData({ ...formData, amount: text })}
            />

            <Text style={styles.label}>Category *</Text>
            <CategoryPicker
              categories={categoriesList}
              selectedCategory={formData.category}
              onSelect={cat => setFormData({ ...formData, category: cat })}
              onAddCustom={handleAddCustomCategory}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="What did you spend on?"
              placeholderTextColor="#9ca3af"
              value={formData.description}
              onChangeText={text => setFormData({ ...formData, description: text })}
            />

            <Text style={styles.label}>Date *</Text>
            <DatePicker
              selectedDate={formData.expenseDate}
              onSelect={date => setFormData({ ...formData, expenseDate: date })}
            />

            <Text style={styles.sectionTitle}>🏷️ Expense Type</Text>
            <ExpenseTypeSelector
              selectedType={formData.type}
              onSelect={type => setFormData({ ...formData, type })}
            />

            {formData.type === 'group' && (
              <>
                <Text style={styles.sectionTitle}>👥 Group Details</Text>

                <Text style={styles.label}>Group Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Lunch with friends"
                  placeholderTextColor="#9ca3af"
                  value={formData.groupName}
                  onChangeText={text => setFormData({ ...formData, groupName: text })}
                />

                <Text style={styles.label}>Your Share Type</Text>
                <View style={styles.shareTypeGroup}>
                  <TouchableOpacity
                    style={[
                      styles.shareTypeBtn,
                      formData.shareType === 'amount' && styles.shareTypeBtnSelected
                    ]}
                    onPress={() => setFormData({ ...formData, shareType: 'amount' })}
                  >
                    <Text
                      style={[
                        styles.shareTypeText,
                        formData.shareType === 'amount' && styles.shareTypeTextSelected
                      ]}
                    >
                      Amount (₹)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.shareTypeBtn,
                      formData.shareType === 'percentage' && styles.shareTypeBtnSelected
                    ]}
                    onPress={() => setFormData({ ...formData, shareType: 'percentage' })}
                  >
                    <Text
                      style={[
                        styles.shareTypeText,
                        formData.shareType === 'percentage' && styles.shareTypeTextSelected
                      ]}
                    >
                      Percentage (%)
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.label}>
                  {formData.shareType === 'percentage' ? 'Your % Share' : 'Your Amount (₹)'}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder={formData.shareType === 'percentage' ? '50' : '500'}
                  keyboardType="decimal-pad"
                  placeholderTextColor="#9ca3af"
                  value={formData.myShare}
                  onChangeText={text => setFormData({ ...formData, myShare: text })}
                />
              </>
            )}

            <Text style={styles.sectionTitle}>✅ Save</Text>
            <View style={styles.buttonGroup}>
              <Button
                label="Cancel"
                onPress={() => {
                  setShowForm(false);
                  setIsEditing(false);
                  setEditingId(null);
                  setFormData({
                    amount: '',
                    category: '',
                    description: '',
                    expenseDate: new Date(),
                    type: 'personal',
                    groupName: '',
                    myShare: '',
                    shareType: 'amount',
                    isCCTransfer: false
                  });
                }}
                variant="secondary"
                style={styles.formButton}
              />
              <Button
                label={isEditing ? 'Update' : 'Save'}
                onPress={handleCreateExpense}
                style={styles.formButton}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6'
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12
  },
  addButton: {
    marginBottom: 0
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af'
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f3f4f6'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  backButton: {
    paddingHorizontal: 8,
    paddingVertical: 6
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  formContainer: {
    padding: 16,
    backgroundColor: '#f3f4f6'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 20,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#dbeafe'
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1f2937'
  },
  shareTypeGroup: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8
  },
  shareTypeBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center'
  },
  shareTypeBtnSelected: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6'
  },
  shareTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280'
  },
  shareTypeTextSelected: {
    color: '#1e40af'
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 24
  },
  formButton: {
    flex: 1
  }
});

export default ExpenseFormScreen;
