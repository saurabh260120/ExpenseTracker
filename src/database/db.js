import * as SQLite from 'expo-sqlite';
import { SCHEMA, CATEGORIES_DEFAULT } from './schema';

// Open database synchronously to prevent React Native Fast Refresh (Hot Reload) NullPointerExceptions.
// Expo SQLite caches the native JSI connection safely this way.
const db = SQLite.openDatabaseSync('expense_tracker.db');

export const initializeDatabase = async () => {
  try {
    console.log('Database opened synchronously');
    
    // Initialize schema
    console.log('Executing schema...');
    await db.execAsync(SCHEMA);
    console.log('Schema executed successfully');
    
    // Insert default categories if they don't exist
    console.log('Checking categories...');
    const categoriesResult = await db.getAllAsync(
      'SELECT COUNT(*) as count FROM Categories'
    );
    console.log('Categories count:', categoriesResult[0].count);
    
    if (categoriesResult[0].count === 0) {
      console.log('Inserting default categories...');
      for (const category of CATEGORIES_DEFAULT) {
        await db.runAsync(
          'INSERT INTO Categories (name, color, icon, isCustom) VALUES (?, ?, ?, ?)',
          [category.name, category.color, category.icon, 0]
        );
      }
      console.log('Default categories inserted');
    }
    
    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    throw new Error(`Database initialization failed: ${error.message}`);
  }
};

export const getDatabase = () => {
  return db;
};

