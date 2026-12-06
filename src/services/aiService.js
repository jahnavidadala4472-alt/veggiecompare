const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Requests a natural-language recommendation summary from the Express + watsonx.ai backend.
 * Falls back gracefully if the backend server is unreachable.
 */
export async function fetchAISummary({ recommendation, language = 'en', vegetableNames = {} }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/summary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recommendation,
        language,
        vegetableNames,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data && typeof data.summary === 'string' && data.summary.trim().length > 0) {
      return { summary: data.summary.trim(), source: data.source || 'server' };
    }
    throw new Error('Empty summary response');
  } catch {
    return {
      summary: buildClientFallbackSummary(recommendation, language),
      source: 'client-fallback',
    };
  }
}

function buildClientFallbackSummary(recommendation, language) {
  if (!recommendation || recommendation.isEmpty || !recommendation.recommendedShops?.length) {
    return language === 'te'
      ? 'దయచేసి మీ బుట్టలో కనీసం ఒక కూరగాయను చేర్చండి.'
      : 'Please add at least one vegetable to your basket to see a recommendation.';
  }

  const names = recommendation.recommendedShops.map((s) => s.shopName).join(' & ');
  const total = recommendation.totalCost;
  const savings = recommendation.savings;

  if (language === 'te') {
    return `${names} మీ ${recommendation.priority} ప్రాధాన్యతకు ఉత్తమ ఎంపిక. మొత్తం ఖర్చు ₹${total} కాగా, అత్యధిక ధర షాపుతో పోలిస్తే మీరు ₹${savings} ఆదా చేస్తారు.`;
  }

  return `${names} is the best match for your ${recommendation.priority.replace('_', ' ')} priority at a total cost of ₹${total}. Compared with the most expensive option in your area, you save ₹${savings}.`;
}
