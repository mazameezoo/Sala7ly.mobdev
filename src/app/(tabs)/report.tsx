import { View, TextInput, Pressable, ScrollView, Image, KeyboardAvoidingView, Platform, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import PinPicker from '../../components/PinPicker';
import { colors, spacing, radius, font } from '../../theme';
import { HAZARD_CATEGORIES } from '../../models/report';
import { useReportForm } from '../../viewmodels/useReportForm';

export default function ReportScreen() {
  const router = useRouter();
  const vm = useReportForm(() => router.push('/confirmation'));

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>
          Photo <Text style={styles.required}>*</Text>
        </Text>
        <Pressable style={styles.photoBox} onPress={() => router.push('/camera')}>
          {vm.photoUri ? (
            <>
              <Image source={{ uri: vm.photoUri }} style={styles.photo} />
              <View style={styles.photoBadge}>
                <Ionicons name="camera-reverse-outline" size={16} color={colors.textPrimary} />
                <Text style={styles.photoBadgeText}>Change</Text>
              </View>
            </>
          ) : (
            <View style={styles.photoEmpty}>
              <Ionicons name="camera-outline" size={32} color={colors.primary} />
              <Text style={styles.photoEmptyText}>Add a photo</Text>
            </View>
          )}
        </Pressable>
        {!!vm.errors.photo && <Text style={styles.hint}>{vm.errors.photo}</Text>}

        <Text style={styles.label}>
          Category <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.chips}>
          {HAZARD_CATEGORIES.map((c) => {
            const active = vm.category === c;
            return (
              <Pressable key={c} style={[styles.chip, active && styles.chipActive]} onPress={() => vm.setCategory(c)}>
                {active && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
              </Pressable>
            );
          })}
        </View>
        {!!vm.errors.category && <Text style={styles.hint}>{vm.errors.category}</Text>}

        <Text style={styles.label}>
          Description <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Deep pothole in the right lane near the bridge"
          placeholderTextColor={colors.muted}
          value={vm.description}
          onChangeText={vm.setDescription}
          multiline
          maxLength={1000}
        />
        {!!vm.errors.description && <Text style={styles.hint}>{vm.errors.description}</Text>}

        <View style={styles.locationCard}>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={20} color={colors.primary} />
            <View style={styles.locationText}>
              <Text style={styles.locationTitle}>{vm.locationTitle}</Text>
              <Text style={styles.locationLabel}>{vm.locationLabel}</Text>
            </View>
            {vm.locating && <ActivityIndicator color={colors.primary} />}
          </View>
          <View style={styles.locationActions}>
            {!!vm.place && !vm.locating && (
              <Pressable style={styles.smallButton} onPress={vm.openPicker}>
                <Text style={styles.smallButtonText}>Adjust pin</Text>
              </Pressable>
            )}
            {!vm.locating && (
              <Pressable style={styles.smallButton} onPress={vm.locate}>
                <Text style={styles.smallButtonText}>Use my location</Text>
              </Pressable>
            )}
          </View>
          {!!vm.locationError && <Text style={styles.error}>{vm.locationError}</Text>}
        </View>

        {!!vm.error && <Text style={styles.error}>{vm.error}</Text>}

        <Pressable style={[styles.button, !vm.canSubmit && styles.buttonDisabled]} onPress={vm.submit} disabled={!vm.canSubmit}>
          <Text style={styles.buttonText}>{vm.saving ? 'Sending…' : 'Submit report'}</Text>
        </Pressable>
      </ScrollView>

      {!!vm.place && (
        <PinPicker
          visible={vm.pickerOpen}
          start={{ latitude: vm.place.latitude, longitude: vm.place.longitude }}
          onCancel={vm.closePicker}
          onConfirm={vm.adjustPin}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xl },
  label: { color: colors.text, fontSize: font.body, fontWeight: '700', marginTop: spacing.sm },
  required: { color: colors.primary, fontWeight: '700' },
  hint: { color: colors.muted, fontSize: font.small },
  photoBox: { height: 180, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  photoBadge: { position: 'absolute', right: spacing.sm, bottom: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: spacing.ms, paddingVertical: spacing.xs },
  photoBadgeText: { color: colors.textPrimary, fontSize: font.small, fontWeight: '700' },
  photoEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  photoEmptyText: { color: colors.text, fontSize: font.body, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: font.body },
  chipTextActive: { color: colors.onPrimary, fontWeight: '700' },
  input: { minHeight: 96, color: colors.text, fontSize: font.body, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, textAlignVertical: 'top' },
  locationCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.ms, marginTop: spacing.sm },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: 'transparent' },
  locationText: { flex: 1, gap: 2 },
  locationTitle: { color: colors.muted, fontSize: font.small },
  locationLabel: { color: colors.text, fontSize: font.body },
  locationActions: { flexDirection: 'row', gap: spacing.sm },
  smallButton: { minHeight: 40, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.primary, justifyContent: 'center' },
  smallButtonText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  error: { color: colors.danger, fontSize: font.small },
  button: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
});
