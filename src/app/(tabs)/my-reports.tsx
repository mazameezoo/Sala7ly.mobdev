import { View, ScrollView, Pressable, RefreshControl, StyleSheet } from 'react-native';
import Text from '../../components/AppText';
import { useRouter } from 'expo-router';
import { colors, status as statusColors, spacing, radius, font } from '../../theme';
import ProgressRing from '../../components/ProgressRing';
import StatusPill from '../../components/StatusPill';
import { LoadingState, EmptyState, ErrorState } from '../../components/ScreenState';
import { ReportStatus } from '../../models/report';
import { plural } from '../../services/helpers';
import { useMyReports } from '../../viewmodels/useMyReports';

const TILES: { key: ReportStatus; label: string }[] = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'verified', label: 'Verified' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'fixed', label: 'Fixed' },
];

export default function MyReportsScreen() {
  const vm = useMyReports();
  const router = useRouter();

  if (vm.loading) {
    return (
      <View style={styles.center}>
        <LoadingState label="Loading your reports…" />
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

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} tintColor={colors.accent} />}
    >

      {vm.total === 0 ? (
        <EmptyState title="You haven't reported anything yet" message="Hazards you report appear here so you can follow them." />
      ) : (
        <>
          <View style={styles.ringCard}>
            <ProgressRing progress={vm.fixedRatio} value={`${vm.counts.fixed}/${vm.total}`} label="Reports fixed" />
          </View>

          <View style={styles.statRow}>
            {TILES.map((t) => {
              const active = vm.filter === t.key;
              return (
                <Pressable key={t.key} style={[styles.stat, active && styles.statActive]} onPress={() => vm.toggleFilter(t.key)}>
                  <Text style={[styles.statNumber, { color: statusColors[t.key] }]}>{vm.counts[t.key]}</Text>
                  <Text style={styles.statLabel}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.hint}>{vm.filter === 'all' ? 'Tap a number to filter' : 'Tap it again to show all'}</Text>

          {vm.reports.length === 0 ? (
            <EmptyState title="Nothing here" message="None of your reports has this status." />
          ) : (
            vm.reports.map((r) => (
              <Pressable
                key={r.id}
                style={styles.card}
                onPress={() => router.push({ pathname: '/report/[id]', params: { id: r.id } })}
              >
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{r.category}</Text>
                  <Text style={styles.cardSub} numberOfLines={1}>{r.location} · {r.createdAt}</Text>
                  <Text style={styles.cardSub}>{plural(r.verifications, 'verification')}</Text>
                </View>
                <StatusPill status={r.status} />
              </Pressable>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  flex: { flex: 1, gap: 2 },
  title: { fontSize: font.title, fontWeight: '700', color: colors.text },
  ringCard: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: spacing.lg },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.xs, alignItems: 'center', borderWidth: 2, borderColor: colors.surface },
  statActive: { borderColor: colors.textPrimary },
  statNumber: { fontSize: font.subtitle, fontWeight: '700' },
  statLabel: { color: colors.muted, fontSize: font.caption, marginTop: 2, textAlign: 'center' },
  hint: { color: colors.muted, fontSize: font.small, textAlign: 'center', marginTop: -spacing.sm },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md },
  cardTitle: { color: colors.text, fontSize: font.body + 2, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: font.small },
});