// SMS Message operations
export const saveSMSMessage = async (smsData) => {
  const db = getDatabase();
  try {
    // Check for duplicate SMS message
    const existing = await db.getFirstAsync(
      'SELECT id FROM SMS_Messages WHERE messageText = ? AND receivedDate = ?',
      smsData.messageText, smsData.receivedDate
    );
    
    if (existing) {
      return existing.id;
    }

    const result = await db.runAsync(
      `INSERT INTO SMS_Messages (phoneNumber, messageText, parsedAmount, parsedMerchant, parsedBank, receivedDate)
       VALUES (?, ?, ?, ?, ?, ?)`,
      smsData.phoneNumber ?? null,
      smsData.messageText ?? null,
      smsData.parsedAmount ?? null,
      smsData.parsedMerchant ?? null,
      smsData.parsedBank ?? null,
      smsData.receivedDate ?? null
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error saving SMS:', error);
    throw error;
  }
};

export const getSMSMessages = async (filters = {}) => {
  const db = getDatabase();
  try {
    let query = 'SELECT * FROM SMS_Messages WHERE 1=1';
    const params = [];

    if (filters.isExpense !== undefined) {
      query += ' AND isExpense = ?';
      params.push(filters.isExpense ? 1 : 0);
    }

    if (filters.isIgnored !== undefined) {
      query += ' AND isIgnored = ?';
      params.push(filters.isIgnored ? 1 : 0);
    }

    if (filters.parsedBank) {
      query += ' AND parsedBank = ?';
      params.push(filters.parsedBank);
    }

    if (filters.fromDate && filters.toDate) {
      query += ' AND receivedDate BETWEEN ? AND ?';
      params.push(filters.fromDate, filters.toDate);
    }

    query += ' ORDER BY receivedDate DESC';

    const results = params.length > 0 
      ? await db.getAllAsync(query, params)
      : await db.getAllAsync(query);
    return results;
  } catch (error) {
    console.error('Error fetching SMS:', error);
    throw error;
  }
};

export const updateSMSMessage = async (smsId, updates) => {
  const db = getDatabase();
  try {
    const setClause = Object.keys(updates)
      .map(key => `${key} = ?`)
      .join(', ');
    const values = Object.values(updates).map(v => v === undefined ? null : v);

    await db.runAsync(
      `UPDATE SMS_Messages SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      ...values, 
      smsId
    );
  } catch (error) {
    console.error('Error updating SMS:', error);
    throw error;
  }
};

// Expense operations
export const createExpense = async (expenseData) => {
  const db = getDatabase();
  try {
    const result = await db.runAsync(
      `INSERT INTO Expenses (amount, category, description, expenseDate, type, groupName, myShare, othersShare, shareType, isCCTransfer, smsMessageId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      expenseData.amount ?? null,
      expenseData.category ?? null,
      expenseData.description ?? null,
      expenseData.expenseDate ?? null,
      expenseData.type || 'personal',
      expenseData.groupName || null,
      expenseData.myShare || null,
      expenseData.othersShare ?? null,
      expenseData.shareType || 'amount',
      expenseData.isCCTransfer ? 1 : 0,
      expenseData.smsMessageId || null
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error creating expense:', error);
    throw error;
  }
};

export const getExpenses = async (filters = {}) => {
  const db = getDatabase();
  try {
    let query = 'SELECT * FROM Expenses WHERE isDeleted = 0 AND 1=1';
    const params = [];

    if (filters.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    if (filters.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }

    if (filters.fromDate && filters.toDate) {
      query += ' AND expenseDate BETWEEN ? AND ?';
      params.push(filters.fromDate, filters.toDate);
    }

    query += ' ORDER BY expenseDate DESC';

    const results = params.length > 0
      ? await db.getAllAsync(query, params)
      : await db.getAllAsync(query);
    return results;
  } catch (error) {
    console.error('Error fetching expenses:', error);
    throw error;
  }
};

export const updateExpense = async (expenseId, updates) => {
  const db = getDatabase();
  try {
    const setClause = Object.keys(updates)
      .map(key => `${key} = ?`)
      .join(', ');
    const values = Object.values(updates).map(v => v === undefined ? null : v);

    await db.runAsync(
      `UPDATE Expenses SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      ...values, 
      expenseId
    );
  } catch (error) {
    console.error('Error updating expense:', error);
    throw error;
  }
};

export const deleteExpense = async (expenseId) => {
  const db = getDatabase();
  try {
    await db.runAsync(
      'UPDATE Expenses SET isDeleted = 1, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [expenseId]
    );
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};

// Category operations
export const getCategories = async () => {
  const db = getDatabase();
  try {
    const results = await db.getAllAsync(
      'SELECT * FROM Categories ORDER BY isCustom, name'
    );
    return results;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

export const addCategory = async (categoryData) => {
  const db = getDatabase();
  try {
    const result = await db.runAsync(
      'INSERT INTO Categories (name, color, icon, isCustom) VALUES (?, ?, ?, 1)',
      categoryData.name, 
      categoryData.color || '#3b82f6', 
      categoryData.icon || 'tag'
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding category:', error);
    throw error;
  }
};

// Metadata operations
export const setSyncMetadata = async (key, value) => {
  const db = getDatabase();
  try {
    await db.runAsync(
      'INSERT OR REPLACE INTO SyncMetadata (key, value) VALUES (?, ?)',
      key, 
      value
    );
  } catch (error) {
    console.error('Error setting metadata:', error);
    throw error;
  }
};

export const getSyncMetadata = async (key) => {
  const db = getDatabase();
  try {
    const result = await db.getFirstAsync(
      'SELECT value FROM SyncMetadata WHERE key = ?',
      [key]
    );
    return result?.value || null;
  } catch (error) {
    console.error('Error getting metadata:', error);
    throw error;
  }
};

// Reset database
export const resetDatabase = async () => {
  const db = getDatabase();
  try {
    console.log('Resetting database...');
    // Drop all tables
    await db.execAsync(`
      DROP TABLE IF EXISTS Expenses;
      DROP TABLE IF EXISTS SMS_Messages;
      DROP TABLE IF EXISTS Categories;
      DROP TABLE IF EXISTS SyncMetadata;
    `);
    
    // Re-initialize schema and default data
    await initializeDatabase();
    console.log('Database reset successfully');
    return true;
  } catch (error) {
    console.error('Error resetting database:', error);
    throw error;
  }
};
