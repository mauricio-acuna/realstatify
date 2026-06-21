export const buildGoogleMapsUrl = (lat: number, lng: number): string => {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
};

export const buildIdealistaFallback = (lat: number, lng: number): string => {
  const query = encodeURIComponent(`site:idealista.com alquiler vivienda cerca de ${lat},${lng}`);
  return `https://www.google.com/search?q=${query}`;
};

export const buildPortalSearchUrl = (portal: 'fotocasa' | 'habitaclia', lat: number, lng: number): string => {
  const query = encodeURIComponent(`site:${portal}.com alquiler vivienda cerca de ${lat},${lng}`);
  return `https://www.google.com/search?q=${query}`;
};
