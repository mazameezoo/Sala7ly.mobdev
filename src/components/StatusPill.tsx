import { ComponentProps } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ReportStatus } from '../models/report';
import { status as statusColors, radius, spacing, font, fonts } from '../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const labels: Record<ReportStatus, string> = {
  submitted: 'Submitted',
  verified: 'Verified',
  in_progress: 'In progress',
  fixed: 'Fixed',
};

const icons: Record<ReportStatus, IconName> = {
  submitted: 'time-outline',
  verified: 'people-outline',
  in_progress: 'construct-outline',
  fixed: 'checkmark',
};

export default function StatusPill({ status }: { status: ReportStatus }) {
  const color = statusColors[status];
  return (
    <View style={[styles.pill, { backgroundColor: color + '26' }]}>
      <Ionicons name={icons[status]} size={14} color={color} />
      <Text style={[styles.text, { color }]}>{labels[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.ms, height: 30, borderRadius: radius.pill },
  text: { fontSize: font.small, fontFamily: fonts.latinBold },
});
