import { ReactNode } from 'react';
import { View, ScrollView, Image, Pressable, Alert, StyleSheet } from 'react-native';
import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import StatusPill from '../../components/StatusPill';
import PhotoViewer from '../../components/PhotoViewer';
import { LoadingState, ErrorState } from '../../components/ScreenState';
import { colors, fonts, spacing, radius, font } from '../../theme';
import { useAdminGuard } from '../../viewmodels/useAdminGuard';
import { useAdminReport, STATUS_LABELS } from '../../viewmodels/useAdminReport';
import { usePhotoViewer } from '../../viewmodels/usePhotoViewer';

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function AdminReportScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const guard = useAdminGuard();
  const vm = useAdminReport(id, guard.isAdmin);
  const viewer = usePhotoViewer(vm.report?.photoUri);

  if (!guard.checking && !guard.isAdmin) return <Redirect href="/admin-login" />;

  const confirmDelete = () => {
    Alert.alert('Delete report?', 'This removes the report, its photo and its history. It cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => vm.remove(() => router.back()) },
    ]);
  };

  let body: ReactNode;
  if (guard.checking || vm.loading) {
    body = (
      <View style={styles.center}>
        <LoadingState label="Loading report…" />
      </View>
    );
  } else if (vm.error || !vm.report) {
    body = (
      <View style={styles.center}>
        <ErrorState message={vm.error ?? 'Hazard not found.'} onRetry={vm.retry} />
      </View>
    );
  } else {
    const report = vm.report;
    body = (
      <ScrollView contentContainerStyle={styles.content}>
        {report.photoUri ? (
          <Pressable onPress={viewer.show} accessibilityRole="button" accessibilityLabel="View full photo">
            <Image source={{ uri: report.photoUri }} style={styles.photo} />
            <View style={styles.expand}>
              <Ionicons name="expand-outline" size={18} color={colors.textPrimary} />
            </View>
          </Pressable>
        ) : (
          <View style={[styles.photo, styles.noPhoto]}>
            <Text style={styles.muted}>No photo</Text>
          </View>
        )}

        <View style={styles.titleRow}>
          <Text style={styles.title}>{report.category}</Text>
          <StatusPill status={report.status} />
        </View>

        <View style={styles.card}>
          <Info label="Location" value={report.location} />
          <Info label="Coordinates" value={`${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`} />
          <Info label="Description" value={report.description ?? 'No description'} />
          <Info label="Verifications" value={String(report.verifications)} />
          <Info label="Reported by" value={report.reporterEmail} />
          <Info label="Date" value={report.createdOn} />
        </View>

        <Text style={styles.section}>Status history</Text>
        <View style={styles.card}>
          {vm.history.length === 0 ? (
            <Text style={styles.muted}>No status changes yet.</Text>
          ) : (
            vm.history.map((h) => (
              <View key={h.id} style={styles.historyRow}>
                <Text style={styles.historyText}>{STATUS_LABELS[h.from]} → {STATUS_LABELS[h.to]}</Text>
                <Text style={styles.muted}>{h.createdAt}</Text>
              </View>
            ))
          )}
        </View>

        <Text style={styles.section}>Change status</Text>
        <View style={styles.actions}>
          {vm.nextStatuses.map((s) => (
            <Pressable key={s} style={[styles.button, vm.busy && styles.disabled]} disabled={vm.busy} onPress={() => vm.changeStatus(s)}>
              <Text style={styles.buttonText}>Mark {STATUS_LABELS[s].toLowerCase()}</Text>
            </Pressable>
          ))}
        </View>

        {vm.actionError && <Text style={styles.error}>{vm.actionError}</Text>}

        <Pressable style={[styles.delete, vm.busy && styles.disabled]} disabled={vm.busy} onPress={confirmDelete}>
          <Text style={styles.deleteText}>{vm.busy ? 'Please wait…' : 'Delete report'}</Text>
        </Pressable>

        {report.photoUri && (
          <PhotoViewer
            visible={viewer.visible}
            uri={report.photoUri}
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

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Report details',
          headerBackTitle: 'Back',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontFamily: fonts.latinBold },
        }}
      />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: colors.surface },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  expand: { position: 'absolute', right: spacing.sm, bottom: spacing.sm, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { color: colors.text, fontSize: font.title, fontWeight: '700', flex: 1 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.ms },
  info: { gap: 2 },
  infoLabel: { color: colors.muted, fontSize: font.small },
  infoValue: { color: colors.text, fontSize: font.body },
  section: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyText: { color: colors.text, fontSize: font.body },
  muted: { color: colors.muted, fontSize: font.small },
  actions: { gap: spacing.sm },
  button: { minHeight: 48, borderRadius: radius.md, borderWidth: 1, borderColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.action, fontSize: font.body, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
  delete: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.danger, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  deleteText: { color: colors.danger, fontSize: font.body, fontWeight: '700' },
});
