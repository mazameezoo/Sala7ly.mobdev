import { View, TextInput, Pressable, ScrollView, Image, KeyboardAvoidingView, Platform, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../../components/AppText';
import PinPicker from '../../components/PinPicker';
import { colors, spacing, radius, font, touch } from '../../theme';
import { HAZARD_CATEGORIES } from '../../models/report';
import { useReportForm } from '../../viewmodels/useReportForm';

function FieldLabel({ title, state, done }: { title: string; state: string; done: boolean }) {
  return (
    <View style={styles.labelRow}>
      <Text style={styles.label}>{title}</Text>
      <Text style={[styles.labelState, done && styles.labelDone]}>{state}</Text>
    </View>
  );
}

export default function ReportScreen() {
  const router = useRouter();
  const vm = useReportForm((summary) => router.push({ pathname: '/confirmation', params: { summary } }));
  const descriptionOk = !vm.errors.description;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.form, vm.saving && styles.locked]} pointerEvents={vm.saving ? 'none' : 'auto'}>
          <View style={styles.group}>
            <FieldLabel title="Photo" state={vm.photoUri ? 'Added' : 'Required'} done={!!vm.photoUri} />
            <Pressable style={vm.photoUri ? styles.photoBox : styles.dropBox} onPress={() => router.push('/camera')} accessibilityRole="button" accessibilityLabel={vm.photoUri ? 'Change photo' : 'Add photo'}>
              {vm.photoUri ? (
                <>
                  <Image source={{ uri: vm.photoUri }} style={styles.photo} />
                  <View style={styles.badge}>
                    <Ionicons name="camera-outline" size={16} color={colors.textPrimary} />
                    <Text style={styles.badgeText}>Change</Text>
                  </View>
                </>
              ) : (
                <>
                  <Ionicons name="camera-outline" size={28} color={colors.textSecondary} />
                  <Text style={styles.dropText}>Add a photo</Text>
                </>
              )}
            </Pressable>
            {!vm.photoUri && <Text style={styles.hint}>So other drivers can check the hazard.</Text>}
          </View>

          <View style={styles.group}>
            <FieldLabel title="Category" state={vm.category ? 'Chosen' : 'Required'} done={!!vm.category} />
            <View style={styles.chips}>
              {HAZARD_CATEGORIES.map((c) => {
                const active = vm.category === c;
                return (
                  <Pressable
                    key={c}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => vm.setCategory(c)}
                    accessibilityState={{ selected: active }}
                  >
                    {active && <Ionicons name="checkmark" size={16} color={colors.background} />}
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.group}>
            <FieldLabel
              title="Description"
              state={vm.descriptionCount === 0 ? 'Required' : descriptionOk ? `${vm.descriptionCount} / 1000` : `${vm.descriptionCount} / 10`}
              done={vm.descriptionCount > 0 && descriptionOk}
            />
            <TextInput
              style={[styles.input, vm.descriptionCount > 0 && !descriptionOk && styles.inputActive]}
              placeholder="e.g. Deep pothole in the right lane"
              placeholderTextColor={colors.textDisabled}
              value={vm.description}
              onChangeText={vm.setDescription}
              multiline
              maxLength={1000}
              accessibilityLabel="Description"
            />
            {vm.descriptionCount > 0 && !descriptionOk && (
              <Text style={styles.hint}>At least 10 characters, so the crew knows what to look for.</Text>
            )}
          </View>

          <View style={[styles.locationCard, !!vm.locationError && styles.locationError]}>
            <View style={styles.locationRow}>
              <Ionicons
                name="location-outline"
                size={20}
                color={vm.locationError ? colors.danger : colors.textSecondary}
              />
              <View style={styles.locationText}>
                <Text style={styles.locationTitle}>{vm.locationTitle}</Text>
                {vm.locating ? (
                  <View style={styles.skeleton} />
                ) : (
                  <Text style={styles.locationLabel}>{vm.locationError ?? vm.locationLabel}</Text>
                )}
              </View>
              {vm.locating && <ActivityIndicator color={colors.textSecondary} />}
            </View>
            {!vm.locating && (
              <View style={styles.locationActions}>
                <Pressable style={styles.smallButton} onPress={vm.openPicker}>
                  <Text style={styles.smallButtonText}>{vm.place ? 'Adjust pin' : 'Pick on map'}</Text>
                </Pressable>
                <Pressable style={styles.smallButton} onPress={vm.locate}>
                  <Text style={styles.smallButtonText}>{vm.locationError ? 'Try again' : 'Use my location'}</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {!!vm.error && (
          <View style={styles.banner}>
            <Ionicons name="cloud-offline-outline" size={20} color={colors.danger} />
            <Text style={styles.bannerText}>{vm.error} Your report is still here.</Text>
          </View>
        )}
        <Pressable
          style={[styles.button, !vm.canSubmit && !vm.saving && styles.buttonOff]}
          onPress={vm.submit}
          disabled={!vm.canSubmit}
        >
          {vm.saving && <ActivityIndicator color={colors.onAction} />}
          <Text style={[styles.buttonText, !vm.canSubmit && !vm.saving && styles.buttonTextOff]}>{vm.submitLabel}</Text>
        </Pressable>
      </View>

      <PinPicker visible={vm.pickerOpen} start={vm.pickerStart} onCancel={vm.closePicker} onConfirm={vm.adjustPin} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.lg },
  form: { gap: spacing.md },
  locked: { opacity: 0.55 },
  group: { gap: spacing.sm },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.textPrimary, fontSize: font.small, fontWeight: '700' },
  labelState: { color: colors.textMuted, fontSize: font.small },
  labelDone: { color: colors.success },
  hint: { color: colors.textMuted, fontSize: font.small },
  dropBox: { height: 120, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderStrong, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  dropText: { color: colors.textPrimary, fontSize: font.body, fontWeight: '700' },
  photoBox: { height: 120, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
  photo: { width: '100%', height: '100%' },
  badge: { position: 'absolute', right: spacing.sm, bottom: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, height: 32, paddingHorizontal: spacing.ms, borderRadius: radius.pill, backgroundColor: colors.surface },
  badgeText: { color: colors.textPrimary, fontSize: font.small, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  chipText: { color: colors.textPrimary, fontSize: font.body },
  chipTextActive: { color: colors.background, fontWeight: '700' },
  input: { minHeight: 72, color: colors.textPrimary, fontSize: font.body, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.ms, textAlignVertical: 'top' },
  inputActive: { borderColor: colors.textMuted },
  locationCard: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.ms, gap: spacing.ms },
  locationError: { borderColor: colors.danger + '80' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.ms },
  locationText: { flex: 1, gap: 2 },
  locationTitle: { color: colors.textMuted, fontSize: font.caption, letterSpacing: 1.2, textTransform: 'uppercase' },
  locationLabel: { color: colors.textPrimary, fontSize: font.body },
  skeleton: { width: 180, height: 14, borderRadius: 7, backgroundColor: colors.surfaceRaised, marginTop: spacing.xs },
  locationActions: { flexDirection: 'row', gap: spacing.sm },
  smallButton: { minHeight: touch.min, paddingHorizontal: spacing.ms + 2, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.action, justifyContent: 'center' },
  smallButtonText: { color: colors.action, fontSize: font.small, fontWeight: '700' },
  footer: { paddingHorizontal: spacing.md, paddingVertical: spacing.ms, gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.surfaceRaised, backgroundColor: colors.background },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.ms, borderRadius: radius.md, backgroundColor: colors.danger + '1F', borderWidth: 1, borderColor: colors.danger + '66' },
  bannerText: { flex: 1, color: colors.textPrimary, fontSize: font.small },
  button: { flexDirection: 'row', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  buttonOff: { backgroundColor: colors.surfaceOverlay },
  buttonText: { color: colors.onAction, fontSize: font.body, fontWeight: '700' },
  buttonTextOff: { color: colors.textDisabled },
});
