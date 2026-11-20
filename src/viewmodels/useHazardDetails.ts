import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { fetchReports } from '../services/reportService';
import { getVerifiedIds, verifyReport } from '../services/verificationService';
import { getCurrentUserId } from '../services/authService';
import { Report } from '../models/report';

const ALREADY_VERIFIED = 'You already verified this hazard.';

export function useHazardDetails(id: string) {
  const [hazard, setHazard] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const [verified, setVerified] = useState(false);
  const [isOwn, setIsOwn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [reports, verifiedIds, userId] = await Promise.all([
        fetchReports(),
        getVerifiedIds().catch(() => [] as string[]),
        getCurrentUserId(),
      ]);
      const found = reports.find((r) => r.id === id) ?? null;
      setHazard(found);
      setCount(found?.verifications ?? 0);
      setVerified(verifiedIds.includes(id));
      setIsOwn(found !== null && found.userId === userId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this hazard.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const verify = async () => {
    if (saving || verified) return;
    setSaving(true);
    setVerifyError(null);
    try {
      const next = await verifyReport(id);
      setCount(next);
      setVerified(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not verify this hazard.';
      if (message === ALREADY_VERIFIED) {
        setVerified(true);
      } else {
        setVerifyError(message);
      }
    } finally {
      setSaving(false);
    }
  };

  const retry = () => {
    setLoading(true);
    load();
  };

  const canVerify = hazard?.status === 'submitted' && !isOwn;
  const countLabel = `${count} ${count === 1 ? 'driver' : 'drivers'} verified this`;
  const reportedLabel = hazard
    ? hazard.createdAt === 'Just now'
      ? 'Reported just now'
      : `Reported ${hazard.createdAt}`
    : '';

  return { hazard, loading, error, retry, countLabel, reportedLabel, verified, canVerify, isOwn, saving, verifyError, verify };
}
