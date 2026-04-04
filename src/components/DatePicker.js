import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';

const DatePicker = ({ selectedDate, onSelect }) => {
  const [showModal, setShowModal] = useState(false);
  const [month, setMonth] = useState(new Date(selectedDate).getMonth());
  const [year, setYear] = useState(new Date(selectedDate).getFullYear());

  const getDaysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (m, y) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(month, year);
  const firstDay = getFirstDayOfMonth(month, year);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => null);

  const handleSelectDate = (day) => {
    const selected = new Date(year, month, day);
    onSelect(selected);
    setShowModal(false);
  };

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const selected = new Date(selectedDate);
  const displayDate = `${selected.getDate()} ${monthNames[selected.getMonth()]} ${selected.getFullYear()}`;

  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.triggerText}>📅 {displayDate}</Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={styles.overlay}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Select Date</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.monthYear}>
              <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
                <Text style={styles.navText}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.monthYearText}>
                {monthNames[month]} {year}
              </Text>
              <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
                <Text style={styles.navText}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dayLabels}>
              {dayNames.map(day => (
                <Text key={day} style={styles.dayLabel}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.calendar}>
              {[...emptyDays, ...days].map((day, idx) => {
                if (day === null) {
                  return <View key={`empty-${idx}`} style={styles.emptyDay} />;
                }
                const isSelected =
                  day === selected.getDate() &&
                  month === selected.getMonth() &&
                  year === selected.getFullYear();

                return (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayButton,
                      isSelected && styles.dayButtonSelected
                    ]}
                    onPress={() => handleSelectDate(day)}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        isSelected && styles.dayTextSelected
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.todayBtn}
                onPress={() => {
                  const today = new Date();
                  setMonth(today.getMonth());
                  setYear(today.getFullYear());
                  handleSelectDate(today.getDate());
                }}
              >
                <Text style={styles.todayBtnText}>Today</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8
  },
  triggerText: {
    fontSize: 14,
    color: '#1e40af',
    fontWeight: '600'
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  closeBtn: {
    fontSize: 24,
    color: '#9ca3af'
  },
  monthYear: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8
  },
  monthYearText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937'
  },
  navBtn: {
    paddingHorizontal: 12
  },
  navText: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: '600'
  },
  dayLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8
  },
  dayLabel: {
    width: '14.2%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280'
  },
  calendar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16
  },
  emptyDay: {
    width: '14.2%',
    height: 40
  },
  dayButton: {
    width: '14.2%',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    marginBottom: 8
  },
  dayButtonSelected: {
    backgroundColor: '#3b82f6'
  },
  dayText: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500'
  },
  dayTextSelected: {
    color: '#fff',
    fontWeight: '700'
  },
  footer: {
    alignItems: 'center'
  },
  todayBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    backgroundColor: '#10b981',
    borderRadius: 6
  },
  todayBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14
  }
});

export default DatePicker;
