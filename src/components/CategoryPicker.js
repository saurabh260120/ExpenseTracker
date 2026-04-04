import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  TextInput
} from 'react-native';

const CATEGORY_COLORS = {
  Food: '#f87171',
  Transport: '#fb923c',
  Entertainment: '#a78bfa',
  Shopping: '#ec4899',
  Bills: '#3b82f6',
  Health: '#10b981',
  Education: '#8b5cf6',
  Other: '#6b7280'
};

const CategoryPicker = ({ categories, selectedCategory, onSelect, onAddCustom }) => {
  const [showModal, setShowModal] = useState(false);
  const [customName, setCustomName] = useState('');

  const handleAddCustom = () => {
    if (customName.trim()) {
      onAddCustom(customName);
      setCustomName('');
      setShowModal(false);
    }
  };

  const handleSelect = (category) => {
    onSelect(category);
    setShowModal(false);
  };

  const selectedCat = categories.find(c => c.name === selectedCategory);
  const bgColor = selectedCat ? CATEGORY_COLORS[selectedCat.name] || '#6b7280' : '#d1d5db';

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, { backgroundColor: bgColor }]}
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.triggerText}>
          {selectedCategory || 'Select category'}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Category</Text>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={categories}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.categoryItem,
                  {
                    backgroundColor:
                      item.name === selectedCategory ? '#dbeafe' : '#f9fafb',
                    borderColor: item.name === selectedCategory ? '#3b82f6' : '#e5e7eb',
                    borderWidth: item.name === selectedCategory ? 2 : 1
                  }
                ]}
                onPress={() => handleSelect(item.name)}
              >
                <View
                  style={[
                    styles.colorDot,
                    { backgroundColor: CATEGORY_COLORS[item.name] || '#6b7280' }
                  ]}
                />
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{item.name}</Text>
                  {item.isCustom && <Text style={styles.customLabel}>Custom</Text>}
                </View>
                {item.name === selectedCategory && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            )}
          />

          <View style={styles.customInput}>
            <Text style={styles.customLabel}>Add Custom Category</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                placeholder="Category name"
                value={customName}
                onChangeText={setCustomName}
              />
              <TouchableOpacity
                style={styles.addBtn}
                onPress={handleAddCustom}
              >
                <Text style={styles.addBtnText}>Add</Text>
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
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8
  },
  triggerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f9fafb'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb'
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  closeBtn: {
    fontSize: 24,
    color: '#6b7280'
  },
  listContent: {
    padding: 12
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8
  },
  categoryInfo: {
    flex: 1
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937'
  },
  customLabel: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2
  },
  checkmark: {
    fontSize: 18,
    color: '#3b82f6',
    fontWeight: '700'
  },
  customInput: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb'
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8
  },
  textInput: {
    flex: 1,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937'
  },
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#3b82f6',
    borderRadius: 6,
    justifyContent: 'center'
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14
  }
});

export default CategoryPicker;
