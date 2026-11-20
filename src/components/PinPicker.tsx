import { useState } from 'react';
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import MapView, { Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import { colors, spacing, radius, font } from '../theme';
import { Coords } from '../models/report';

interface Props {
  visible: boolean;
  start: Coords;
  onCancel: () => void;
  onConfirm: (coords: Coords) => void;
}

export default function PinPicker({ visible, start, onCancel, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const [center, setCenter] = useState<Coords>(start);

  const handleRegion = (region: Region) => setCenter({ latitude: region.latitude, longitude: region.longitude });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel} onShow={() => setCenter(start)}>
      <View style={styles.screen}>
        <MapView
          style={StyleSheet.absoluteFill}
          initialRegion={{ latitude: start.latitude, longitude: start.longitude, latitudeDelta: 0.004, longitudeDelta: 0.004 }}
          onRegionChangeComplete={handleRegion}
          showsUserLocation
        />
        <View style={styles.pinWrap} pointerEvents="none">
          <Ionicons name="location" size={44} color={colors.primary} />
        </View>
        <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
          <Text style={styles.hint}>Move the map so the pin sits on the hazard</Text>
        </View>
        <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.md }]}>
          <Pressable style={styles.secondary} onPress={onCancel}>
            <Text style={styles.secondaryText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.primary} onPress={() => onConfirm(center)}>
            <Text style={styles.primaryText}>Use this spot</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pinWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingBottom: 44 },
  top: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: spacing.md, alignItems: 'center' },
  hint: { color: colors.text, fontSize: font.small, fontWeight: '700', backgroundColor: colors.surface, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, overflow: 'hidden' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.md, backgroundColor: colors.background },
  secondary: { flex: 1, minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  primary: { flex: 2, minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
});
