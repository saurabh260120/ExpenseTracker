/**
 * Real Indian bank SMS samples for testing
 * These cover various transaction types and formats from our supported banks
 */

export const TEST_SMS_SAMPLES = [
  // ICICI Samples
  {
    address: 'ICICIBANK',
    body: 'ICICI: Your Debit Card XXXX2345 debited for ₹1,500 at Amazon on 01 Apr 2026. Available balance: ₹25,000'
  },
  {
    address: 'IBANK',
    body: 'Hello! Your debit of ₹2,345 has been processed at Flipkart for mobile purchase. Reference: 123456789. Balance: ₹35,600'
  },
  {
    address: 'ICICIBANK',
    body: 'Debit of ₹500 at Starbucks, Mumbai on 02 Apr 2026 using card ending in 2345. Balance: ₹24,500'
  },
  {
    address: 'ICICIBANK',
    body: 'Credit of ₹50,000 received in your account. Reference: NEFT/123456. Balance: ₹74,500'
  },

  // SBI Samples
  {
    address: 'SBIALERTS',
    body: 'SBI: Debit of ₹500 at Starbucks Cafe on 02 Apr 2026. Ref: 123456. Balance: ₹50,000'
  },
  {
    address: 'SBI',
    body: 'Your account has been Debited with ₹1,200 at Cafe Coffee Day, Bangalore on 03 Apr. Avl Bal: ₹48,800'
  },
  {
    address: 'STATE BANK',
    body: 'Credit of INR 100000 has been credited. Reference: SALARY/APR2026. Balance: 148800'
  },
  {
    address: 'SBIALERTS',
    body: 'Debit of ₹3,500 at Big Bazaar on 04 Apr 2026. Transaction reference: TXN456789. Available Balance: ₹45,300'
  },

  // Bank of Baroda Samples
  {
    address: 'BOB',
    body: 'Bank of Baroda: Debited ₹2,000 at Big Bazaar. Txn Ref: 654321. Balance: ₹30,000'
  },
  {
    address: 'BANKOFBARODA',
    body: 'Your Account has been Debited for ₹1,850 at Dominos, Delhi. Ref: BOB123456. Avl Balance: ₹28,150'
  },
  {
    address: 'BOB',
    body: 'Credit of ₹5,00,000 received. Reference: TRANSFER/NEFT. Balance: ₹528,150'
  },

  // Baroda UP Gramin Bank Samples
  {
    address: 'BARODAGRAMIN',
    body: 'Baroda UP Gramin Bank: INR 300 debited from your account. Balance: ₹15,000'
  },
  {
    address: 'UPGRAMIN',
    body: 'Your Account Debited for Rs 250 at ATM Withdrawal at Branch New Delhi. Available Balance: Rs 14,750'
  },
  {
    address: 'GRAMIN',
    body: 'Debit of ₹1,500 processed for insurance premium. Reference: INS2345. Balance: ₹13,250'
  },

  // Multi-bank samples with amount variations
  {
    address: 'ICICIBANK',
    body: 'Transaction Alert: Debit of ₹45,000 at Mumbai International Airport for flight booking. Balance: ₹50,000'
  },
  {
    address: 'SBIALERTS',
    body: 'Debit of ₹12,345.67 at Amazon Pay for shopping. Reference: AMZ2026. Balance: ₹32,654.33'
  },
  {
    address: 'BOB',
    body: 'Urgent: Debit of ₹99,999 at Shopping Mall. Please call us if not authorized. Balance: ₹100'
  },

  // Samples with service charges
  {
    address: 'ICICIBANK',
    body: 'Your Debit Card has been debited with ₹100 towards Monthly Maintenance Charge (MMC). Balance: ₹24,400'
  },
  {
    address: 'SBIALERTS',
    body: 'Service charge of ₹50 has been debited from your account for maintaining zero balance. Balance: ₹47,250'
  },

  // Failed transaction samples
  {
    address: 'ICICIBANK',
    body: 'Your Debit Card transaction of ₹500 at POS has been DECLINED due to insufficient balance.'
  },
  {
    address: 'SBIALERTS',
    body: 'Transaction FAILED: Your attempt to debit ₹5,000 could not be processed. Please try again.'
  }
];

export const TEST_SPAM_SAMPLES = [
  {
    address: 'OTP_BANK',
    body: 'Your OTP is 123456. Valid for 5 minutes. Do not share this OTP. - Your Bank'
  },
  {
    address: 'GOOGLE',
    body: 'Verification code: 987654. Use this code to verify your identity.'
  },
  {
    address: 'AMAZON_NOTIFICATIONS',
    body: 'Promotional: Get 50% off on all items. Use code SAVE50. Offer valid till 30 Apr'
  },
  {
    address: 'FLIPKART',
    body: 'Flash Sale: Smartphones at unbelievable prices! Shop now and save big.'
  },
  {
    address: 'ICICIBANK',
    body: 'Congratulations! Your credit card application has been approved. Apply for add-on card now!'
  }
];

export const TEST_COMPLEX_SAMPLES = [
  // International format
  {
    address: 'ICICIBANK',
    body: 'Your Debit Card XXXX has been debited with Rs. 25,000 at Hotel in Singapore. Forex charge: ₹50. Balance: ₹40,000'
  },
  // Multiple transactions in one SMS
  {
    address: 'SBIALERTS',
    body: 'Multiple transactions: (1) Debit ₹500 at Cafe (2) Debit ₹1000 at Supermarket. Total: ₹1500. Balance: ₹30,500'
  },
  // Very large amount
  {
    address: 'BOB',
    body: 'Debit of ₹25,00,000 (25 Lakhs) for property registration. Ref: PROP2026. Balance: ₹50,000'
  }
];

export default {
  TEST_SMS_SAMPLES,
  TEST_SPAM_SAMPLES,
  TEST_COMPLEX_SAMPLES
};
