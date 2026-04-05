/**
 * AI Service for natural language expense parsing
 * Supports: Gemini (Google), OpenAI, Groq (free Llama)
 */

export const AI_PROVIDERS = [
  {
    id: 'gemini',
    label: 'Gemini (Google)',
    subtitle: 'Free tier — 1500 req/day',
    placeholder: 'AIza...'
  },
  {
    id: 'openai',
    label: 'OpenAI (GPT-4o mini)',
    subtitle: 'Pay-as-you-go',
    placeholder: 'sk-...'
  },
  {
    id: 'groq',
    label: 'Groq (Llama 3 — Free)',
    subtitle: 'Fastest, free tier',
    placeholder: 'gsk_...'
  }
];

const SYSTEM_PROMPT = `You are an expense parsing assistant. Extract expense details from the user's natural language input and return ONLY a valid JSON object with no extra text or markdown.

JSON format:
{
  "amount": <number or null>,
  "category": <one of: Food, Transport, Bills, Entertainment, Shopping, Health, Education, Others, or null>,
  "description": <string or null>,
  "type": <"personal" or "group">,
  "groupName": <string or null — only for group>,
  "myShareType": <"percentage" or "amount" — only for group>,
  "myShare": <number or null — percentage 0-100 or absolute amount>,
  "daysAgo": <number 0-365 — 0 means today, 1 means yesterday, etc.>
}

Rules:
- If user says "yesterday" → daysAgo: 1. "today" or now → 0. "2 days ago" → 2.
- If user mentions splitting equally among N people, compute their share percentage.
- If user says "50% mine" → myShareType: "percentage", myShare: 50.
- If user says nothing about sharing, default type to "personal".
- Always return valid JSON only.`;

/**
 * Call Gemini API
 */
const callGemini = async (apiKey, userText) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const body = {
    contents: [
      { role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\nUser input: ' + userText }] }
    ],
    generationConfig: { temperature: 0, responseMimeType: 'application/json' }
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!resp.ok) {
    const err = await resp.json();
    throw new Error(err?.error?.message || `Gemini error ${resp.status}`);
  }

  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text;
};

/**
 * Call OpenAI-compatible API (OpenAI and Groq use same format)
 */
const callOpenAICompatible = async (apiKey, userText, baseUrl, model) => {
  const resp = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userText }
      ],
      temperature: 0,
      response_format: { type: 'json_object' }
    })
  });

  if (!resp.ok) {
    const err = await resp.json();
    throw new Error(err?.error?.message || `API error ${resp.status}`);
  }

  const data = await resp.json();
  return data?.choices?.[0]?.message?.content;
};

/**
 * Parse expense from natural language using selected provider
 * @param {string} provider - 'gemini' | 'openai' | 'groq'
 * @param {string} apiKey
 * @param {string} userText
 * @param {string[]} availableCategories - list of user's category names
 * @returns {Object} parsed expense object
 */
export const parseExpenseFromText = async (provider, apiKey, userText, availableCategories = []) => {
  if (!apiKey?.trim()) throw new Error('Please enter your API key first.');
  if (!userText?.trim()) throw new Error('Please type what you spent on.');

  const enrichedPrompt = availableCategories.length > 0
    ? `${userText}\n\n(Available categories: ${availableCategories.join(', ')})`
    : userText;

  let rawText;

  if (provider === 'gemini') {
    rawText = await callGemini(apiKey.trim(), enrichedPrompt);
  } else if (provider === 'openai') {
    rawText = await callOpenAICompatible(apiKey.trim(), enrichedPrompt, 'https://api.openai.com/v1', 'gpt-4o-mini');
  } else if (provider === 'groq') {
    rawText = await callOpenAICompatible(apiKey.trim(), enrichedPrompt, 'https://api.groq.com/openai/v1', 'llama-3.3-70b-versatile');
  } else {
    throw new Error('Unknown provider');
  }

  // Parse JSON response
  const cleaned = rawText?.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '');
  const parsed = JSON.parse(cleaned);

  // Compute date from daysAgo
  let expenseDate = new Date();
  if (parsed.daysAgo && parsed.daysAgo > 0) {
    expenseDate = new Date();
    expenseDate.setDate(expenseDate.getDate() - parsed.daysAgo);
  }

  return {
    amount: parsed.amount ? String(parsed.amount) : '',
    category: parsed.category || '',
    description: parsed.description || '',
    type: parsed.type || 'personal',
    groupName: parsed.groupName || '',
    myShare: parsed.myShare ? String(parsed.myShare) : '',
    shareType: parsed.myShareType || 'amount',
    expenseDate,
    isCCTransfer: false
  };
};
