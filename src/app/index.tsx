import { View, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { LoadingState } from '../components/ScreenState';
import { colors } from '../theme';
import { useSession } from '../viewmodels/useSession';

export default function Index() {
  const vm = useSession();

  if (vm.checking) {
    return (
      <View style={styles.screen}>
        <LoadingState label="Checking your account…" />
      </View>
    );
  }

  return <Redirect href={vm.signedIn ? '/splash' : '/login'} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
});
