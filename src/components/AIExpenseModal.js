import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AI_PROVIDERS } from '../services/aiService';
import { getSyncMetadata, setSyncMetadata } from '../database/db';

const AIExpenseModal = ({ visible, onClose, onFill, categories }) => {
  const insets = useSafeAreaInsets();
  const [provider, setProvider] = useState('gemini');
  const [keys, setKeys] = useState({ gemini: '', openai: '', groq: '' });
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load saved keys and provider on mount
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedProvider = await getSyncMetadata('ai_provider');
        if (savedProvider) setProvider(savedProvider);

        const geminiKey = await getSyncMetadata('gemini_key');
        const openaiKey = await getSyncMetadata('openai_key');
        const groqKey = await getSyncMetadata('groq_key');
        
        const newKeys = {
          gemini: geminiKey || '',
          openai: openaiKey || '',
          groq: groqKey || ''
        };
        setKeys(newKeys);
        setApiKey(newKeys[savedProvider || 'gemini'] || '');
      } catch (err) {
        console.error('Error loading AI metadata:', err);
      }
    };
    if (visible) {
      loadSavedData();
    }
  }, [visible]);

  // Handle provider change
  const handleProviderChange = async (newProvider) => {
    setProvider(newProvider);
    setApiKey(keys[newProvider] || '');
    await setSyncMetadata('ai_provider', newProvider);
  };

  // Handle API key change and save
  const handleApiKeyChange = async (text) => {
    setApiKey(text);
    const newKeys = { ...keys, [provider]: text };
    setKeys(newKeys);
    await setSyncMetadata(`${provider}_key`, text);
  };

  const selectedProvider = AI_PROVIDERS.find(p => p.id === provider);

  const handleParse = async () => {
    setError(null);
    if (!apiKey.trim()) { setError('Please enter your API key'); return; }
    if (!prompt.trim()) { setError('Please describe your expense'); return; }

    try {
      setLoading(true);
      // Dynamic import to avoid loading at startup
      const { parseExpenseFromText } = await import('../services/aiService');
      const result = await parseExpenseFromText(provider, apiKey, prompt, categories.map(c => c.name));
      onFill(result);
      setPrompt('');
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to parse. Check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { paddingTop: insets.top || 16 }]}>
          <ScrollView keyboardShouldPersistTaps="handled">
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>✨ AI Smart Entry</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.subtitle}>
              Describe your expense in plain language — AI fills the form instantly.
            </Text>

            {/* Provider Selector */}
            <Text style={styles.sectionLabel}>🤖 Choose AI Provider</Text>
            <View style={styles.providerRow}>
              {AI_PROVIDERS.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.providerChip, provider === p.id && styles.providerChipActive]}
                  onPress={() => handleProviderChange(p.id)}
                >
                  <Text style={[styles.providerLabel, provider === p.id && styles.providerLabelActive]}>
                    {p.label}
                  </Text>
                  <Text style={[styles.providerSub, provider === p.id && styles.providerSubActive]}>
                    {p.subtitle}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* API Key */}
            <Text style={styles.sectionLabel}>🔑 API Key</Text>
            <View style={styles.keyRow}>
              <TextInput
                style={styles.keyInput}
                placeholder={selectedProvider?.placeholder || 'Enter API key...'}
                value={apiKey}
                onChangeText={handleApiKeyChange}
                secureTextEntry={!showKey}
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity onPress={() => setShowKey(v => !v)} style={styles.eyeBtn}>
                <Text style={styles.eyeText}>{showKey ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.keyHint}>
              Stored only on your device. Never sent to our servers.
            </Text>

            {/* Prompt input */}
            <Text style={styles.sectionLabel}>💬 Describe Your Expense</Text>
            <TextInput
              style={styles.promptInput}
              placeholder={'e.g. "Spent 500 on lunch yesterday"\n"Zomato 320 food"\n"Group dinner 1200, my 50% share"'}
              value={prompt}
              onChangeText={setPrompt}
              multiline
              numberOfLines={3}
              placeholderTextColor="#9ca3af"
              textAlignVertical="top"
            />

            {/* Example chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.examplesRow}>
              {[
                'Spent 200 on auto rickshaw',
                'Dinner with friends 1500, my 40%',
                'Electricity bill 850 yesterday',
                'Groceries 620 at DMart today'
              ].map(ex => (
                <TouchableOpacity key={ex} onPress={() => setPrompt(ex)} style={styles.exampleChip}>
                  <Text style={styles.exampleText}>{ex}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Error */}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            )}

            {/* Fill Button */}
            <TouchableOpacity
              style={[styles.fillBtn, loading && styles.fillBtnDisabled]}
              onPress={handleParse}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.fillBtnText}>✨ Fill Form with AI</Text>
              }
            </TouchableOpacity>

            <Text style={styles.footer}>
              Tip: After filling, you can review and adjust any field before saving.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6'
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  closeBtn: {
    padding: 6
  },
  closeBtnText: {
    fontSize: 20,
    color: '#6b7280'
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8
  },
  providerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16
  },
  providerChip: {
    flex: 1,
    minWidth: '30%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb'
  },
  providerChipActive: {
    borderColor: '#6366f1',
    backgroundColor: '#eef2ff'
  },
  providerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151'
  },
  providerLabelActive: {
    color: '#4338ca'
  },
  providerSub: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 2
  },
  providerSubActive: {
    color: '#6366f1'
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#f9fafb'
  },
  keyInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#1f2937',
    fontFamily: 'monospace'
  },
  eyeBtn: {
    padding: 10
  },
  eyeText: {
    fontSize: 16
  },
  keyHint: {
    fontSize: 11,
    color: '#10b981',
    marginHorizontal: 16,
    marginTop: 4
  },
  promptInput: {
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
    minHeight: 80,
    backgroundColor: '#f9fafb'
  },
  examplesRow: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 4
  },
  exampleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    marginRight: 8
  },
  exampleText: {
    fontSize: 11,
    color: '#0369a1',
    fontStyle: 'italic'
  },
  errorBox: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fca5a5'
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626'
  },
  fillBtn: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#6366f1',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center'
  },
  fillBtnDisabled: {
    opacity: 0.6
  },
  fillBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15
  },
  footer: {
    fontSize: 11,
    color: '#9ca3af',
    textAlign: 'center',
    padding: 16,
    paddingTop: 10
  }
});

export default AIExpenseModal;
