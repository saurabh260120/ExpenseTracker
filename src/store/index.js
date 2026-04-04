import { configureStore } from '@reduxjs/toolkit';
import expensesReducer from './slices/expensesSlice';
import smsReducer from './slices/smsSlice';
import categoriesReducer from './slices/categoriesSlice';

export const store = configureStore({
  reducer: {
    expenses: expensesReducer,
    sms: smsReducer,
    categories: categoriesReducer
  }
});

export default store;
