import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ReportHazardScreen from '../views/reporting/ReportHazardScreen';
import MapScreen from '../views/discovery/MapScreen';
import MyReportsScreen from '../views/tracking/MyReportsScreen';
import AuthorityDashboardScreen from '../views/authority/AuthorityDashboardScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.primary }}>
        <Tab.Screen name="Report" component={ReportHazardScreen} />
        <Tab.Screen name="Map" component={MapScreen} />
        <Tab.Screen name="My reports" component={MyReportsScreen} />
        <Tab.Screen name="Authority" component={AuthorityDashboardScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
