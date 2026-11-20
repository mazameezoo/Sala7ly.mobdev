const KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;

interface AddressPart {
  longText: string;
  types: string[];
}

interface GeocodeResult {
  addressComponents?: AddressPart[];
  formattedAddress?: string;
}

export function pickPlaceName(results: GeocodeResult[]): string | null {
  const wanted = ['route', 'neighborhood', 'sublocality', 'locality'];
  for (const type of wanted) {
    for (const result of results) {
      const part = result.addressComponents?.find((c) => c.types.includes(type));
      if (part) return part.longText;
    }
  }
  return results[0]?.formattedAddress ?? null;
}

export async function getStreetName(latitude: number, longitude: number): Promise<string> {
  if (!KEY) throw new Error('Google Maps key is missing.');
  const url = `https://geocode.googleapis.com/v4/geocode/location/${latitude},${longitude}?key=${KEY}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Google Maps did not accept the request.');
  const data = await response.json();
  const name = pickPlaceName(data.results ?? []);
  if (!name) throw new Error('Google Maps returned no street name.');
  return name;
}
