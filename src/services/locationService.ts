import * as Location from 'expo-location';
import { getStreetName } from './geocodingService';

export interface Place {
  latitude: number;
  longitude: number;
  label: string;
  source: 'google' | 'device';
}

async function getDeviceName(latitude: number, longitude: number): Promise<string> {
  try {
    const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
    return address?.street || address?.district || address?.city || 'Unknown location';
  } catch {
    return 'Unknown location';
  }
}

export async function getCurrentPlace(): Promise<Place> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error('Location permission is needed to tag the hazard.');
  }

  let latitude = 0;
  let longitude = 0;
  try {
    const position = await Location.getCurrentPositionAsync({});
    latitude = position.coords.latitude;
    longitude = position.coords.longitude;
  } catch {
    throw new Error('Could not get your location. Check GPS and try again.');
  }

  try {
    const label = await getStreetName(latitude, longitude);
    return { latitude, longitude, label, source: 'google' };
  } catch {
    const label = await getDeviceName(latitude, longitude);
    return { latitude, longitude, label, source: 'device' };
  }
}
