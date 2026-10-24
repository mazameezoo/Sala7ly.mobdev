
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

const alerts = [
  {
    id: '1',
    title: 'Road Accident',
    location: 'Cairo - Nasr City',
    time: '5 min ago',
    severity: 'High',
    description: 'An accident has been reported on this road.',
  },
  {
    id: '2',
    title: 'Traffic Congestion',
    location: 'Cairo - Abbas El Akkad',
    time: '15 min ago',
    severity: 'Medium',
    description: 'Heavy traffic may cause delays.',
  },
  {
    id: '3',
    title: 'Road Hazard',
    location: 'Cairo - Salah Salem',
    time: '30 min ago',
    severity: 'Low',
    description: 'A road obstacle has been reported.',
  },
];

export default function AlertsScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FA" />

      <View style={styles.header}>
        <Text style={styles.heading}>Alerts</Text>
        <Text style={styles.subtitle}>
          Stay informed about road conditions
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View>
          <Text style={styles.summaryTitle}>Active Alerts</Text>
          <Text style={styles.summaryDescription}>
            Check reported incidents near you
          </Text>
        </View>

        <View style={styles.countCircle}>
          <Text style={styles.countText}>{alerts.length}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {alerts.map((alert) => (
          <View key={alert.id} style={styles.alertCard}>
            <View style={styles.cardTop}>
              <View style={styles.titleContainer}>
                <Text style={styles.alertTitle}>{alert.title}</Text>
                <Text style={styles.time}>{alert.time}</Text>
              </View>

              <View
                style={[
                  styles.badge,
                  alert.severity === 'High'
                    ? styles.highBadge
                    : alert.severity === 'Medium'
                    ? styles.mediumBadge
                    : styles.lowBadge,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    alert.severity === 'High'
                      ? styles.highText
                      : alert.severity === 'Medium'
                      ? styles.mediumText
                      : styles.lowText,
                  ]}
                >
                  {alert.severity}
                </Text>
              </View>
            </View>

            <Text style={styles.location}>
              {alert.location}
            </Text>

            <Text style={styles.description}>
              {alert.description}
            </Text>

            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Text style={styles.detailsButtonText}>
                View Details
              </Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={styles.footer}>
          RoadWatch • Helping you travel safely
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: 12,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 20,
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
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 18,
    backgroundColor: '#173B67',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },
  summaryDescription: {
    color: '#D7E4F5',
    fontSize: 12,
    marginTop: 6,
  },
  countCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#173B67',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E7ECF2',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
    paddingRight: 8,
  },
  alertTitle: {
    color: '#172B4D',
    fontSize: 17,
    fontWeight: 'bold',
  },
  time: {
    color: '#8A94A6',
    fontSize: 12,
    marginTop: 5,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  highBadge: {
    backgroundColor: '#FDE8E7',
  },
  mediumBadge: {
    backgroundColor: '#FFF1D6',
  },
  lowBadge: {
    backgroundColor: '#DFF5E8',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  highText: {
    color: '#C0392B',
  },
  mediumText: {
    color: '#A76500',
  },
  lowText: {
    color: '#207647',
  },
  location: {
    color: '#45617D',
    fontSize: 13,
    marginTop: 14,
    fontWeight: '600',
  },
  description: {
    color: '#718096',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  detailsButton: {
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#EAF1FA',
  },
  detailsButtonText: {
    color: '#173B67',
    fontSize: 13,
    fontWeight: 'bold',
  },
  footer: {
    color: '#9AA5B4',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
});
