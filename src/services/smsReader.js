import { Alert, PermissionsAndroid } from 'react-native';
import SmsAndroid from 'react-native-get-sms-android';

/**
 * Request SMS reading permissions from user
 */
export const requestSMSPermission = async () => {
  try {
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
    return permission === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    Alert.alert("Error requesting SMS permission");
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
        return [];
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
          resolve([]);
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
            resolve([]);
          }
        }
      );
    });
  } catch (error) {
    console.error('Error fetching SMS:', error);
    alert("Error fetching SMS")
  }
};

export default {
  requestSMSPermission,
  checkSMSPermission,
  fetchSMSFromDevice
};
