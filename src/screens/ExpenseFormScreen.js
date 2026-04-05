import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import AIExpenseModal from '../components/AIExpenseModal';
import Button from '../components/Button';
import CategoryPicker from '../components/CategoryPicker';
import DatePicker from '../components/DatePicker';
import DayGroupedExpenseList from '../components/DayGroupedExpenseList';
import ExpenseTypeSelector from '../components/ExpenseTypeSelector';
import { addCategory, createExpense, deleteExpense, getCategories, getExpenses, updateExpense } from '../database/db';
import { setExpenses } from '../store/slices/expensesSlice';

const ExpenseFormScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { expenses } = useSelector(state => state.expenses);
  const insets = useSafeAreaInsets();

  // Extract SMS data from route params if coming from SMS screen
  const smsData = route?.params?.smsData;

  const [showForm, setShowForm] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);

  // Expense list filters
  const [expFilter, setExpFilter] = useState({ type: 'all', category: 'all' });
  const [showFilterBar, setShowFilterBar] = useState(false);

  // Date range filter — default: today to 30 days in future
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 30); return d; });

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
    if (smsData) {
      setFormData(prev => ({
        ...prev,
        amount: smsData.parsedAmount ? smsData.parsedAmount.toString() : '',
        description: smsData.parsedMerchant || smsData.messageText || ''
      }));
      setShowForm(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smsData]);

  const loadData = async () => {
    try {
      const cats = await getCategories();
      setCategoriesList(cats || []);

      const queryFilters = {
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString()
      };
      if (expFilter.category !== 'all') queryFilters.category = expFilter.category;
      if (expFilter.type !== 'all') queryFilters.type = expFilter.type;

      const exps = await getExpenses(queryFilters);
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

      const totalAmount = parseFloat(formData.amount);
      const rawShare = formData.myShare ? parseFloat(formData.myShare) : null;
      const myShareAmount = formData.type === 'group' && rawShare
        ? (formData.shareType === 'percentage' ? (totalAmount * rawShare) / 100 : rawShare)
        : null;
      // Amount paid for others = total - my share
      const othersShare = formData.type === 'group' && myShareAmount != null
        ? Math.max(0, totalAmount - myShareAmount)
        : null;

      const expenseData = {
        ...formData,
        amount: totalAmount,
        expenseDate: formData.expenseDate.toISOString(),
        myShare: myShareAmount,
        othersShare,
        shareType: 'amount' // Always save as absolute amount after conversion — prevents double-applying percentage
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
        { text: 'Cancel', onPress: () => { }, style: 'cancel' },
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
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button
            label="✨ AI"
            onPress={() => setShowAI(true)}
            variant="secondary"
            style={[styles.addButton, { borderColor: '#6366f1' }]}
          />
          <Button
            label="⚙ Filter"
            onPress={() => setShowFilterBar(v => !v)}
            variant="secondary"
            style={styles.addButton}
          />
          <Button
            label="+ Add"
            onPress={() => setShowForm(true)}
            style={styles.addButton}
          />
        </View>
      </View>

      {/* Date Range + Expense Filters */}
      {showFilterBar && (
        <View style={styles.filterBar}>
          {/* Date Range Row */}
          <View style={styles.dateRangeRow}>
            <View style={styles.dateRangeItem}>
              <Text style={styles.dateRangeLabel}>From</Text>
              <DatePicker selectedDate={fromDate} onSelect={setFromDate} />
            </View>
            <View style={styles.dateRangeItem}>
              <Text style={styles.dateRangeLabel}>To</Text>
              <DatePicker selectedDate={toDate} onSelect={setToDate} />
            </View>
          </View>
          {/* Type + Category + Apply sub-row */}
          <View style={styles.filterSubRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBarScroll}>
              {['all', 'personal', 'group'].map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.filterChip, expFilter.type === t && styles.filterChipActive]}
                  onPress={() => { setExpFilter(f => ({ ...f, type: t })); }}
                >
                  <Text style={[styles.filterChipText, expFilter.type === t && styles.filterChipTextActive]}>
                    {t === 'all' ? '🌐 All' : t === 'personal' ? '👤 Personal' : '👥 Group'}
                  </Text>
                </TouchableOpacity>
              ))}
              {['all', ...categoriesList.map(c => c.name)].map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.filterChip, expFilter.category === cat && styles.filterChipActive]}
                  onPress={() => { setExpFilter(f => ({ ...f, category: cat })); }}
                >
                  <Text style={[styles.filterChipText, expFilter.category === cat && styles.filterChipTextActive]}>
                    {cat === 'all' ? '📋 All Cats' : cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.filterApplyBtn} onPress={loadData}>
              <Text style={styles.filterApplyText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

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
        <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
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
            <View style={{ width: 60 }} />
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
                {/* Live preview of computed share */}
                {formData.amount && formData.myShare && formData.shareType === 'percentage' && (
                  <View style={styles.sharePreview}>
                    <Text style={styles.sharePreviewText}>
                      💡 Your share = ₹{((parseFloat(formData.amount) || 0) * (parseFloat(formData.myShare) || 0) / 100).toFixed(2)}
                      {'   '}Paid for others = ₹{Math.max(0, (parseFloat(formData.amount) || 0) - ((parseFloat(formData.amount) || 0) * (parseFloat(formData.myShare) || 0) / 100)).toFixed(2)}
                    </Text>
                  </View>
                )}
                {formData.amount && formData.myShare && formData.shareType === 'amount' && (
                  <View style={styles.sharePreview}>
                    <Text style={styles.sharePreviewText}>
                      💡 Paid for others = ₹{Math.max(0, (parseFloat(formData.amount) || 0) - (parseFloat(formData.myShare) || 0)).toFixed(2)}
                    </Text>
                  </View>
                )}
              </>
            )}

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
        </View>
      </Modal>

      {/* AI Smart Entry Modal */}
      <AIExpenseModal
        visible={showAI}
        onClose={() => setShowAI(false)}
        categories={categoriesList}
        onFill={(parsed) => {
          setFormData(prev => ({ ...prev, ...parsed }));
          setShowAI(false);
        }}
      />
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
  aiButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#eef2ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6366f1'
  },
  aiButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4338ca'
  },
  filterBar: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'column'
  },
  filterSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 4
  },
  filterBarScroll: {
    paddingHorizontal: 8,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb'
  },
  filterChipActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6'
  },
  filterChipText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500'
  },
  filterChipTextActive: {
    color: '#fff'
  },
  filterApplyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    marginRight: 8
  },
  filterApplyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700'
  },
  dateRangeRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 8,
    paddingTop: 8
  },
  dateRangeItem: {
    flex: 1
  },
  dateRangeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
    paddingHorizontal: 4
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
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 10,
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: '#dbeafe'
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
    marginTop: 8
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  sharePreview: {
    backgroundColor: '#fef9c3',
    borderRadius: 6,
    padding: 10,
    marginTop: 6
  },
  sharePreviewText: {
    fontSize: 12,
    color: '#78350f',
    fontWeight: '500'
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
    marginBottom: 16
  },
  formButton: {
    flex: 1
  }
});

export default ExpenseFormScreen;
