import { View, ScrollView, StyleSheet } from 'react-native';
import Text from '../components/AppText';
import { colors, spacing, radius, font } from '../theme';
import AnimatedBar from '../components/AnimatedBar';
import FadeInCard from '../components/FadeInCard';
import { LoadingState, EmptyState, ErrorState } from '../components/ScreenState';
import { useHotspots } from '../viewmodels/useHotspots';

export default function StatsScreen() {
  const vm = useHotspots();

  if (vm.loading) {
    return (
      <View style={styles.center}>
        <LoadingState label="Loading stats…" />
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

  if (vm.total === 0) {
    return (
      <View style={styles.center}>
        <EmptyState title="No reports yet" message="Stats appear once drivers start reporting hazards." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <View style={styles.card}>
          <Text style={styles.big}>{vm.total}</Text>
          <Text style={styles.muted}>Total reports</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.big}>{vm.topLabel}</Text>
          <Text style={styles.muted}>Top category</Text>
        </View>
      </View>

      <Text style={styles.heading}>Reports by type</Text>
      {vm.rows.map((r, i) => (
        <FadeInCard key={r.category} index={i}>
          <View style={styles.barCard}>
            <View style={styles.barHeader}>
              <Text style={styles.text}>{r.category}</Text>
              <Text style={styles.text}>{r.count}</Text>
            </View>
            <AnimatedBar ratio={r.count / vm.max} />
          </View>
        </FadeInCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  big: { color: colors.primary, fontSize: font.heading, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: font.small },
  heading: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  text: { color: colors.text, fontSize: font.body },
  barCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  barHeader: { flexDirection: 'row', justifyContent: 'space-between' },
});
