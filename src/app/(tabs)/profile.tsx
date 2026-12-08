import { View, Pressable, Switch, StyleSheet } from 'react-native';
import Text from '../../components/AppText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, font } from '../../theme';
import { LoadingState, ErrorState } from '../../components/ScreenState';
import { useProfile } from '../../viewmodels/useProfile';
import { useSignOut } from '../../viewmodels/useSignOut';
import { useRole } from '../../viewmodels/useRole';

export default function ProfileScreen() {
  const router = useRouter();
  const vm = useProfile();
  const session = useSignOut(() => router.replace('/login'));
  const { role, isStaff } = useRole();

  return (
    <View style={styles.screen}>
      {vm.loading ? (
        <LoadingState label="Loading profile…" />
      ) : vm.error ? (
        <ErrorState message={vm.error} onRetry={vm.retry} />
      ) : (
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={36} color={colors.textPrimary} />
          </View>
          <Text style={styles.name}>{vm.name}</Text>
          <Text style={styles.muted}>{vm.email}</Text>
        </View>
      )}

      {isStaff && (
        <Pressable style={styles.row} onPress={() => router.push('/my-reports')}>
          <Ionicons name="list-outline" size={22} color={colors.textSecondary} />
          <Text style={styles.rowText}>My reports</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      )}

      {role === 'admin' && (
        <Pressable style={styles.row} onPress={() => router.push('/admin')} accessibilityRole="button">
          <Ionicons name="shield-outline" size={22} color={colors.textSecondary} />
          <Text style={styles.rowText}>Admin dashboard</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      )}

      <Pressable style={styles.row} onPress={() => router.push('/notifications')}>
        <Ionicons name="notifications-outline" size={22} color={colors.textSecondary} />
        <Text style={styles.rowText}>Notifications</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      <Pressable style={styles.row} onPress={() => router.push('/stats')}>
        <Ionicons name="bar-chart-outline" size={22} color={colors.textSecondary} />
        <Text style={styles.rowText}>Hotspot stats</Text>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      <View style={styles.row}>
        <Ionicons name="alarm-outline" size={22} color={colors.textSecondary} />
        <Text style={styles.rowText}>Nearby hazard alerts</Text>
        <Switch
          value={vm.alertsOn}
          onValueChange={vm.setAlertsOn}
          disabled={vm.loading || !!vm.error}
          trackColor={{ true: colors.success, false: colors.border }}
        />
      </View>
      {!!vm.saveError && <Text style={styles.error}>{vm.saveError}</Text>}

      {!!session.error && <Text style={styles.error}>{session.error}</Text>}

      <Pressable style={styles.signOut} onPress={session.signOut} disabled={session.signingOut}>
        <Text style={styles.signOutText}>{session.signingOut ? 'Signing out…' : 'Sign out'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.md, gap: spacing.md },
  header: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontSize: font.title, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: font.small },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, minHeight: 56 },
  rowText: { flex: 1, color: colors.text, fontSize: font.body },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
  signOut: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.danger, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md },
  signOutText: { color: colors.danger, fontSize: font.body, fontWeight: '700' },
});
