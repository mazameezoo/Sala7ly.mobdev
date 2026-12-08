import { useEffect, useRef } from 'react';
import { View, ScrollView, Pressable, RefreshControl, ActivityIndicator, Animated, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import StatusPill from '../../components/StatusPill';
import HazardPin from '../../components/HazardPin';
import { EmptyState, ErrorState } from '../../components/ScreenState';
import { colors, status, spacing, radius, font, touch } from '../../theme';
import { Report } from '../../models/report';
import { useAuthority, UNDO_MS } from '../../viewmodels/useAuthority';

const TILES = [
  { key: 'verified', label: 'Verified' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'fixed', label: 'Fixed' },
] as const;

export default function AuthorityScreen() {
  const router = useRouter();
  const vm = useAuthority();
  const timer = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!vm.lastFix) return;
    timer.setValue(1);
    Animated.timing(timer, { toValue: 0, duration: UNDO_MS, useNativeDriver: false }).start();
  }, [vm.lastFix, timer]);

  if (vm.loading) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <View style={styles.tiles}>
            {TILES.map((t) => (
              <View key={t.key} style={[styles.skeleton, styles.tileSkeleton]} />
            ))}
          </View>
          <View style={[styles.skeleton, { width: 120, height: 12 }]} />
          <View style={[styles.skeleton, styles.cardSkeleton]} />
          <View style={[styles.skeleton, styles.cardSkeleton]} />
          <View style={[styles.skeleton, styles.cardSkeleton]} />
        </View>
      </View>
    );
  }

  if (vm.error) {
    return (
      <View style={styles.center}>
        <ErrorState message={vm.error} onRetry={vm.retry} />
      </View>
    );
  }

  if (vm.denied) {
    return (
      <View style={styles.center}>
        <View style={styles.lockIcon}>
          <Ionicons name="lock-closed-outline" size={40} color={colors.textSecondary} />
        </View>
        <Text style={styles.centerTitle}>Authority accounts only</Text>
        <Text style={styles.centerText}>This queue is for road crews and admins. Ask an admin to give your account the authority role.</Text>
      </View>
    );
  }

  const actionFor = (report: Report) => {
    if (report.status === 'verified') return { label: 'Start work', run: () => vm.startWork(report) };
    if (report.status === 'in_progress') return { label: 'Mark as fixed', run: () => vm.markFixed(report) };
    return null;
  };

  const heading =
    vm.filter === 'all'
      ? `Needs action · ${vm.queueCount}`
      : `${TILES.find((t) => t.key === vm.filter)?.label} · ${vm.rows.length}`;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} tintColor={colors.textSecondary} />}
      >
        {vm.offline && (
          <Pressable style={styles.offline} onPress={vm.refresh}>
            <Ionicons name="cloud-offline-outline" size={18} color={colors.danger} />
            <Text style={styles.offlineText}>Offline · showing the last saved list</Text>
            <Text style={styles.offlineAction}>Retry</Text>
          </Pressable>
        )}

        <View style={styles.tiles}>
          {TILES.map((t) => {
            const active = vm.filter === t.key;
            return (
              <Pressable
                key={t.key}
                style={[styles.tile, active && styles.tileActive]}
                onPress={() => vm.toggleFilter(t.key)}
                accessibilityState={{ selected: active }}
              >
                <Text style={styles.tileNumber}>{vm.counts[t.key]}</Text>
                <View style={styles.tileLabelRow}>
                  <View style={[styles.tileDot, { backgroundColor: status[t.key] }]} />
                  <Text style={styles.tileLabel}>{t.label}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.section}>{heading}</Text>
          <Text style={styles.section}>{vm.filter === 'all' ? 'Oldest first' : 'Tap again for all'}</Text>
        </View>

        {!!vm.actionError && <Text style={styles.error}>{vm.actionError}</Text>}

        {vm.rows.length === 0 ? (
          vm.filter === 'all' ? (
            <View style={styles.clear}>
              <View style={styles.clearIcon}>
                <Ionicons name="shield-checkmark-outline" size={40} color={colors.success} />
              </View>
              <Text style={styles.centerTitle}>All clear</Text>
              <Text style={styles.centerText}>No verified hazards need a crew right now. Pull down to check again.</Text>
              {vm.waitingCount > 0 && (
                <Text style={styles.link} onPress={() => router.push('/hazards')}>
                  {vm.waitingCount} still waiting for driver checks
                </Text>
              )}
            </View>
          ) : (
            <EmptyState title="Nothing here" message="No reports have this status right now." />
          )
        ) : (
          vm.rows.map(({ report, meta }) => {
            const action = actionFor(report);
            const busy = vm.busyId === report.id;
            const locked = !!vm.busyId || vm.offline;
            return (
              <View key={report.id} style={styles.card}>
                <View style={styles.cardRow}>
                  <HazardPin category={report.category} status={report.status} />
                  <View style={styles.flex}>
                    <Text style={styles.cardTitle}>{report.category}</Text>
                    <Text style={styles.cardSub} numberOfLines={1}>{report.location}</Text>
                    <Text style={styles.cardMeta}>{meta}</Text>
                  </View>
                  <StatusPill status={report.status} />
                </View>
                {!!action && (
                  <Pressable
                    style={[styles.action, locked && !busy && styles.actionOff]}
                    onPress={action.run}
                    disabled={locked}
                  >
                    {busy && <ActivityIndicator color={colors.action} />}
                    <Text style={[styles.actionText, locked && !busy && styles.actionTextOff]}>
                      {vm.offline ? `${action.label} · needs internet` : action.label}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {!!vm.lastFix && (
        <View style={styles.snackbar} accessibilityLiveRegion="polite">
          <View style={styles.snackRow}>
            <Ionicons name="checkmark" size={20} color={colors.success} />
            <Text style={styles.snackText}>
              {vm.lastFix.category} on {vm.lastFix.location} marked fixed. The reporter was notified.
            </Text>
            <Pressable style={styles.undo} onPress={vm.undo} hitSlop={8}>
              <Text style={styles.undoText}>Undo</Text>
            </Pressable>
          </View>
          <Animated.View
            style={[styles.timer, { width: timer.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.ms, paddingBottom: spacing.xxl + spacing.xl },
  skeleton: { backgroundColor: colors.surfaceRaised, borderRadius: radius.sm },
  tileSkeleton: { flex: 1, height: 64, borderRadius: radius.md },
  cardSkeleton: { height: 128, borderRadius: radius.md },
  offline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.ms, borderRadius: radius.sm + 4, backgroundColor: colors.danger + '1F', borderWidth: 1, borderColor: colors.danger + '66' },
  offlineText: { flex: 1, color: colors.textPrimary, fontSize: font.small },
  offlineAction: { color: colors.textPrimary, fontSize: font.small, fontWeight: '700', textDecorationLine: 'underline' },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.ms, paddingHorizontal: spacing.xs, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.surface },
  tileActive: { borderColor: colors.textPrimary },
  tileNumber: { color: colors.textPrimary, fontSize: font.subtitle, fontWeight: '700' },
  tileLabelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  tileDot: { width: 8, height: 8, borderRadius: 4 },
  tileLabel: { color: colors.muted, fontSize: font.caption },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  section: { color: colors.muted, fontSize: font.caption, letterSpacing: 1.2, textTransform: 'uppercase' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.ms, gap: spacing.ms },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.ms },
  flex: { flex: 1, gap: 2 },
  cardTitle: { color: colors.textPrimary, fontSize: font.body, fontWeight: '700' },
  cardSub: { color: colors.textSecondary, fontSize: font.small },
  cardMeta: { color: colors.muted, fontSize: font.caption },
  action: { flexDirection: 'row', gap: spacing.sm, minHeight: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  actionOff: { borderColor: colors.border },
  actionText: { color: colors.action, fontSize: font.body, fontWeight: '700' },
  actionTextOff: { color: colors.textDisabled },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
  clear: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
  clearIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.success + '1F', borderWidth: 1, borderColor: colors.success + '66' },
  lockIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  centerTitle: { color: colors.textPrimary, fontSize: font.subtitle, fontWeight: '700', textAlign: 'center' },
  centerText: { color: colors.textSecondary, fontSize: font.body, textAlign: 'center' },
  link: { color: colors.textSecondary, fontSize: font.small, textDecorationLine: 'underline' },
  snackbar: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, backgroundColor: colors.surfaceOverlay, borderRadius: radius.md, overflow: 'hidden' },
  snackRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.ms, paddingVertical: spacing.ms, paddingLeft: spacing.md, paddingRight: spacing.ms },
  snackText: { flex: 1, color: colors.textPrimary, fontSize: font.small },
  undo: { minHeight: touch.min, paddingHorizontal: spacing.ms, borderRadius: radius.sm + 4, borderWidth: 1, borderColor: colors.action, justifyContent: 'center' },
  undoText: { color: colors.action, fontSize: font.small, fontWeight: '700' },
  timer: { height: 3, backgroundColor: colors.textPrimary },
});
