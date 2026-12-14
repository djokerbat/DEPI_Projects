export function distanceKm(a, b) {
  if (!a || !b || !Number.isFinite(Number(a.latitude)) || !Number.isFinite(Number(a.longitude))) return null;
  const rad = (v) => (v * Math.PI) / 180;
  const dLat = rad(Number(b.latitude) - Number(a.latitude));
  const dLon = rad(Number(b.longitude) - Number(a.longitude));
  const lat1 = rad(Number(a.latitude));
  const lat2 = rad(Number(b.latitude));
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
export const mapsUrl = (clinic) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${clinic.latitude},${clinic.longitude}`)}`;
