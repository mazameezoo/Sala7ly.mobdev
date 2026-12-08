import { useEffect, useRef } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import StatusPill from '../../components/StatusPill';
import HazardPin from '../../components/HazardPin';
import { LoadingState, ErrorState } from '../../components/ScreenState';
import { colors, status as statusColors, spacing, radius, font } from '../../theme';
import { ReportStatus } from '../../models/report';
import { useHazardMap } from '../../viewmodels/useHazardMap';

const CAIRO = { latitude: 30.0444, longitude: 31.2357, latitudeDelta: 0.25, longitudeDelta: 0.25 };

const LEGEND: { key: ReportStatus; label: string }[] = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'verified', label: 'Verified' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'fixed', label: 'Fixed' },
];

export default function MapScreen() {
  const router = useRouter();
  const vm = useHazardMap();
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (vm.here) {
      mapRef.current?.animateToRegion({ ...vm.here, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 600);
    }
  }, [vm.here]);

  return (
    <View style={styles.screen}>
      <MapView ref={mapRef} style={StyleSheet.absoluteFill} initialRegion={CAIRO} showsUserLocation>
        {vm.reports.map((h) => (
          <Marker key={h.id} coordinate={{ latitude: h.latitude, longitude: h.longitude }} onPress={() => vm.select(h)}>
            <HazardPin category={h.category} status={h.status} />
          </Marker>
        ))}
      </MapView>

      <View style={styles.legend}>
        {LEGEND.map((item) => (
          <View key={item.key} style={styles.legendChip}>
            <View style={[styles.legendDot, { backgroundColor: statusColors[item.key] }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>

      {vm.loading && (
        <View style={styles.overlay}>
          <LoadingState label="Loading hazards…" />
        </View>
      )}

      {!vm.loading && !!vm.error && (
        <View style={styles.overlay}>
          <ErrorState message={vm.error} onRetry={vm.retry} />
        </View>
      )}

      <View style={styles.bottom}>
        {!!vm.locateError && <Text style={styles.error}>{vm.locateError}</Text>}
        <Pressable style={styles.locate} onPress={vm.locateMe} hitSlop={8} accessibilityRole="button" accessibilityLabel="Centre map on my location">
          <Ionicons name="locate" size={24} color={colors.textPrimary} />
        </Pressable>

        {vm.selected ? (
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>{vm.selected.category}</Text>
                <Text style={styles.cardSub} numberOfLines={1}>{vm.selected.location}</Text>
                <Text style={styles.cardSub}>{vm.selected.createdAt}</Text>
              </View>
              <StatusPill status={vm.selected.status} />
              <Pressable onPress={vm.clear} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close hazard card">
                <Ionicons name="close" size={22} color={colors.muted} />
              </Pressable>
            </View>
            <Pressable
              style={styles.button}
              onPress={() => router.push({ pathname: '/hazard/[id]', params: { id: vm.selected?.id ?? '' } })}
            >
              <Text style={styles.buttonText}>View details</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.hintBox}>
            <Text style={styles.hint}>Tap a pin to see the hazard</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1, gap: 2 },
  legend: { position: 'absolute', top: spacing.md, left: spacing.md, right: spacing.md, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, justifyContent: 'center' },
  legendChip: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs + 2 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: colors.text, fontSize: font.small, fontWeight: '600' },
  overlay: { position: 'absolute', top: 80, left: spacing.md, right: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md },
  bottom: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, gap: spacing.sm },
  locate: { alignSelf: 'flex-end', width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.md },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardTitle: { color: colors.text, fontSize: font.body + 2, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: font.small },
  button: { minHeight: 48, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
  hintBox: { alignSelf: 'center', backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  hint: { color: colors.text, fontSize: font.small },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'right' },
});
