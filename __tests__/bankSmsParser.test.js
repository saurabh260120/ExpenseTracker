import { parseBankSMS, isValidTransaction, shouldIgnoreSMS } from '../src/parsers/bankSmsParser';

describe('Bank SMS Parser Tests', () => {
  describe('ICICI SMS Parsing', () => {
    test('Parse standard ICICI debit', () => {
      const sms = 'ICICI: Your Debit Card XXXX2345 debited for ₹1,500 at Amazon on 01 Apr 2026. Available balance: ₹25,000';
      const result = parseBankSMS('ICICIBANK', sms);

      expect(result).not.toBeNull();
      expect(result.bank).toBe('ICICI');
      expect(result.amount).toBe(1500);
      expect(result.type).toBe('debit');
    });

    test('Parse ICICI credit', () => {
      const sms = 'Credit of ₹50,000 received in your account. Balance: ₹100,000';
      const result = parseBankSMS('ICICIBANK', sms);

      expect(result).not.toBeNull();
      expect(result.amount).toBe(50000);
      expect(result.type).toMatch(/credit|debit/);
    });
  });

  describe('SBI SMS Parsing', () => {
    test('Parse SBI debit', () => {
      const sms = 'SBI: Debit of ₹500 at Starbucks Cafe on 02 Apr 2026. Ref: 123456. Balance: ₹50,000';
      const result = parseBankSMS('SBIALERTS', sms);

      expect(result).not.toBeNull();
      expect(result.bank).toBe('SBI');
      expect(result.amount).toBe(500);
    });
  });

  describe('Bank of Baroda SMS Parsing', () => {
    test('Parse BoB debit', () => {
      const sms = 'Bank of Baroda: Debited ₹2,000 at Big Bazaar. Txn Ref: 654321. Balance: ₹30,000';
      const result = parseBankSMS('BOB', sms);

      expect(result).not.toBeNull();
      expect(result.amount).toBe(2000);
    });
  });

  describe('Baroda UP Gramin Bank SMS Parsing', () => {
    test('Parse Gramin debit', () => {
      const sms = 'Baroda UP Gramin Bank: INR 300 debited from your account. Balance: ₹15,000';
      const result = parseBankSMS('BARODAGRAMIN', sms);

      expect(result).not.toBeNull();
      expect(result.amount).toBe(300);
    });
  });

  describe('Currency Fallback Tests', () => {
    test('Extract INR when ₹ not present', () => {
      const sms = 'Your account has been debited INR 1500. Reference: 123';
      const result = parseBankSMS('SBIALERTS', sms);

      expect(result).not.toBeNull();
      expect(result.amount).toBe(1500);
    });
  });

  describe('Validation Tests', () => {
    test('Valid transaction has sufficient confidence', () => {
      const result = parseBankSMS('ICICIBANK', 'ICICI: Your Debit Card debited for ₹1,500 at Amazon. Balance: ₹25,000');
      expect(isValidTransaction(result)).toBe(true);
    });

    test('Invalid transaction (no amount)', () => {
      const result = parseBankSMS('ICICIBANK', 'ICICI: Your card activation was successful');
      expect(isValidTransaction(result)).toBe(false);
    });
  });

  describe('Spam Detection Tests', () => {
    test('Ignore OTP messages', () => {
      const sms = 'Your OTP is 123456. Valid for 5 minutes';
      expect(shouldIgnoreSMS('OTP_BANK', sms)).toBe(true);
    });

    test('Ignore promotional messages', () => {
      const sms = 'PROMOTIONAL: Get 50% off on all items. Use code SAVE50';
      expect(shouldIgnoreSMS('PROMO', sms)).toBe(true);
    });

    test('Do not ignore valid bank SMS', () => {
      const sms = 'ICICI: Your Debit Card debited for ₹1,500 at Amazon';
      expect(shouldIgnoreSMS('ICICIBANK', sms)).toBe(false);
    });
  });
});
