import { ReactNode } from 'react';
import { View, ScrollView, Image, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import StatusPill from '../../components/StatusPill';
import PhotoViewer from '../../components/PhotoViewer';
import { LoadingState, EmptyState, ErrorState } from '../../components/ScreenState';
import { colors, status, spacing, radius, font } from '../../theme';
import { useHazardDetails } from '../../viewmodels/useHazardDetails';
import { usePhotoViewer } from '../../viewmodels/usePhotoViewer';

export default function HazardDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useHazardDetails(String(id));
  const viewer = usePhotoViewer(vm.hazard?.photoUri);

  let body: ReactNode;
  if (vm.loading) {
    body = (
      <View style={styles.center}>
        <LoadingState label="Loading hazard…" />
      </View>
    );
  } else if (vm.error) {
    body = (
      <View style={styles.center}>
        <ErrorState message={vm.error} onRetry={vm.retry} />
      </View>
    );
  } else if (!vm.hazard) {
    body = (
      <View style={styles.center}>
        <EmptyState title="Hazard not found" message="It may have been removed by an admin." />
      </View>
    );
  } else {
    const hazard = vm.hazard;
    body = (
      <ScrollView contentContainerStyle={styles.content}>
        {!!hazard.photoUri && (
          <Pressable onPress={viewer.show}>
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
        <Text style={styles.muted}>{vm.reportedLabel}</Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={20} color={colors.primary} />
            <Text style={styles.text}>{hazard.location}</Text>
          </View>
          {!!hazard.description && (
            <View style={styles.row}>
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              <Text style={styles.text}>{hazard.description}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Ionicons name="people-outline" size={20} color={colors.primary} />
            <Text style={styles.text}>{vm.countLabel}</Text>
          </View>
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

        {vm.isOwn && <Text style={styles.note}>You reported this hazard, so other drivers verify it.</Text>}

        {vm.canVerify && (
          <Pressable
            style={[styles.button, (vm.verified || vm.saving) && styles.disabled]}
            onPress={vm.verify}
            disabled={vm.verified || vm.saving}
          >
            {vm.saving ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={styles.buttonText}>{vm.verified ? 'You verified this ✓' : 'Verify this hazard'}</Text>
            )}
          </Pressable>
        )}

        {!!vm.verifyError && <Text style={styles.error}>{vm.verifyError}</Text>}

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
    );
  }

  return <View style={styles.screen}>{body}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center' },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: colors.surface },
  expand: { position: 'absolute', right: spacing.sm, bottom: spacing.sm, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { flex: 1, color: colors.text, fontSize: font.title, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: font.small, marginTop: -spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  text: { flex: 1, color: colors.text, fontSize: font.body },
  mapBox: { height: 160, borderRadius: radius.md, overflow: 'hidden' },
  map: { flex: 1 },
  note: { color: colors.muted, fontSize: font.small, textAlign: 'center' },
  button: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
});
