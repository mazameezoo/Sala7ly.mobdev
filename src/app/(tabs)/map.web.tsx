import { View, ScrollView, StyleSheet } from 'react-native';
import Text from '../../components/AppText';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, font } from '../../theme';
import StatusPill from '../../components/StatusPill';
import { LoadingState, EmptyState, ErrorState } from '../../components/ScreenState';
import { useHazardMap } from '../../viewmodels/useHazardMap';

export default function MapWebScreen() {
  const vm = useHazardMap();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.muted}>The interactive map is available in the phone app.</Text>

      {vm.loading && <LoadingState label="Loading hazards…" />}

      {!vm.loading && !!vm.error && <ErrorState message={vm.error} onRetry={vm.retry} />}

      {!vm.loading && !vm.error && vm.reports.length === 0 && (
        <EmptyState title="No hazards reported yet" message="Reports from drivers will appear here." />
      )}

      {!vm.loading && !vm.error && vm.reports.map((r) => (
        <View key={r.id} style={styles.card}>
          <Ionicons name="location" size={22} color={colors.primary} />
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{r.category}</Text>
            <Text style={styles.muted}>{r.location}</Text>
          </View>
          <StatusPill status={r.status} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  flex: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md },
  cardTitle: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: font.small },
});
