import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Coords, Report } from '../models/report';
import { fetchReports } from '../services/reportService';
import { getCurrentCoords } from '../services/positionService';

export function useHazardMap() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [here, setHere] = useState<Coords | null>(null);
  const [locateError, setLocateError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setReports(await fetchReports());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load hazards on the map.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const locateMe = async () => {
    setLocateError(null);
    const coords = await getCurrentCoords();
    if (coords) {
      setHere({ latitude: coords.latitude, longitude: coords.longitude });
    } else {
      setLocateError('Turn on location access to see where you are.');
    }
  };

  const retry = () => {
    setLoading(true);
    load();
  };

  return {
    reports,
    selected,
    select: (report: Report) => setSelected(report),
    clear: () => setSelected(null),
    loading,
    error,
    retry,
    here,
    locateMe,
    locateError,
  };
}
