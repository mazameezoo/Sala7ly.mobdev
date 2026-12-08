import { ReactNode } from 'react';
import { View, FlatList, Image, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { Redirect, Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import StatusPill from '../components/StatusPill';
import { LoadingState, EmptyState, ErrorState } from '../components/ScreenState';
import { colors, fonts, spacing, radius, font, touch } from '../theme';
import { useAdminGuard } from '../viewmodels/useAdminGuard';
import { useAdminDashboard, ADMIN_TABS, STATUS_FILTERS } from '../viewmodels/useAdminDashboard';
import { useSignOut } from '../viewmodels/useSignOut';
import { AdminReport, AdminUser } from '../models/admin';

export default function AdminScreen() {
  const router = useRouter();
  const guard = useAdminGuard();
  const vm = useAdminDashboard(guard.isAdmin);
  const session = useSignOut(() => router.replace('/admin-login'));

  if (guard.checking) {
    return (
      <View style={styles.center}>
        <LoadingState label="Checking admin access…" />
      </View>
    );
  }

  if (!guard.isAdmin) return <Redirect href="/admin-login" />;

  const header = (
    <View style={styles.headerArea}>
      {session.error && <Text style={styles.error}>{session.error}</Text>}
      <View style={styles.cards}>
        {vm.cards.map((card) => (
          <View key={card.label} style={styles.card}>
            <Text style={styles.cardValue}>{card.value}</Text>
            <Text style={styles.cardLabel}>{card.label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.toggle}>
        {ADMIN_TABS.map((t) => (
          <Pressable key={t.key} style={[styles.toggleItem, vm.tab === t.key && styles.toggleActive]} onPress={() => vm.setTab(t.key)}>
            <Text style={[styles.toggleText, vm.tab === t.key && styles.toggleTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
      {vm.tab === 'reports' && (
        <View style={styles.filters}>
          {STATUS_FILTERS.map((f) => (
            <Pressable key={f.key} style={[styles.chip, vm.filter === f.key && styles.chipActive]} onPress={() => vm.setFilter(f.key)}>
              <Text style={[styles.chipText, vm.filter === f.key && styles.chipTextActive]}>{f.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );

  const refresh = <RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} tintColor={colors.accent} />;

  const renderReport = (item: AdminReport) => (
    <Pressable style={styles.row} onPress={() => router.push(`/admin-report/${item.id}`)}>
      {item.photoUri ? (
        <Image source={{ uri: item.photoUri }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.noPhoto]}>
          <Ionicons name="image-outline" size={22} color={colors.muted} />
        </View>
      )}
      <View style={styles.flex}>
        <Text style={styles.rowTitle}>{item.category}</Text>
        <Text style={styles.rowSub} numberOfLines={1}>{item.location}</Text>
        <Text style={styles.rowSub} numberOfLines={1}>{item.reporterEmail} · {item.createdAt}</Text>
      </View>
      <StatusPill status={item.status} />
    </Pressable>
  );

  const renderUser = (item: AdminUser) => (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={20} color={colors.onPrimary} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.rowTitle}>{item.name}</Text>
        <Text style={styles.rowSub} numberOfLines={1}>{item.email}</Text>
        <Text style={styles.rowSub}>{item.reportCount} reports · joined {item.joined}</Text>
      </View>
      <Text style={styles.role}>{item.role}</Text>
    </View>
  );

  let body: ReactNode;
  if (vm.loading) {
    body = (
      <View style={styles.center}>
        <LoadingState label="Loading dashboard…" />
      </View>
    );
  } else if (vm.error) {
    body = (
      <View style={styles.center}>
        <ErrorState message={vm.error} onRetry={vm.retry} />
      </View>
    );
  } else if (vm.tab === 'reports') {
    body = (
      <FlatList
        data={vm.reports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => renderReport(item)}
        ListHeaderComponent={header}
        ListEmptyComponent={<EmptyState title="No reports" message="No reports match this filter yet." />}
        refreshControl={refresh}
        contentContainerStyle={styles.content}
      />
    );
  } else {
    body = (
      <FlatList
        data={vm.users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => renderUser(item)}
        ListHeaderComponent={header}
        ListEmptyComponent={<EmptyState title="No users" message="Nobody has registered yet." />}
        refreshControl={refresh}
        contentContainerStyle={styles.content}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Admin dashboard',
          headerBackVisible: false,
          gestureEnabled: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontFamily: fonts.latinBold },
          headerRight: () => (
            <Pressable onPress={session.signOut} disabled={session.signingOut} hitSlop={12}>
              <Text style={styles.signOutText}>{session.signingOut ? 'Signing out…' : 'Sign out'}</Text>
            </Pressable>
          ),
        }}
      />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xl },
  headerArea: { gap: spacing.md, marginBottom: spacing.sm },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: { flexGrow: 1, minWidth: '30%', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', gap: spacing.xs },
  cardValue: { color: colors.textPrimary, fontSize: font.heading + 4, fontWeight: '700' },
  cardLabel: { color: colors.muted, fontSize: font.small },
  toggle: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 4 },
  toggleItem: { flex: 1, minHeight: touch.min, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  toggleActive: { backgroundColor: colors.surfaceRaised },
  toggleText: { color: colors.muted, fontSize: font.body, fontWeight: '600' },
  toggleTextActive: { color: colors.text },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  chipText: { color: colors.muted, fontSize: font.small, fontWeight: '600' },
  chipTextActive: { color: colors.background },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.ms },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  rowTitle: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  rowSub: { color: colors.muted, fontSize: font.small },
  role: { color: colors.textSecondary, fontSize: font.small, fontWeight: '700', textTransform: 'capitalize' },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
  signOutText: { color: colors.danger, fontSize: font.body, fontWeight: '700' },
});
