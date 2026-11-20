import { Modal, View, Image, Pressable, ScrollView, ActivityIndicator, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import { colors, spacing, radius, font } from '../theme';

interface Props {
  visible: boolean;
  uri: string;
  saving: boolean;
  message: string | null;
  failed: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function PhotoViewer({ visible, uri, saving, message, failed, onClose, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={[styles.screen, { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} hitSlop={12} style={styles.close}>
            <Ionicons name="close" size={22} color={colors.textPrimary} />
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.zoom}
          contentContainerStyle={styles.zoomContent}
          maximumZoomScale={3}
          minimumZoomScale={1}
          centerContent
        >
          <Image source={{ uri }} style={{ width, height: height * 0.7 }} resizeMode="contain" />
        </ScrollView>

        {message && <Text style={[styles.message, failed && styles.error]}>{message}</Text>}

        <Pressable style={[styles.button, saving && styles.disabled]} onPress={onSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <>
              <Ionicons name="download-outline" size={20} color={colors.onPrimary} />
              <Text style={styles.buttonText}>Save to Photos</Text>
            </>
          )}
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.md, gap: spacing.md },
  topBar: { flexDirection: 'row', justifyContent: 'flex-start' },
  close: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, height: 44, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.surface },
  closeText: { color: colors.textPrimary, fontSize: font.body, fontWeight: '700' },
  zoom: { flex: 1 },
  zoomContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  message: { color: colors.success, fontSize: font.small, textAlign: 'center' },
  error: { color: colors.danger },
  button: { flexDirection: 'row', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.6 },
  buttonText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
});
