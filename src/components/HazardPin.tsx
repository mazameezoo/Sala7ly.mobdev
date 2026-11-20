import { ComponentProps } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, status as statusColors } from '../theme';
import { HazardCategory, ReportStatus } from '../models/report';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<HazardCategory, IconName> = {
  Pothole: 'warning',
  'Broken light': 'bulb',
  Accident: 'car',
  Flooding: 'water',
};

export default function HazardPin({ category, status }: { category: HazardCategory; status: ReportStatus }) {
  return (
    <View style={[styles.pin, { backgroundColor: statusColors[status] }]}>
      <Ionicons name={ICONS[category]} size={16} color={colors.background} />
    </View>
  );
}

const styles = StyleSheet.create({
  pin: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: colors.background, alignItems: 'center', justifyContent: 'center' },
});
