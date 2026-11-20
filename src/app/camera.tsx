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
        <Ionicons name="camera-outline" size={56} color={colors.primary} />
        <Text style={styles.title}>Camera access needed</Text>
        <Text style={styles.message}>
          {vm.blocked
            ? 'Camera access is turned off. Turn it on in Settings, or pick a photo from your gallery instead.'
            : 'Sala7ly uses the camera to photograph the hazard, so other drivers can check it.'}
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
      <CameraView ref={vm.cameraRef} style={styles.camera} facing="back" />
      {!!vm.error && <Text style={styles.error}>{vm.error}</Text>}
      <View style={styles.shutterBar}>
        <Pressable style={styles.sideButton} onPress={vm.pickFromGallery} hitSlop={12}>
          <Ionicons name="images-outline" size={26} color={colors.textPrimary} />
          <Text style={styles.sideText}>Gallery</Text>
        </Pressable>
        <Pressable style={styles.shutter} onPress={vm.takePhoto} disabled={vm.taking}>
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
  camera: { flex: 1 },
  preview: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, paddingBottom: spacing.xl },
  secondary: { flex: 1, minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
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
