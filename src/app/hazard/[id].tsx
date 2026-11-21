import { ReactNode } from 'react';
import { View, ScrollView, Image, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import StatusPill from '../../components/StatusPill';
import PhotoViewer from '../../components/PhotoViewer';
import { EmptyState, ErrorState } from '../../components/ScreenState';
import { colors, status, spacing, radius, font } from '../../theme';
import { ReportStatus } from '../../models/report';
import { useHazardDetails } from '../../viewmodels/useHazardDetails';
import { usePhotoViewer } from '../../viewmodels/usePhotoViewer';

const footerHints: Record<ReportStatus, string> = {
  submitted: '',
  verified: 'Verified by drivers. The road crew has been told.',
  in_progress: "A crew is working on it. We'll tell the reporter when it's fixed.",
  fixed: 'Fixed. Thanks to everyone who reported and checked it.',
};

export default function HazardDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useHazardDetails(String(id));
  const viewer = usePhotoViewer(vm.hazard?.photoUri);

  if (vm.loading) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <View style={[styles.skeleton, styles.photo]} />
          <View style={styles.titleRow}>
            <View style={[styles.skeleton, { width: 160, height: 32 }]} />
            <View style={[styles.skeleton, { width: 100, height: 30, borderRadius: radius.pill }]} />
          </View>
          <View style={[styles.skeleton, { width: 200, height: 14 }]} />
          <View style={[styles.skeleton, { height: 128, borderRadius: radius.md }]} />
          <View style={[styles.skeleton, { height: 96, borderRadius: radius.md }]} />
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

  if (!vm.hazard) {
    return (
      <View style={styles.center}>
        <EmptyState title="Hazard not found" message="It may have been fixed and removed by an admin." />
        <Pressable style={[styles.secondary, styles.centerButton]} onPress={() => router.back()}>
          <Text style={styles.secondaryText}>Back to the map</Text>
        </Pressable>
      </View>
    );
  }

  const hazard = vm.hazard;
  let footer: ReactNode = null;
  if (vm.canVerify) {
    footer = vm.verified ? (
      <View style={[styles.button, styles.receipt]}>
        <Ionicons name="checkmark" size={18} color={colors.success} />
        <Text style={styles.receiptText}>You verified this</Text>
      </View>
    ) : (
      <Pressable style={styles.button} onPress={vm.verify} disabled={vm.saving}>
        {vm.saving && <ActivityIndicator color={colors.onAction} />}
        <Text style={styles.buttonText}>{vm.saving ? 'Verifying…' : 'Verify this hazard'}</Text>
      </Pressable>
    );
  } else if (vm.isOwn && vm.isSubmitted) {
    footer = (
      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={20} color={colors.textSecondary} />
        <Text style={styles.noteText}>You reported this hazard, so other drivers verify it. We'll notify you when it changes.</Text>
      </View>
    );
  } else if (!vm.isSubmitted) {
    footer = <Text style={styles.hint}>{footerHints[hazard.status]}</Text>;
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {!!hazard.photoUri && (
          <Pressable onPress={viewer.show} accessibilityLabel="View full photo">
            <Image source={{ uri: hazard.photoUri }} style={styles.photo} />
            <View style={styles.expand}>
              <Ionicons name="expand-outline" size={18} color={colors.textPrimary} />
            </View>
          </Pressable>
        )}

        <View style={styles.titleRow}>
          <Text style={styles.title}>{hazard.category}</Text>
          <StatusPill status={hazard.status} />
        </View>
        <Text style={styles.meta}>{vm.metaLabel}</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={20} color={colors.textMuted} />
            <Text style={styles.text}>{hazard.location}</Text>
          </View>
          {!!hazard.description && (
            <View style={styles.row}>
              <Ionicons name="document-text-outline" size={20} color={colors.textMuted} />
              <Text style={styles.text}>{hazard.description}</Text>
            </View>
          )}

          {vm.isSubmitted ? (
            <View style={styles.meter}>
              <View style={styles.segments}>
                {Array.from({ length: vm.checksNeeded }, (_, i) => (
                  <View key={i} style={[styles.segment, i < vm.filled && styles.segmentOn]} />
                ))}
              </View>
              <Text style={styles.meterText}>{vm.meterLabel}</Text>
            </View>
          ) : (
            <View>
              {vm.timeline.map((step, index) => (
                <View key={step.id}>
                  {index > 0 && <View style={[styles.line, { backgroundColor: status[step.status] }]} />}
                  <View style={styles.step}>
                    <View style={[styles.dot, { backgroundColor: status[step.status] }]}>
                      <Ionicons name="checkmark" size={12} color={colors.background} />
                    </View>
                    <View>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepTime}>{step.time}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.mapBox} pointerEvents="none">
          <MapView
            style={styles.map}
            initialRegion={{ latitude: hazard.latitude, longitude: hazard.longitude, latitudeDelta: 0.005, longitudeDelta: 0.005 }}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
          >
            <Marker coordinate={{ latitude: hazard.latitude, longitude: hazard.longitude }} pinColor={status[hazard.status]} />
          </MapView>
        </View>

        {!!hazard.photoUri && (
          <PhotoViewer
            visible={viewer.visible}
            uri={hazard.photoUri}
            saving={viewer.saving}
            message={viewer.message}
            failed={viewer.failed}
            onClose={viewer.hide}
            onSave={viewer.save}
          />
        )}
      </ScrollView>

      {(!!footer || !!vm.verifyError) && (
        <View style={styles.footer}>
          {!!vm.verifyError && <Text style={styles.error}>{vm.verifyError}</Text>}
          {footer}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.ms, paddingBottom: spacing.xl },
  skeleton: { backgroundColor: colors.surfaceRaised, borderRadius: radius.sm },
  photo: { width: '100%', height: 168, borderRadius: radius.md, backgroundColor: colors.surface },
  expand: { position: 'absolute', right: spacing.sm, bottom: spacing.sm, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { flex: 1, color: colors.text, fontSize: font.title, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: font.small, marginTop: -spacing.xs },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.ms },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  text: { flex: 1, color: colors.text, fontSize: font.body },
  meter: { gap: spacing.xs + 2 },
  segments: { flexDirection: 'row', gap: spacing.xs },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.border },
  segmentOn: { backgroundColor: colors.textPrimary },
  meterText: { color: colors.muted, fontSize: font.small },
  line: { width: 2, height: 14, marginLeft: 9 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  dot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  stepTitle: { color: colors.text, fontSize: font.small },
  stepTime: { color: colors.muted, fontSize: font.caption },
  mapBox: { height: 96, borderRadius: radius.md, overflow: 'hidden' },
  map: { flex: 1 },
  footer: { paddingHorizontal: spacing.md, paddingTop: spacing.ms, paddingBottom: spacing.xl, gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.surfaceRaised },
  button: { flexDirection: 'row', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.onAction, fontSize: font.body, fontWeight: '700' },
  receipt: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border },
  receiptText: { color: colors.textPrimary, fontSize: font.body, fontWeight: '700' },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', padding: spacing.ms, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  noteText: { flex: 1, color: colors.textSecondary, fontSize: font.small },
  hint: { color: colors.muted, fontSize: font.small, textAlign: 'center' },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
  secondary: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  secondaryText: { color: colors.textPrimary, fontSize: font.body, fontWeight: '700' },
  centerButton: { alignSelf: 'center' },
});
