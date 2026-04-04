import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  messages: [],
  loading: false,
  error: null,
  lastFetchDate: null,
  filter: {
    showExpense: true,
    showIgnored: false,
    bank: null
  }
};

const smsSlice = createSlice({
  name: 'sms',
  initialState,
  reducers: {
    setSMSMessages: (state, action) => {
      state.messages = action.payload;
    },
    addSMSMessage: (state, action) => {
      state.messages.unshift(action.payload);
    },
    updateSMSMessage: (state, action) => {
      const index = state.messages.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.messages[index] = action.payload;
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setLastFetchDate: (state, action) => {
      state.lastFetchDate = action.payload;
    },
    setFilter: (state, action) => {
      state.filter = { ...state.filter, ...action.payload };
    }
  }
});

export const {
  setSMSMessages,
  addSMSMessage,
  updateSMSMessage,
  setLoading,
  setError,
  setLastFetchDate,
  setFilter
} = smsSlice.actions;

export default smsSlice.reducer;
