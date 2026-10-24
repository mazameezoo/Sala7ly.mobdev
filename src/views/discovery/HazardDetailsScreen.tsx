
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

export default function HazardDetailsScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>RoadWatch</Text>
        <Text style={styles.subtitle}>
          Road Hazard Details
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.status}>REPORTED HAZARD</Text>

        <Text style={styles.title}>
          Road Hazard
        </Text>

        <Text style={styles.description}>
          Details about a reported road hazard will
          appear here.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Location</Text>
        <Text style={styles.value}>
          Location not available
        </Text>

        <Text style={styles.label}>Severity</Text>
        <Text style={styles.value}>Not specified</Text>

        <Text style={styles.label}>Reported at</Text>
        <Text style={styles.value}>Not specified</Text>

        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>Pending review</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => {}}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>
          Back to Discovery
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  header: {
    backgroundColor: '#123B5D',
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  appName: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#D7E7F5',
    fontSize: 16,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 3,
  },
  status: {
    color: '#D97706',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  title: {
    color: '#123B5D',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  description: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  label: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 12,
  },
  value: {
    color: '#1E293B',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#123B5D',
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
