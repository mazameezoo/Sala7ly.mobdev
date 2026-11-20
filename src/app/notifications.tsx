import { ComponentProps } from 'react';
import { View, ScrollView, Pressable, RefreshControl, StyleSheet } from 'react-native';
import Text from '../components/AppText';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, font } from '../theme';
import FadeInCard from '../components/FadeInCard';
import PressableScale from '../components/PressableScale';
import { LoadingState, EmptyState, ErrorState } from '../components/ScreenState';
import { useNotifications } from '../viewmodels/useNotifications';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<string, IconName> = {
  'Report received': 'checkmark-circle-outline',
  'Report verified': 'shield-checkmark-outline',
  'Report update': 'construct-outline',
};

export default function NotificationsScreen() {
  const vm = useNotifications();

  if (vm.loading) {
    return (
      <View style={styles.center}>
        <LoadingState label="Loading notifications…" />
      </View>
    );
  }

  if (vm.error) {
    return (
      <View style={styles.center}>
        <ErrorState message={vm.error} onRetry={vm.retry} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} tintColor={colors.accent} />}
    >
      {vm.notifications.length === 0 ? (
        <EmptyState title="No notifications yet" message="We'll tell you here when your reports change." />
      ) : (
        <>
          <View style={styles.topRow}>
            <Text style={styles.muted}>{vm.unread} unread</Text>
            <Pressable onPress={vm.markAllRead} disabled={vm.unread === 0} hitSlop={12}>
              <Text style={[styles.link, vm.unread === 0 && styles.linkOff]}>Mark all as read</Text>
            </Pressable>
          </View>

          {!!vm.actionError && <Text style={styles.error}>{vm.actionError}</Text>}

          {vm.notifications.map((n, i) => {
            const read = vm.isRead(n.id);
            return (
              <FadeInCard key={n.id} index={i}>
                <PressableScale style={[styles.card, read && styles.cardRead]} onPress={() => vm.markRead(n.id)}>
                  <Ionicons name={ICONS[n.title] ?? 'notifications-outline'} size={22} color={read ? colors.muted : colors.primary} />
                  <View style={styles.flex}>
                    <Text style={[styles.title, read && styles.titleRead]}>{n.title}</Text>
                    <Text style={styles.body}>{n.body}</Text>
                    <Text style={styles.muted}>{n.time}</Text>
                  </View>
                  {!read && <View style={styles.dot} />}
                </PressableScale>
              </FadeInCard>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  linkOff: { color: colors.muted },
  flex: { flex: 1, gap: 4 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md },
  cardRead: { opacity: 0.6 },
  title: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  titleRead: { fontWeight: '400' },
  body: { color: colors.text, fontSize: font.small },
  muted: { color: colors.muted, fontSize: font.small },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginTop: spacing.xs },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
});
