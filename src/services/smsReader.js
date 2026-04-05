import { NativeModules, PermissionsAndroid } from 'react-native';
import SmsAndroid from 'react-native-get-sms-android';

/**
 * Request SMS reading permissions from user
 */
export const requestSMSPermission = async () => {
  console.log("requestSMSPermission Called");
  try {
    console.log("trying requestSMSPermission Called");
    const permission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_SMS,
      {
        title: 'SMS Permission Required',
        message: 'This app needs access to your SMS to read bank transactions.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK'
      }
    );
    console.log("trying requestSMSPermission Called 2");
    return permission === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    console.log("Error requesting SMS Permission");
    console.error('Error requesting SMS permission:', error);
    return false;
  }
};

/**
 * Check if SMS permission is granted
 */
export const checkSMSPermission = async () => {
  try {
    const permission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.READ_SMS
    );
    return permission;
  } catch (error) {
    console.log("Error Checking SMS permission");
    console.error('Error checking SMS permission:', error);
    return false;
  }
};

/**
 * Fetch SMS from device within date range
 * Tries to read real SMS from device first, falls back to mock data if permission denied
 */
export const fetchSMSFromDevice = async (daysBefore = 90) => {
  try {
    // Check permission first
    console.log("fetch SMS from device Called");
    const hasPermission = await checkSMSPermission();
    console.log("hasPermission", hasPermission);
    if (!hasPermission) {
      const granted = await requestSMSPermission();
      console.log("granted", granted);
      if (!granted) {
        console.warn('SMS permission denied. Using mock data.');
        return getMockSMS(daysBefore);
      }
    }

    // Try to use native module for real SMS
    console.log('Reading real SMS from device for last', daysBefore, 'days');
    return new Promise((resolve, reject) => {
      const filter = {
        box: 'inbox',
        minDate: new Date().getTime() - (daysBefore * 24 * 60 * 60 * 1000)
      };

      SmsAndroid.list(
        JSON.stringify(filter),
        (fail) => {
          console.warn('Native module error, falling back to mock data:', fail);
          resolve(getMockSMS(daysBefore));
        },
        (count, smsList) => {
          try {
            const realSMS = JSON.parse(smsList);
            if (realSMS && realSMS.length > 0) {
              console.log('Successfully fetched', realSMS.length, 'real SMS messages');
              resolve(realSMS);
            } else {
              console.warn('No SMS found, falling back to mock data (or empty).');
              // Optionally resolve([]) instead if you don't want mock data when real device has 0 SMS
              resolve([]); 
            }
          } catch (e) {
            resolve(getMockSMS(daysBefore));
          }
        }
      );
    });
  } catch (error) {
    console.error('Error fetching SMS:', error);
    alert("Error fetching SMS")
    // Return mock data on any error
    // return getMockSMS(daysBefore);
  }
};

/**
 * Mock SMS data for development/testing
 */
const getMockSMS = (daysBefore = 90) => {
  const now = new Date();

  // Generate more realistic mock data based on days requested
  const mockMessages = [];

  for (let i = 0; i < Math.min(daysBefore, 20); i++) {
    const banks = [
      { address: 'ICICIBANK', prefix: 'ICICI' },
      { address: 'SBIALERTS', prefix: 'SBI' },
      { address: 'BOB', prefix: 'BOB' },
      { address: 'BARODAGRAMIN', prefix: 'Baroda' }
    ];

    const bank = banks[i % banks.length];
    const amounts = [500, 1500, 2000, 300, 1200, 800, 3000];
    const merchants = ['Amazon', 'Flipkart', 'Zomato', 'Uber', 'Starbucks', 'Mall', 'Restaurant'];

    mockMessages.push({
      _id: i + 1,
      address: bank.address,
      body: `${bank.prefix}: Debit of ₹${amounts[i % amounts.length]} at ${merchants[i % merchants.length]} on ${String((i % 28) + 1).padStart(2, '0')} Apr 2026. Balance: ₹${50000 - i * 100}`,
      date: new Date(now.getTime() - i * 24 * 60 * 60 * 1000).getTime()
    });
  }

  return mockMessages.filter(msg => {
    const msgDate = new Date(msg.date);
    const cutoffDate = new Date(now.getTime() - daysBefore * 24 * 60 * 60 * 1000);
    return msgDate >= cutoffDate;
  });
};

export default {
  requestSMSPermission,
  checkSMSPermission,
  fetchSMSFromDevice
};
