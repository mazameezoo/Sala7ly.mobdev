import { View, Image, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { CameraView } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import { LoadingState } from '../components/ScreenState';
import { colors, spacing, radius, font } from '../theme';
import { useCameraPreview } from '../viewmodels/useCameraPreview';

export default function CameraScreen() {
  const router = useRouter();
  const vm = useCameraPreview(() => router.back());

  if (vm.loadingPermission) {
    return (
      <View style={styles.center}>
        <LoadingState label="Opening camera…" />
      </View>
    );
  }

  if (vm.photoUri) {
    return (
      <View style={styles.screen}>
        <Image source={{ uri: vm.photoUri }} style={styles.preview} resizeMode="contain" />
        <View style={styles.actions}>
          <Pressable style={styles.secondary} onPress={vm.retake}>
            <Ionicons name="refresh" size={18} color={colors.textPrimary} />
            <Text style={styles.secondaryText}>Retake</Text>
          </Pressable>
          <Pressable style={styles.primary} onPress={vm.confirmPhoto}>
            <Text style={styles.primaryText}>Use photo</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!vm.granted) {
    return (
      <View style={styles.permission}>
        <Ionicons name="camera-outline" size={56} color={colors.textPrimary} />
        <Text style={styles.title}>Camera access needed</Text>
        <Text style={styles.message}>
          {vm.blocked
            ? 'Camera access is turned off. Turn it on in Settings, or pick a photo from your gallery instead.'
            : 'Sala7ly uses the camera to photograph the hazard, so other drivers can check it. Photos are only taken when you tap the shutter.'}
        </Text>
        <Pressable style={styles.primaryWide} onPress={vm.blocked ? vm.openSettings : vm.askPermission}>
          <Text style={styles.primaryText}>{vm.blocked ? 'Open Settings' : 'Allow camera'}</Text>
        </Pressable>
        <Pressable style={styles.secondaryWide} onPress={vm.pickFromGallery}>
          <Text style={styles.secondaryText}>Choose from gallery</Text>
        </Pressable>
        {!!vm.error && <Text style={styles.error}>{vm.error}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.camera}>
        <CameraView ref={vm.cameraRef} style={StyleSheet.absoluteFill} facing="back" />
        <View style={styles.grid} pointerEvents="none">
          <View style={[styles.gridLine, styles.gridV, { left: '33.3%' }]} />
          <View style={[styles.gridLine, styles.gridV, { left: '66.6%' }]} />
          <View style={[styles.gridLine, styles.gridH, { top: '33.3%' }]} />
          <View style={[styles.gridLine, styles.gridH, { top: '66.6%' }]} />
        </View>
        <View style={styles.tip} pointerEvents="none">
          <Ionicons name="warning-outline" size={16} color={colors.textPrimary} />
          <Text style={styles.tipText}>Only shoot when you're parked</Text>
        </View>
        {!!vm.error && (
          <View style={styles.toast}>
            <Ionicons name="alert-circle-outline" size={20} color={colors.danger} />
            <Text style={styles.toastText}>{vm.error}</Text>
          </View>
        )}
      </View>
      <View style={styles.shutterBar}>
        <Pressable style={styles.sideButton} onPress={vm.pickFromGallery} hitSlop={12}>
          <Ionicons name="images-outline" size={26} color={colors.textPrimary} />
          <Text style={styles.sideText}>Gallery</Text>
        </Pressable>
        <Pressable style={styles.shutter} onPress={vm.takePhoto} disabled={vm.taking} accessibilityRole="button" accessibilityLabel="Take photo">
          {vm.taking ? <ActivityIndicator color={colors.onPrimary} /> : <View style={styles.shutterInner} />}
        </Pressable>
        <View style={styles.sideButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  camera: { flex: 1, overflow: 'hidden' },
  grid: { ...StyleSheet.absoluteFill },
  gridLine: { position: 'absolute', backgroundColor: colors.gridLine },
  gridV: { top: 0, bottom: 0, width: 1 },
  gridH: { left: 0, right: 0, height: 1 },
  tip: { position: 'absolute', top: spacing.md, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.ms, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.scrim },
  tipText: { color: colors.textPrimary, fontSize: font.small, fontWeight: '700' },
  toast: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.ms, borderRadius: radius.md, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.danger + '80' },
  toastText: { flex: 1, color: colors.textPrimary, fontSize: font.small },
  preview: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, paddingBottom: spacing.xl },
  secondary: { flex: 1, flexDirection: 'row', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  primary: { flex: 1, minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
  permission: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  message: { color: colors.muted, fontSize: font.body, textAlign: 'center' },
  primaryWide: { alignSelf: 'stretch', minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  secondaryWide: { alignSelf: 'stretch', minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center', padding: spacing.sm },
  shutterBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  sideButton: { width: 64, alignItems: 'center', gap: 2 },
  sideText: { color: colors.textPrimary, fontSize: font.small },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: colors.textPrimary, alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.primary },
});
