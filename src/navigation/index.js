import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SMSListScreen from '../screens/SMSListScreen';
import ExpenseFormScreen from '../screens/ExpenseFormScreen';
import DashboardScreen from '../screens/DashboardScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const SMSStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#3b82f6'
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold'
        }
      }}
    >
      <Stack.Screen 
        name="SMSListMain" 
        component={SMSListScreen}
        options={{ title: 'SMS Messages' }}
      />
      <Stack.Screen 
        name="ExpenseForm" 
        component={ExpenseFormScreen}
        options={{ title: 'Create Expense' }}
      />
    </Stack.Navigator>
  );
};

const ExpenseStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#3b82f6'
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold'
        }
      }}
    >
      <Stack.Screen 
        name="ExpenseListMain" 
        component={ExpenseFormScreen}
        options={{ title: 'Expenses' }}
      />
    </Stack.Navigator>
  );
};

const DashboardStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#3b82f6'
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold'
        }
      }}
    >
      <Stack.Screen 
        name="DashboardMain" 
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#3b82f6',
          tabBarInactiveTintColor: '#9ca3af',
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500'
          },
          tabBarStyle: {
            height: 60,
            paddingBottom: 8
          }
        })}
      >
        <Tab.Screen
          name="SMS"
          component={SMSStack}
          options={{
            tabBarLabel: 'SMS',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>📱</Text>
            )
          }}
        />
        <Tab.Screen
          name="Expenses"
          component={ExpenseStack}
          options={{
            tabBarLabel: 'Expenses',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>💰</Text>
            )
          }}
        />
        <Tab.Screen
          name="Dashboard"
          component={DashboardStack}
          options={{
            tabBarLabel: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>📊</Text>
            )
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
