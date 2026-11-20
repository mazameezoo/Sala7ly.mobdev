import { View, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import Logo from '../components/Logo';
import { colors, fonts, spacing, radius, font } from '../theme';
import { useAdminLogin } from '../viewmodels/useAdminLogin';

export default function AdminLoginScreen() {
  const router = useRouter();
  const vm = useAdminLogin(() => router.replace('/admin'));

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Admin sign in',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerBackTitle: 'Back',
          headerTitleStyle: { fontFamily: fonts.latinBold },
        }}
      />

      <View style={styles.brand}>
        <Logo size={64} />
        <Text style={styles.title}>Admin access</Text>
        <Text style={styles.muted}>Only accounts with the admin role can enter.</Text>
      </View>

      <View style={styles.field}>
        <Ionicons name="mail-outline" size={20} color={colors.muted} />
        <TextInput
          style={styles.input}
          placeholder="Admin email"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={vm.email}
          onChangeText={vm.setEmail}
        />
      </View>

      <View style={styles.field}>
        <Ionicons name="lock-closed-outline" size={20} color={colors.muted} />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry
          autoCapitalize="none"
          value={vm.password}
          onChangeText={vm.setPassword}
        />
      </View>

      {vm.error && <Text style={styles.error}>{vm.error}</Text>}

      <Pressable style={[styles.button, vm.loading && styles.buttonDisabled]} onPress={vm.submit} disabled={vm.loading}>
        <Text style={styles.buttonText}>{vm.loading ? 'Checking…' : 'Sign in as admin'}</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, gap: spacing.md, justifyContent: 'center' },
  brand: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  title: { color: colors.text, fontSize: font.heading, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: font.small, textAlign: 'center' },
  field: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md },
  input: { flex: 1, color: colors.text, fontSize: font.body, paddingVertical: spacing.sm },
  error: { color: colors.danger, fontSize: font.small },
  button: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: colors.onPrimary, fontSize: font.body, fontWeight: '700' },
});
