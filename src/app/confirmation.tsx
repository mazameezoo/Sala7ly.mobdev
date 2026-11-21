import { View, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import StatusPill from '../components/StatusPill';
import { colors, spacing, radius, font } from '../theme';

export default function ConfirmationScreen() {
  const router = useRouter();
  const { summary } = useLocalSearchParams<{ summary?: string }>();

  return (
    <View style={styles.screen}>
      <View style={styles.body}>
        <View style={styles.icon}>
          <Ionicons name="checkmark" size={48} color={colors.success} />
        </View>
        <Text style={styles.title}>Report sent</Text>
        <Text style={styles.sub}>
          {summary ? `${summary}. ` : ''}Other drivers can now verify it, and we'll notify you when its status changes.
        </Text>
        <StatusPill status="submitted" />
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.button} onPress={() => router.replace('/my-reports')}>
          <Text style={styles.buttonText}>View my reports</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.secondary]} onPress={() => router.replace('/report')}>
          <Text style={styles.secondaryText}>Report another</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  icon: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.success + '26', alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: font.title, fontWeight: '700' },
  sub: { color: colors.textSecondary, fontSize: font.body, textAlign: 'center' },
  footer: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  button: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.onAction, fontSize: font.body, fontWeight: '700' },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  secondaryText: { color: colors.textPrimary, fontSize: font.body, fontWeight: '700' },
});
