const IAM_TOKEN_URL = 'https://iam.cloud.ibm.com/identity/token';
const REQUEST_TIMEOUT_MS = 10000;

// In-memory IAM token cache
let cachedToken = {
  accessToken: null,
  expiresAtMs: 0,
};

function isConfigured() {
  const apiKey = process.env.WATSONX_API_KEY;
  const projectId = process.env.WATSONX_PROJECT_ID;
  const url = process.env.WATSONX_URL;
  return Boolean(
    apiKey &&
      projectId &&
      url &&
      !apiKey.startsWith('your_') &&
      !projectId.startsWith('your_')
  );
}

/**
 * Fetches and caches an IBM Cloud IAM access token until 60 seconds before expiry.
 */
async function getIamAccessToken(apiKey) {
  const now = Date.now();
  if (cachedToken.accessToken && now < cachedToken.expiresAtMs - 60_000) {
    return cachedToken.accessToken;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({
      grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
      apikey: apiKey,
    });

    const response = await fetch(IAM_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: body.toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`IAM token request failed (${response.status}): ${text}`);
    }

    const data = await response.json();
    const expiresInSec = Number(data.expires_in) || 3600;
    cachedToken = {
      accessToken: data.access_token,
      expiresAtMs: Date.now() + expiresInSec * 1000,
    };
    return cachedToken.accessToken;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Builds a strict grounded prompt instructing the Granite model to use only provided numbers.
 */
function buildPrompt(recommendation, language) {
  const langName = language === 'te' ? 'Telugu (తెలుగు)' : 'English';
  const shops = recommendation.recommendedShops || [];
  const shopFacts = shops
    .map(
      (s) =>
        `- Shop: ${s.shopName} (Area: ${s.area}, Distance: ${s.distanceKm} km, Rating: ${s.rating}/5, Subtotal: ₹${s.subtotal})`
    )
    .join('\n');

  const priorityLabel = String(recommendation.priority || 'cheapest').replace('_', ' ');
  const isSplit = recommendation.recommendedType === 'split';

  return `You are a helpful local grocery assistant for VeggieCompare.
Write a short, friendly 2-3 sentence summary in ${langName} explaining why the recommended option is a good choice for the shopper.
CRITICAL RULES:
1. Use ONLY the exact shop names, prices, distances, ratings, and savings numbers provided below.
2. Do NOT invent, estimate, or alter any prices, distances, ratings, or shop names.
3. Keep the tone warm, clear, and concise (2-3 sentences max).

Verified Recommendation Data:
- User Priority: ${priorityLabel}
- Recommendation Type: ${isSplit ? '2-shop split (includes ₹' + recommendation.travelPenalty + ' travel allowance)' : 'Single shop'}
- Recommended Shop(s):
${shopFacts}
- Total Cost: ₹${recommendation.totalCost}
- Most Expensive Shop Cost in Area: ₹${recommendation.mostExpensiveCost}
- Estimated Savings: ₹${recommendation.savings}

Write the 2-3 sentence summary in ${langName} now:`;
}

/**
 * Template fallback summary in English or Telugu when watsonx.ai is unconfigured, fails, or times out.
 */
export function buildFallbackSummary(recommendation, language = 'en') {
  if (!recommendation || recommendation.isEmpty || !recommendation.recommendedShops?.length) {
    return language === 'te'
      ? 'దయచేసి మీ బుట్టలో కూరగాయలను చేర్చి సిఫార్సు పొందండి.'
      : 'Please add vegetables to your basket to get a shop recommendation.';
  }

  const shops = recommendation.recommendedShops;
  const shopNames = shops.map((s) => s.shopName).join(' & ');
  const primary = shops[0];
  const totalCost = recommendation.totalCost;
  const savings = recommendation.savings;
  const isSplit = recommendation.recommendedType === 'split';

  const priorityMapEn = {
    cheapest: 'lowest price',
    nearest: 'closest distance',
    best_rated: 'best customer rating',
    freshest: 'freshest updated prices',
    balanced: 'best overall value',
  };

  const priorityMapTe = {
    cheapest: 'తక్కువ ధర',
    nearest: 'తక్కువ దూరం',
    best_rated: 'ఉత్తమ రేటింగ్',
    freshest: 'తాజా ధరల అప్డేట్',
    balanced: 'సమతుల్య విలువ',
  };

  if (language === 'te') {
    const pText = priorityMapTe[recommendation.priority] || priorityMapTe.balanced;
    if (isSplit) {
      return `మీ ${pText} ప్రాధాన్యత కోసం ${shopNames} వద్ద విభజించి కొనడం ఉత్తమం. ₹${recommendation.travelPenalty} ప్రయాణ ఖర్చుతో కలిపి మొత్తం ₹${totalCost} అవుతుంది, దీనివల్ల మీ ప్రాంతంలోని గరిష్ట ధర కంటే ₹${savings} ఆదా అవుతుంది.`;
    }
    return `మీ ${pText} ప్రాధాన్యతకు ${primary.shopName} (${primary.distanceKm} కి.మీ దూరం, రేటింగ్ ${primary.rating}/5) ఉత్తమ ఎంపిక. మీ బుట్టకు మొత్తం ₹${totalCost} ఖర్చవుతుంది మరియు గరిష్ట ధర షాపుతో పోలిస్తే ₹${savings} ఆదా అవుతుంది.`;
  }

  const pText = priorityMapEn[recommendation.priority] || priorityMapEn.balanced;
  if (isSplit) {
    return `Splitting your basket between ${shopNames} is the smartest pick for your ${pText} priority. Even after adding ₹${recommendation.travelPenalty} for extra travel, your total comes to ₹${totalCost} — saving you ₹${savings} compared to the most expensive option in your area.`;
  }

  return `${primary.shopName} (${primary.distanceKm} km away, rated ${primary.rating}/5) is the best match for your ${pText} priority. Your full basket costs ₹${totalCost}, saving you ₹${savings} compared to the highest-priced shop in the area.`;
}

/**
 * Generates an AI summary using IBM watsonx.ai Granite, with automatic fallback on error/timeout.
 */
export async function generateSummary(recommendation, language = 'en') {
  const normalizedLang = language === 'te' ? 'te' : 'en';

  if (!isConfigured()) {
    return {
      summary: buildFallbackSummary(recommendation, normalizedLang),
      source: 'fallback',
    };
  }

  const apiKey = process.env.WATSONX_API_KEY;
  const projectId = process.env.WATSONX_PROJECT_ID;
  const baseUrl = (process.env.WATSONX_URL || 'https://us-south.ml.cloud.ibm.com').replace(/\/+$/, '');
  const modelId = process.env.WATSONX_MODEL_ID || 'ibm/granite-3-8b-instruct';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const token = await getIamAccessToken(apiKey);
    const prompt = buildPrompt(recommendation, normalizedLang);

    const response = await fetch(
      `${baseUrl}/ml/v1/text/generation?version=2024-05-31`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          model_id: modelId,
          project_id: projectId,
          input: prompt,
          parameters: {
            decoding_method: 'greedy',
            max_new_tokens: 180,
            min_new_tokens: 20,
            temperature: 0.3,
            repetition_penalty: 1.05,
          },
        }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`watsonx.ai error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const generatedText = data?.results?.[0]?.generated_text?.trim();

    if (!generatedText) {
      throw new Error('watsonx.ai returned empty generated_text');
    }

    return {
      summary: generatedText,
      source: 'watsonx',
    };
  } catch (err) {
    console.warn('[watsonx] Falling back to template summary:', err.message);
    return {
      summary: buildFallbackSummary(recommendation, normalizedLang),
      source: 'fallback',
    };
  } finally {
    clearTimeout(timeout);
  }
}
