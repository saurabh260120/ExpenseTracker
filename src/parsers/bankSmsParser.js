import parsersConfig from './parsers.json';

/**
 * Identify which bank sent the SMS based on sender and content
 */
export const identifyBank = (phoneNumber, messageText) => {
  const textUpper = messageText.toUpperCase();
  const phoneNumberUpper = phoneNumber?.toUpperCase()?.trim() || '';

  // if phone number ends with -S or -T the the term before -S or -T and after first - is the bank name
  if (phoneNumberUpper.endsWith('-S') || phoneNumberUpper.endsWith('-T')) {
    let bankName = phoneNumberUpper.slice(3, -2);
    if (bankName.includes("ICICIT")) return "ICICI";
    if (bankName.includes("CANBNK")) return "CANARA";
    if (bankName.includes("HDFCBK")) return "HDFC";
    if (bankName.includes("SBIN")) return "SBI";
    if (bankName.includes("UNIONB")) return "UNION";
    if (bankName.includes("SSFBNK")) return "Suryoday";
    if (bankName.includes("KOTAK")) return "KOTAK";
    if (bankName.includes("IDBI")) return "IDBI";
    if (bankName.includes("BOI")) return "BOI";
    if (bankName.includes("AXIS")) return "AXIS";
    return bankName;
  }

  for (const [bankKey, bankConfig] of Object.entries(parsersConfig.banks)) {
    // Check sender
    if (phoneNumber && bankConfig.senders) {
      if (bankConfig.senders.some(sender => phoneNumberUpper.includes(sender))) {
        return bankKey;
      }
    }

    // Check message content
    if (textUpper.includes(bankConfig.name.toUpperCase())) {
      return bankKey;
    }
  }

  return null;
};

/**
 * Extract amount from message text
 */
export const extractAmount = (messageText) => {
  // Try primary currency symbol first

  for (const secondary of parsersConfig.currencyPatterns.secondary) {
    const regex = new RegExp(`${secondary}\\s*([0-9,]+(?:\\.[0-9]{2})?)`, 'i');
    const match = messageText.match(regex);

    if (match && match[1]) {
      return parseFloat(match[1].replace(/,/g, ''));
    }
  }

  // Fallback to secondary patterns
  const primaryRegex = new RegExp(`${parsersConfig.currencyPatterns.primary}\\s*([0-9,]+(?:\\.[0-9]{2})?)`);
  const primaryMatch = messageText.match(primaryRegex);

  if (primaryMatch && primaryMatch[1]) {
    return parseFloat(primaryMatch[1].replace(/,/g, ''));
  }

  return null;
};

/**
 * Parse bank SMS and extract transaction details
 */
export const parseBankSMS = (phoneNumber, messageText) => {
  try {

    let bankName = identifyBank(phoneNumber, messageText);
    let amount = null;
    let merchant = null;
    let transactionType = 'unknown';

    amount = extractAmount(messageText);
    const textUpper = messageText.toUpperCase();
    if (textUpper.includes('DEBIT') || textUpper.includes('WITHDRAWN') || textUpper.includes('WITHDRAWAL') || textUpper.includes('SPENT') || textUpper.includes('DEDUCTED')) {
      transactionType = 'debit';
    } else if (textUpper.includes('CREDITED') || textUpper.includes('DEPOSIT') || textUpper.includes('RECEIVED')) {
      transactionType = 'credit';
    }


    // If still no amount, we can't parse it as a transaction
    if (!amount) {
      return null;
    }

    // If still no merchant, use first few words of message
    if (!merchant && amount) {
      const words = messageText.split(' ').slice(0, 5).join(' ');
      merchant = words.substring(0, 50);
    }

    return {
      bank: bankName || 'GENERIC',
      bankName: bankName || 'Unknown Bank',
      amount,
      merchant: merchant || 'Unknown',
      type: transactionType,
      confidence: calculateConfidence(amount, merchant, transactionType)
    };
  } catch (error) {
    console.error('Error parsing SMS:', error);
    return null;
  }
};

/**
 * Calculate confidence score for parsed data
 */
const calculateConfidence = (amount, merchant, type) => {
  let score = 0;

  if (amount && amount > 0) score += 40;
  if (merchant && merchant !== 'Unknown') score += 30;
  if (type && type !== 'unknown') score += 30;

  return Math.min(score, 100);
};

/**
 * Validate parsed SMS data
 */
export const isValidTransaction = (parsedData) => {
  if (!parsedData) return false;

  return (
    parsedData.amount &&
    parsedData.amount > 0 &&
    parsedData.merchant &&
    parsedData.bank &&
    parsedData.confidence >= 50
  );
};

/**
 * Check if SMS should be ignored based on common spam patterns
 */
export const shouldIgnoreSMS = (phoneNumber, messageText) => {
  const textUpper = messageText.toUpperCase();
  const phoneUpper = phoneNumber?.toUpperCase()?.trim() || '';

  // if phoneNumber Contains -S or -T at the end the return false, else return true
  // In Indian Messeging System, if phoneNumber Contains -S or -T it means it is a service/transactional message
  if (!phoneUpper.endsWith('-S') && !phoneUpper.endsWith('-T')) {
    return true; // ignore this message
  }

  // Ignore OTP, failed, and promotional messages
  if (/(OTP|VERIFICATION|CONFIRM|UNSUCCESSFUL|FAILED|REJECTED|DECLINE|GENERATED|EXPIRED|PROMOTIONAL|ADVERTISEMENT|MANDATE)/.test(textUpper)) {
    return true;
  }

  return false;
};

export default {
  parseBankSMS,
  identifyBank,
  extractAmount,
  isValidTransaction,
  shouldIgnoreSMS
};
