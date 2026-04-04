import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Alert, Text } from 'react-native';
import { Provider } from 'react-redux';
import { initializeDatabase } from './src/database/db';
import store from './src/store';
import AppNavigator from './src/navigation';
import { useDispatch } from 'react-redux';
import { getCategories } from './src/database/db';
import { setCategories } from './src/store/slices/categoriesSlice';

function AppContent() {
  const [isReady, setIsReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Starting app initialization...');
        
        // Initialize database
        console.log('Initializing database...');
        await initializeDatabase();
        console.log('Database initialized successfully');

        // Load categories
        console.log('Loading categories...');
        const categories = await getCategories();
        console.log('Categories loaded:', categories?.length);
        dispatch(setCategories(categories || []));

        console.log('App initialization complete');
        setIsReady(true);
      } catch (error) {
        const errorMessage = error?.message || 'Unknown error occurred';
        console.error('Failed to initialize app:', error);
        console.error('Error stack:', error?.stack);
        setErrorMsg(errorMessage);
        setIsReady(false);
        Alert.alert('Initialization Error', errorMessage, [
          { text: 'Retry', onPress: () => setIsReady(false) } // Allow retry
        ]);
      }
    };

    initializeApp();
  }, [dispatch]);

  if (errorMsg) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>Error</Text>
        <Text style={{ fontSize: 14, marginBottom: 20, textAlign: 'center' }}>{errorMsg}</Text>
        <Text style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
          Check the console logs for more details
        </Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ marginTop: 10, fontSize: 14, color: '#666' }}>Initializing...</Text>
      </View>
    );
  }

  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
