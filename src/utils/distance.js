const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Computes straight-line distance in kilometers between two coordinates using Haversine.
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number'
  ) {
    return 0;
  }

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

export function formatMinutesAgo(minutesAgo, lang = 'en') {
  if (minutesAgo < 60) {
    return lang === 'te' ? `${minutesAgo} ని. క్రితం` : `${minutesAgo}m ago`;
  }
  const hrs = Math.round(minutesAgo / 60);
  return lang === 'te' ? `${hrs} గం. క్రితం` : `${hrs}h ago`;
}
