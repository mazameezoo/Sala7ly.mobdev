import { View, ScrollView, Pressable, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import Text from '../../components/AppText';
import { colors, spacing, radius, font } from '../../theme';
import StatusPill from '../../components/StatusPill';
import { LoadingState, EmptyState, ErrorState } from '../../components/ScreenState';
import { plural } from '../../services/helpers';
import { useAuthority } from '../../viewmodels/useAuthority';

export default function AuthorityScreen() {
  const vm = useAuthority();

  if (vm.loading) {
    return (
      <View style={styles.center}>
        <LoadingState label="Loading reports…" />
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
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} tintColor={colors.accent} />}
      >
        <Text style={styles.title}>Authority dashboard</Text>

        <View style={styles.summary}>
          <Text style={styles.number}>{vm.open.length}</Text>
          <Text style={styles.label}>Open reports · {vm.fixedCount} fixed</Text>
          <Text style={styles.hint}>Reports turn Verified on their own after 3 driver checks.</Text>
        </View>

        {!!vm.actionError && <Text style={styles.error}>{vm.actionError}</Text>}

        {vm.open.length === 0 ? (
          <EmptyState title="All clear" message="There are no open hazards right now." />
        ) : (
          vm.open.map((r) => {
            const busy = vm.busyId === r.id;
            return (
              <View key={r.id} style={styles.card}>
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <Text style={styles.cardTitle}>{r.category}</Text>
                    <Text style={styles.cardSub} numberOfLines={1}>{r.location}</Text>
                    <Text style={styles.cardSub}>{plural(r.verifications, 'verification')} · {r.createdAt}</Text>
                  </View>
                  <StatusPill status={r.status} />
                </View>
                <Pressable
                  style={[styles.button, !!vm.busyId && styles.disabled]}
                  onPress={() => vm.markFixed(r)}
                  disabled={!!vm.busyId}
                >
                  {busy ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.buttonText}>Mark as fixed</Text>}
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>

      {!!vm.lastFix && (
        <View style={styles.snackbar}>
          <Text style={styles.snackText}>{vm.lastFix.category} marked as fixed</Text>
          <Pressable onPress={vm.undo} hitSlop={12}>
            <Text style={styles.snackAction}>Undo</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl + spacing.xl },
  flex: { flex: 1, gap: 2 },
  title: { fontSize: font.title, fontWeight: '700', color: colors.text },
  summary: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', gap: spacing.xs },
  number: { fontSize: font.big, fontWeight: '800', color: colors.primary },
  label: { color: colors.muted, fontSize: font.body },
  hint: { color: colors.muted, fontSize: font.small, textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  cardTitle: { color: colors.text, fontSize: font.body + 2, fontWeight: '700' },
  cardSub: { color: colors.muted, fontSize: font.small },
  button: { minHeight: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: colors.primary, fontSize: font.body, fontWeight: '700' },
  error: { color: colors.danger, fontSize: font.small, textAlign: 'center' },
  snackbar: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surfaceRaised, borderRadius: radius.md, paddingHorizontal: spacing.md, minHeight: 52 },
  snackText: { color: colors.text, fontSize: font.body },
  snackAction: { color: colors.primary, fontSize: font.body, fontWeight: '700' },
});
