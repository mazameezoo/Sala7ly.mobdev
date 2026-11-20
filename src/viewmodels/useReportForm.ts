import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { HazardCategory } from '../models/report';
import { addReport } from '../services/reportService';
import { getCurrentPlace, Place } from '../services/locationService';
import { getDraftPhoto, setDraftPhoto } from '../services/photoDraft';

export function useReportForm(onSent: () => void) {
  const [category, setCategory] = useState<HazardCategory | null>(null);
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [locating, setLocating] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = () => {
    setLocating(true);
    getCurrentPlace()
      .then((found) => {
        setPlace(found);
        setError(null);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLocating(false));
  };

  useEffect(() => {
    locate();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setPhotoUri(getDraftPhoto());
    }, []),
  );

  const locationLabel = locating
    ? 'Finding your location…'
    : place
      ? place.label
      : 'Location not available';

  const locationTitle = place?.source === 'google' ? 'Location · Google Maps' : 'Location';

  const submit = async () => {
    if (!category) {
      setError('Choose a hazard category.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Describe the hazard in at least 10 characters.');
      return;
    }
    if (!place) {
      setError('Your location is not ready yet. Check GPS and try again.');
      return;
    }
    setSaving(true);
    try {
      await addReport({
        id: Date.now().toString(),
        category,
        description: description.trim(),
        photoUri: photoUri ?? undefined,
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
      setError(null);
      onSent();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the report.');
    } finally {
      setSaving(false);
    }
  };

  return {
    category, setCategory,
    description, setDescription,
    photoUri, error, submit,
    locationLabel, locationTitle, locate, saving,
  };
}
