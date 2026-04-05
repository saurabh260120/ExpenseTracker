import parsersConfig from './parsers.json';

/**
 * Identify which bank sent the SMS based on sender and content
 */
export const identifyBank = (phoneNumber, messageText) => {
  const textUpper = messageText.toUpperCase();

  for (const [bankKey, bankConfig] of Object.entries(parsersConfig.banks)) {
    // Check sender
    if (phoneNumber && bankConfig.senders) {
      if (bankConfig.senders.some(sender => phoneNumber.toUpperCase().includes(sender))) {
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
  const primaryRegex = new RegExp(`${parsersConfig.currencyPatterns.primary}\\s*([0-9,]+(?:\\.[0-9]{2})?)`);
  const primaryMatch = messageText.match(primaryRegex);

  if (primaryMatch && primaryMatch[1]) {
    return parseFloat(primaryMatch[1].replace(/,/g, ''));
  }

  // Fallback to secondary patterns
  for (const secondary of parsersConfig.currencyPatterns.secondary) {
    const regex = new RegExp(`${secondary}\\s*([0-9,]+(?:\\.[0-9]{2})?)`, 'i');
    const match = messageText.match(regex);

    if (match && match[1]) {
      return parseFloat(match[1].replace(/,/g, ''));
    }
  }

  return null;
};

/**
 * Parse bank SMS and extract transaction details
 */
export const parseBankSMS = (phoneNumber, messageText) => {
  try {
    const bankKey = identifyBank(phoneNumber, messageText);
    
    let bankConfig = bankKey ? parsersConfig.banks[bankKey] : null;
    let amount = null;
    let merchant = null;
    let transactionType = 'unknown';

    // Try each pattern if bank is known
    if (bankConfig && bankConfig.patterns) {
    for (const pattern of bankConfig.patterns) {
      try {
        const regex = new RegExp(pattern.regex, 'i');
        const match = messageText.match(regex);

        if (match) {
          if (pattern.amountGroup > 0 && match[pattern.amountGroup]) {
            amount = parseFloat(match[pattern.amountGroup].replace(/,/g, ''));
          }

          if (pattern.merchantGroup > 0 && match[pattern.merchantGroup]) {
            merchant = match[pattern.merchantGroup].trim();
          }

          if (pattern.type !== 'generic') {
            transactionType = pattern.type;
          }

          // If we found amount, use this pattern result
          if (amount && (merchant || pattern.merchantGroup === -1)) {
            break;
          }
        }
      } catch (patternError) {
        console.log(`Pattern error for bank ${bankKey}:`, patternError.message);
        continue;
      }
    }
  }

    // Fallback: if no amount found, try generic extraction
    if (!amount) {
      amount = extractAmount(messageText);
      const textUpper = messageText.toUpperCase();
      if (textUpper.includes('DEBIT') || textUpper.includes('WITHDRAWN') || textUpper.includes('WITHDRAWAL') || textUpper.includes('SPENT')) {
          transactionType = 'debit';
      } else if (textUpper.includes('CREDIT') || textUpper.includes('DEPOSIT') || textUpper.includes('RECEIVED')) {
          transactionType = 'credit';
      }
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
      bank: bankKey || 'GENERIC',
      bankName: bankConfig ? bankConfig.name : 'Unknown Bank',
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
  const phoneUpper = phoneNumber.toUpperCase();

  // Check against ignored senders
  for (const ignoredSender of parsersConfig.ignoredSenders) {
    if (phoneUpper.includes(ignoredSender) || textUpper.includes(ignoredSender)) {
      return true;
    }
  }

  // Ignore OTP and verification messages
  if (textUpper.includes('OTP') || textUpper.includes('VERIFICATION') || textUpper.includes('CONFIRM')) {
    return true;
  }

  // Ignore service messages
  if (textUpper.includes('PROMOTIONAL') || textUpper.includes('ADVERTISEMENT')) {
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
