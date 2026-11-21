import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Coords, Report, ReportStatus, StatusUpdate } from '../models/report';
import { fetchReports } from '../services/reportService';
import { getVerifiedIds, verifyReport } from '../services/verificationService';
import { fetchStatusHistory } from '../services/statusService';
import { getCurrentUserId } from '../services/authService';
import { getCurrentCoords } from '../services/positionService';
import { distanceMeters, formatDistance } from '../services/helpers';

const ALREADY_VERIFIED = 'You already verified this hazard.';
const CHECKS_NEEDED = 3;

const stepTitles: Record<ReportStatus, string> = {
  submitted: 'Back to submitted',
  verified: 'Verified by drivers',
  in_progress: 'Crew on site',
  fixed: 'Fixed',
};

export function useHazardDetails(id: string) {
  const [hazard, setHazard] = useState<Report | null>(null);
  const [history, setHistory] = useState<StatusUpdate[]>([]);
  const [here, setHere] = useState<Coords | null>(null);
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
      const [reports, verifiedIds, userId, changes, coords] = await Promise.all([
        fetchReports(),
        getVerifiedIds().catch(() => [] as string[]),
        getCurrentUserId(),
        fetchStatusHistory(id).catch(() => [] as StatusUpdate[]),
        getCurrentCoords(),
      ]);
      const found = reports.find((r) => r.id === id) ?? null;
      setHazard(found);
      setHistory(changes);
      setHere(coords);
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

  const isSubmitted = hazard?.status === 'submitted';
  const canVerify = isSubmitted && !isOwn;
  const filled = Math.min(count, CHECKS_NEEDED);
  const remaining = CHECKS_NEEDED - filled;
  const meterLabel = isOwn || remaining === 0
    ? `${filled} of ${CHECKS_NEEDED} driver checks`
    : `${filled} of ${CHECKS_NEEDED} driver checks · ${remaining} more makes it Verified`;

  const when = hazard ? (hazard.createdAt === 'Just now' ? 'just now' : hazard.createdAt) : '';
  const distance = hazard && here ? ` · ${formatDistance(distanceMeters(here, hazard))} away` : '';
  const metaLabel = hazard ? (isOwn ? `You reported this ${when}` : `Reported ${when}${distance}`) : '';

  const timeline = hazard
    ? [
        { id: 'start', status: 'submitted' as ReportStatus, title: 'Submitted', time: hazard.createdAt },
        ...history.map((h) => ({ id: h.id, status: h.to, title: stepTitles[h.to], time: h.createdAt })),
      ]
    : [];

  return {
    hazard,
    loading,
    error,
    retry,
    isSubmitted,
    canVerify,
    isOwn,
    verified,
    saving,
    verifyError,
    verify,
    filled,
    checksNeeded: CHECKS_NEEDED,
    meterLabel,
    metaLabel,
    timeline,
  };
}
