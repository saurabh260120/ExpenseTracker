import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../components/Button';
import FilterModal from '../components/FilterModal';
import SMSActionModal from '../components/SMSActionModal';
import SMSListItem from '../components/SMSListItem';
import { getSMSMessages, saveSMSMessage, updateSMSMessage } from '../database/db';
import { parseBankSMS, shouldIgnoreSMS } from '../parsers/bankSmsParser';
import { fetchSMSFromDevice } from '../services/smsReader';
import { setLoading, setSMSMessages } from '../store/slices/smsSlice';

const SMS_PAGE_SIZE = 20;

const SMSListScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { messages, loading } = useSelector(state => state.sms);
  const [days, setDays] = useState(7);

  // Pagination & Display
  const [displayedMessages, setDisplayedMessages] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [filteredMessages, setFilteredMessages] = useState([]);

  // Filters & Search
  const [searchText, setSearchText] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    bank: 'all',
    minAmount: 0,
    date: null,
    txnType: 'all'
  });

  // Action Modal
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedSMS, setSelectedSMS] = useState(null);

  useEffect(() => {
    loadSMSMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    applyFiltersAndSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, filters, searchText]);

  const loadSMSMessages = async () => {
    try {
      dispatch(setLoading(true));
      const dbMessages = await getSMSMessages();
      dispatch(setSMSMessages(dbMessages || []));
      setCurrentPage(0);
    } catch (error) {
      console.error('Error loading SMS:', error);
      Alert.alert('Error', 'Failed to load SMS messages');
    } finally {
      dispatch(setLoading(false));
    }
  };

  const applyFiltersAndSearch = () => {
    let filtered = [...messages];

    // Status filter
    if (filters.status === 'expense') {
      filtered = filtered.filter(m => m.isExpense === 1 || m.isExpense === true);
    } else if (filters.status === 'ignored') {
      filtered = filtered.filter(m => m.isIgnored === 1 || m.isIgnored === true);
    } else if (filters.status === 'pending') {
      filtered = filtered.filter(
        m => (m.isExpense === 0 || !m.isExpense) && (m.isIgnored === 0 || !m.isIgnored)
      );
    }

    // Bank filter
    if (filters.bank !== 'all') {
      filtered = filtered.filter(m => m.parsedBank?.includes(filters.bank));
    }

    // Min Amount filter
    if (filters.minAmount > 0) {
      filtered = filtered.filter(m => (m.parsedAmount || 0) >= parseFloat(filters.minAmount));
    }

    // Date filter
    if (filters.date) {
      const filterDateStr = new Date(filters.date).toISOString().split('T')[0];
      filtered = filtered.filter(m => {
        if (!m.receivedDate) return false;
        return m.receivedDate.startsWith(filterDateStr);
      });
    }

    // Transaction Type filter (debit/credit)
    if (filters.txnType === 'debit') {
      filtered = filtered.filter(m => {
        const upper = m.messageText?.toUpperCase() || '';
        return upper.includes('DEBIT') || upper.includes('WITHDRAWN') || upper.includes('WITHDRAWAL') || upper.includes('SPENT') || upper.includes('DEDUCTED');
      });
    } else if (filters.txnType === 'credit') {
      filtered = filtered.filter(m => {
        const upper = m.messageText?.toUpperCase() || '';
        return upper.includes('CREDITED') || upper.includes('DEPOSIT') || upper.includes('RECEIVED');
      });
    }

    // Search filter
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(
        m =>
          m.messageText.toLowerCase().includes(searchLower) ||
          m.parsedMerchant?.toLowerCase().includes(searchLower) ||
          m.phoneNumber.toLowerCase().includes(searchLower)
      );
    }

    setFilteredMessages(filtered);
    setCurrentPage(0);
    loadPageData(0, filtered);
  };

  const loadPageData = (pageNum, data) => {
    const start = pageNum * SMS_PAGE_SIZE;
    const end = start + SMS_PAGE_SIZE;
    const pageData = data.slice(0, end);

    setDisplayedMessages(pageData);
    setHasMore(end < data.length);
    setCurrentPage(pageNum);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      const nextPage = currentPage + 1;
      loadPageData(nextPage, filteredMessages);
    }
  };

  const handleFetchSMS = async () => {
    try {
      dispatch(setLoading(true));

      const deviceSMS = await fetchSMSFromDevice(days);
      // Fetch existing DB messages to filter out duplicates BEFORE heavy parsing
      const existingDBMessages = await getSMSMessages();
      const existingSet = new Set(existingDBMessages.map(m => m.messageText + m.receivedDate));

      let savedCount = 0;
      let ignoreCount = 0;

      // Process SMS messages
      for (const sms of deviceSMS) {
        const isoDate = new Date(sms.date).toISOString();

        // 1. FAST CHECK: If it's already in the DB, skip it entirely!
        if (existingSet.has(sms.body + isoDate)) {
          continue;
        }

        // 2. SPAM CHECK: Avoid parsing useless/OTP messages
        if (shouldIgnoreSMS(sms.address, sms.body)) {
          ignoreCount++;
          continue;
        }

        // 3. HEAVY PARSING: Only run parsing on brand new, non-spam messages
        const parsedData = parseBankSMS(sms.address, sms.body);

        // Skip saving if it's not a valid transaction (missing amount)
        if (!parsedData?.amount) {
          continue;
        }

        const smsData = {
          phoneNumber: sms.address,
          messageText: sms.body,
          parsedAmount: parsedData?.amount || null,
          parsedMerchant: parsedData?.merchant || null,
          parsedBank: parsedData?.bankName || null,
          receivedDate: isoDate
        };

        try {
          await saveSMSMessage(smsData);
          savedCount++;
          existingSet.add(sms.body + isoDate); // prevent duplicates in current batch
        } catch (_err) {
          // SMS might already exist, skip
        }
      }

      await loadSMSMessages();
      Alert.alert('Success', `Loaded (${savedCount} new SMS)`);
    } catch (_error) {
      console.error('Error fetching SMS:', _error);
      Alert.alert('Error', 'Failed to fetch SMS messages. Using cached data.');
      await loadSMSMessages(); // Load whatever is in database
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleToggleSMS = async (sms, field) => {
    try {
      const newValue = field === 'isExpense' ? (sms.isExpense ? 0 : 1) : (sms.isIgnored ? 0 : 1);
      await updateSMSMessage(sms.id, { [field]: newValue });
      await loadSMSMessages();

      if (field === 'isExpense' && newValue === 1) {
        // Automatically navigate to expense form with SMS data
        navigation.navigate('Expenses', {
          screen: 'ExpenseListMain',
          params: { smsData: sms }
        });
      }
    } catch (error) {
      console.error('Error updating SMS:', error);
      Alert.alert('Error', 'Failed to update SMS');
    }
  };

  const stats = {
    total: messages.length,
    pending: messages.filter(m => !m.isExpense && !m.isIgnored).length,
    expenses: messages.filter(m => m.isExpense).length,
    ignored: messages.filter(m => m.isIgnored).length
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        data={displayedMessages}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              setSelectedSMS(item);
              setShowActionModal(true);
            }}
          >
            <SMSListItem
              sms={item}
              onMarkExpense={() => handleToggleSMS(item, 'isExpense')}
              onMarkIgnore={() => handleToggleSMS(item, 'isIgnored')}
            />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchText || Object.values(filters).some(f => f !== 'all' && f !== 0)
                  ? 'No SMS found with current filters'
                  : 'No SMS messages found'}
              </Text>
              <Text style={styles.emptySubtext}>
                {messages.length === 0
                  ? 'Fetch SMS to see bank transactions'
                  : 'Try adjusting your search or filters'}
              </Text>
            </View>
          )
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          (loading || hasMore) && (
            <View style={styles.footer}>
              {hasMore && !loading && (
                <Text style={styles.loadMoreHint}>Scroll to load more</Text>
              )}
              {loading && <ActivityIndicator size="small" color="#3b82f6" />}
            </View>
          )
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Bank SMS Messages</Text>

            {/* Statistics */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.expenses}</Text>
                <Text style={styles.statLabel}>Expenses</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.ignored}</Text>
                <Text style={styles.statLabel}>Ignored</Text>
              </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search SMS..."
                value={searchText}
                onChangeText={setSearchText}
                placeholderTextColor="#9ca3af"
              />
              {searchText.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchText('')}
                  style={styles.searchClear}
                >
                  <Text style={styles.clearText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Days Selection */}
            <View style={styles.daysContainer}>
              <Button
                label="1wk"
                onPress={() => setDays(7)}
                variant={days === 7 ? 'primary' : 'secondary'}
                size="small"
                style={styles.daysButton}
              />
              <Button
                label="1mo"
                onPress={() => setDays(30)}
                variant={days === 30 ? 'primary' : 'secondary'}
                size="small"
                style={styles.daysButton}
              />
              <Button
                label="3mo"
                onPress={() => setDays(90)}
                variant={days === 90 ? 'primary' : 'secondary'}
                size="small"
                style={styles.daysButton}
              />
              <Button
                label="1yr"
                onPress={() => setDays(365)}
                variant={days === 365 ? 'primary' : 'secondary'}
                size="small"
                style={styles.daysButton}
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.actionContainer}>
              <Button
                label="🔍 Filter"
                onPress={() => setShowFilterModal(true)}
                variant="secondary"
                style={styles.actionButton}
              />
              <Button
                label={loading ? 'Fetching...' : '⬇ Fetch SMS'}
                onPress={handleFetchSMS}
                disabled={loading}
                style={styles.actionButton}
              />
            </View>
          </View>
        }
      />

      {/* Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={newFilters => setFilters(newFilters)}
        filterState={filters}
        setFilterState={setFilters}
      />

      {/* SMS Action Modal */}
      <SMSActionModal
        visible={showActionModal}
        sms={selectedSMS}
        onClose={() => {
          setShowActionModal(false);
          setSelectedSMS(null);
        }}
        onMarkExpense={() => {
          if (selectedSMS) {
            handleToggleSMS(selectedSMS, 'isExpense');
          }
        }}
        onMarkIgnore={() => {
          if (selectedSMS) {
            handleToggleSMS(selectedSMS, 'isIgnored');
          }
        }}
        onCreateExpense={() => {
          if (selectedSMS) {
            navigation.navigate('Expenses', {
              screen: 'ExpenseListMain',
              params: { smsData: selectedSMS }
            });
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6'
  },
  header: {
    padding: 12,
    backgroundColor: '#fff',
    marginBottom: 8
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8
  },
  statBox: {
    flex: 1,
    backgroundColor: '#f0f9ff',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3b82f6'
  },
  statLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    position: 'relative'
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1f2937'
  },
  searchClear: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center'
  },
  clearText: {
    fontSize: 16,
    color: '#9ca3af'
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 6
  },
  daysButton: {
    flex: 1,
    minWidth: '22%'
  },
  actionContainer: {
    flexDirection: 'row',
    gap: 8
  },
  actionButton: {
    flex: 1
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
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24
  },
  loadMoreHint: {
    fontSize: 12,
    color: '#9ca3af'
  }
});

export default SMSListScreen;
