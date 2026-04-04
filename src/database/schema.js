// Database schema definition for Expense Tracker

export const DATABASE_NAME = 'expense_tracker.db';

export const SCHEMA = `
  -- SMS Messages Table
  CREATE TABLE IF NOT EXISTS SMS_Messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phoneNumber TEXT NOT NULL,
    messageText TEXT NOT NULL,
    parsedAmount REAL,
    parsedMerchant TEXT,
    parsedBank TEXT,
    receivedDate DATETIME,
    isExpense INTEGER DEFAULT 0,
    isIgnored INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Categories Table
  CREATE TABLE IF NOT EXISTS Categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT DEFAULT '#3b82f6',
    icon TEXT DEFAULT 'tag',
    isCustom INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Expenses Table
  CREATE TABLE IF NOT EXISTS Expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    expenseDate DATETIME NOT NULL,
    type TEXT DEFAULT 'personal',
    groupName TEXT,
    myShare REAL,
    shareType TEXT DEFAULT 'amount',
    isCCTransfer INTEGER DEFAULT 0,
    relatedExpenseId INTEGER,
    isDeleted INTEGER DEFAULT 0,
    smsMessageId INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (smsMessageId) REFERENCES SMS_Messages(id)
  );

  -- Sync Metadata Table
  CREATE TABLE IF NOT EXISTS SyncMetadata (
    key TEXT PRIMARY KEY,
    value TEXT,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Create indexes for performance
  CREATE INDEX IF NOT EXISTS idx_sms_received_date ON SMS_Messages(receivedDate);
  CREATE INDEX IF NOT EXISTS idx_sms_bank ON SMS_Messages(parsedBank);
  CREATE INDEX IF NOT EXISTS idx_expense_date ON Expenses(expenseDate);
  CREATE INDEX IF NOT EXISTS idx_expense_category ON Expenses(category);
  CREATE INDEX IF NOT EXISTS idx_expense_type ON Expenses(type);
`;

export const CATEGORIES_DEFAULT = [
  { name: 'Food & Dining', color: '#ef4444', icon: 'utensils' },
  { name: 'Transport', color: '#f97316', icon: 'car' },
  { name: 'Shopping', color: '#eab308', icon: 'shopping-bag' },
  { name: 'Utilities & Bills', color: '#22c55e', icon: 'lightbulb' },
  { name: 'Healthcare', color: '#06b6d4', icon: 'heart' },
  { name: 'Entertainment', color: '#8b5cf6', icon: 'play' },
  { name: 'Education', color: '#ec4899', icon: 'book' },
  { name: 'Others', color: '#6b7280', icon: 'dots' }
];
