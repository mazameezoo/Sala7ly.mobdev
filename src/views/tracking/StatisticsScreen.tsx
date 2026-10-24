
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';

const weeklyReports = [
  { day: 'Sat', reports: 8 },
  { day: 'Sun', reports: 12 },
  { day: 'Mon', reports: 6 },
  { day: 'Tue', reports: 15 },
  { day: 'Wed', reports: 10 },
  { day: 'Thu', reports: 18 },
  { day: 'Fri', reports: 9 },
];

const statistics = [
  {
    title: 'Total Reports',
    value: '78',
    description: 'Reports submitted this week',
    color: '#E8F0FC',
    valueColor: '#2457A7',
  },
  {
    title: 'Resolved Hazards',
    value: '52',
    description: 'Hazards marked as resolved',
    color: '#DFF5E8',
    valueColor: '#207647',
  },
  {
    title: 'Active Hazards',
    value: '26',
    description: 'Hazards still being monitored',
    color: '#FFF1D6',
    valueColor: '#A76500',
  },
  {
    title: 'Safety Score',
    value: '85%',
    description: 'Your weekly road safety score',
    color: '#F0E8FC',
    valueColor: '#7541A5',
  },
];

export default function StatisticsScreen() {
  const maxReports = Math.max(
    ...weeklyReports.map((item) => item.reports),
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FA" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.heading}>Statistics</Text>
          <Text style={styles.subtitle}>
            Track road reports and safety progress
          </Text>
        </View>

        <View style={styles.weekLabel}>
          <Text style={styles.weekLabelText}>Weekly Overview</Text>
          <Text style={styles.weekLabelDate}>Last 7 days</Text>
        </View>

        <View style={styles.statsGrid}>
          {statistics.map((stat) => (
            <View key={stat.title} style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: stat.color },
                ]}
              >
                <View
                  style={[
                    styles.iconDot,
                    { backgroundColor: stat.valueColor },
                  ]}
                />
              </View>

              <Text style={styles.statTitle}>{stat.title}</Text>

              <Text
                style={[
                  styles.statValue,
                  { color: stat.valueColor },
                ]}
              >
                {stat.value}
              </Text>

              <Text style={styles.statDescription}>
                {stat.description}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Weekly Reports</Text>
          <Text style={styles.chartSubtitle}>
            Number of reports submitted each day
          </Text>

          <View style={styles.chart}>
            {weeklyReports.map((item) => {
              const barHeight = (item.reports / maxReports) * 135;

              return (
                <View key={item.day} style={styles.barColumn}>
                  <Text style={styles.barValue}>
                    {item.reports}
                  </Text>

                  <View style={styles.barArea}>
                    <View
                      style={[
                        styles.bar,
                        { height: barHeight },
                      ]}
                    />
                  </View>

                  <Text style={styles.dayLabel}>{item.day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>Weekly Insight</Text>
          <Text style={styles.insightText}>
            Your reports help identify road hazards and improve
            awareness of road safety.
          </Text>
        </View>

        <Text style={styles.footer}>
          RoadWatch • Road safety at a glance
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    paddingBottom: 28,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#172B4D',
  },
  subtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 6,
  },
  weekLabel: {
    paddingHorizontal: 22,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekLabelText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172B4D',
  },
  weekLabelDate: {
    fontSize: 12,
    color: '#718096',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
  },
  statCard: {
    width: '46%',
    flexGrow: 1,
    marginHorizontal: 6,
    marginBottom: 12,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E7ECF2',
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statTitle: {
    color: '#718096',
    fontSize: 12,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 7,
  },
  statDescription: {
    color: '#8A94A6',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },
  chartCard: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7ECF2',
  },
  chartTitle: {
    color: '#172B4D',
    fontSize: 18,
    fontWeight: 'bold',
  },
  chartSubtitle: {
    color: '#8A94A6',
    fontSize: 12,
    marginTop: 5,
  },
  chart: {
    height: 205,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barValue: {
    fontSize: 11,
    color: '#718096',
    marginBottom: 5,
  },
  barArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: 18,
    maxHeight: 135,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: '#3478C8',
  },
  dayLabel: {
    color: '#718096',
    fontSize: 11,
    marginTop: 9,
  },
  insightCard: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 17,
    borderRadius: 14,
    backgroundColor: '#E8F0FC',
  },
  insightTitle: {
    color: '#173B67',
    fontSize: 16,
    fontWeight: 'bold',
  },
  insightText: {
    color: '#45617D',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  footer: {
    color: '#9AA5B4',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
});
