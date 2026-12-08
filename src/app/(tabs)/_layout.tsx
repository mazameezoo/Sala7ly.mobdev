import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';
import { useRole } from '../../viewmodels/useRole';

export default function TabsLayout() {
  const { isStaff } = useRole();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen name="report" options={{ title: 'Report a hazard', tabBarLabel: 'Report', tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" size={size} color={color as string} /> }} />
      <Tabs.Screen name="map" options={{ title: 'Hazard map', tabBarLabel: 'Map', tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={size} color={color as string} /> }} />
      <Tabs.Screen name="hazards" options={{ title: 'Hazards', tabBarIcon: ({ color, size }) => <Ionicons name="warning-outline" size={size} color={color as string} /> }} />
      <Tabs.Screen name="my-reports" options={{ title: 'My reports', href: isStaff ? null : undefined, tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" size={size} color={color as string} /> }} />
      <Tabs.Screen name="authority" options={{ title: 'Authority', tabBarLabel: 'Queue', href: isStaff ? undefined : null, tabBarIcon: ({ color, size }) => <Ionicons name="shield-checkmark-outline" size={size} color={color as string} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color as string} /> }} />
    </Tabs>
  );
}
