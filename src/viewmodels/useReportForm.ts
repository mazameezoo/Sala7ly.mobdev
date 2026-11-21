import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Coords, HazardCategory } from '../models/report';
import { addReport } from '../services/reportService';
import { getCurrentPlace } from '../services/locationService';
import { getStreetName } from '../services/geocodingService';
import { getDraftPhoto, setDraftPhoto } from '../services/photoDraft';
import { validateReport, isReportValid } from './reportValidation';

type PlaceState = { latitude: number; longitude: number; label: string; fromGoogle: boolean };

const CAIRO: Coords = { latitude: 30.0444, longitude: 31.2357 };

export function useReportForm(onSubmitted: (summary: string) => void) {
  const [category, setCategory] = useState<HazardCategory | null>(null);
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [place, setPlace] = useState<PlaceState | null>(null);
  const [locating, setLocating] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(async () => {
    setLocating(true);
    setLocationError(null);
    try {
      const found = await getCurrentPlace();
      setPlace({ latitude: found.latitude, longitude: found.longitude, label: found.label, fromGoogle: found.source === 'google' });
    } catch (e) {
      setLocationError(e instanceof Error ? e.message : 'Could not get your location.');
    } finally {
      setLocating(false);
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useFocusEffect(
    useCallback(() => {
      setPhotoUri(getDraftPhoto());
    }, []),
  );

  const adjustPin = async (coords: Coords) => {
    setPickerOpen(false);
    setLocating(true);
    setLocationError(null);
    try {
      const label = await getStreetName(coords.latitude, coords.longitude);
      setPlace({ latitude: coords.latitude, longitude: coords.longitude, label, fromGoogle: true });
    } catch {
      const label = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
      setPlace({ latitude: coords.latitude, longitude: coords.longitude, label, fromGoogle: false });
    } finally {
      setLocating(false);
    }
  };

  const errors = validateReport({ photoUri, category, description, hasLocation: place !== null && !locating });
  const canSubmit = isReportValid(errors) && !saving;

  const submit = async () => {
    if (!canSubmit || !place || !category || !photoUri) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await addReport({
        id: Date.now().toString(),
        category,
        description: description.trim(),
        photoUri,
        location: place.label,
        latitude: place.latitude,
        longitude: place.longitude,
        createdAt: 'Just now',
        status: 'submitted',
        verifications: 0,
      });
      setCategory(null);
      setDescription('');
      setPhotoUri(null);
      setDraftPhoto(null);
      setSaving(false);
      onSubmitted(`${saved.category} on ${saved.location}`);
    } catch (e) {
      setSaving(false);
      setError(e instanceof Error ? e.message : 'Could not send the report. Please try again.');
    }
  };

  const locationLabel = locating ? 'Finding your location…' : place?.label ?? 'Location not available';
  const descriptionCount = description.trim().length;
  const submitLabel = saving ? 'Sending…' : error ? 'Try again' : 'Submit report';
  const pickerStart: Coords = place ? { latitude: place.latitude, longitude: place.longitude } : CAIRO;
  const locationTitle = place?.fromGoogle && !locating ? 'Location · Google Maps' : 'Location';

  return {
    category,
    setCategory,
    description,
    setDescription,
    photoUri,
    place,
    locating,
    locationError,
    locationLabel,
    locationTitle,
    descriptionCount,
    submitLabel,
    pickerStart,
    locate,
    pickerOpen,
    openPicker: () => setPickerOpen(true),
    closePicker: () => setPickerOpen(false),
    adjustPin,
    errors,
    canSubmit,
    saving,
    error,
    submit,
  };
}
