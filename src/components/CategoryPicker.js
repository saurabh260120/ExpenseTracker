import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const CATEGORY_COLORS = {
  Food: '#f87171',

  Shopping: '#ec4899',
  Bills: '#3b82f6',
  Other: '#6b7280'
};

const CategoryPicker = ({ categories, selectedCategory, onSelect, onAddCustom }) => {
  const [customName, setCustomName] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  const handleAddCustom = () => {
    if (customName.trim()) {
      onAddCustom(customName);
      setCustomName('');
      setIsAddingCustom(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((item) => (
          <TouchableOpacity
            key={item.id.toString()}
            style={[
              styles.categoryCard,
              item.name === selectedCategory && styles.categoryCardSelected,
              item.name === selectedCategory && { borderColor: CATEGORY_COLORS[item.name] || '#3b82f6', backgroundColor: '#f0f9ff' }
            ]}
            onPress={() => onSelect(item.name)}
          >
            <View
              style={[
                styles.colorDot,
                { backgroundColor: CATEGORY_COLORS[item.name] || '#6b7280' }
              ]}
            />
            <Text
              style={[
                styles.categoryName,
                item.name === selectedCategory && styles.categoryNameSelected
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.categoryCard, styles.customCard]}
          onPress={() => setIsAddingCustom(!isAddingCustom)}
        >
          <Text style={styles.customCardText}>{isAddingCustom ? '✕ Close' : '+ Custom'}</Text>
        </TouchableOpacity>
      </ScrollView>

      {isAddingCustom && (
        <View style={styles.customInputContainer}>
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
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8
  },
  scrollContent: {
    paddingVertical: 4,
    gap: 8
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 20,
    gap: 8
  },
  categoryCardSelected: {
    borderWidth: 2
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4b5563'
  },
  categoryNameSelected: {
    fontWeight: '700',
    color: '#1f2937'
  },
  customCard: {
    backgroundColor: '#f3f4f6',
    borderStyle: 'dashed'
  },
  customCardText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280'
  },
  customInputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 4
  },
  textInput: {
    flex: 1,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1f2937',
    backgroundColor: '#fff'
  },
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 6,
    justifyContent: 'center'
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13
  }
});

export default CategoryPicker;
