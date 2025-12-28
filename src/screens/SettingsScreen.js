import { StyleSheet, Text, View, ScrollView } from 'react-native';

export default function SettingsScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.sectionText}>
          NBA Betting Assistant helps you make informed betting decisions with data-driven analytics and predictions.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <Text style={styles.feature}>• View today's NBA games</Text>
        <Text style={styles.feature}>• Browse all 30 NBA teams</Text>
        <Text style={styles.feature}>• Track betting odds</Text>
        <Text style={styles.feature}>• Get predictions and analytics</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal Disclaimer</Text>
        <Text style={styles.disclaimer}>
          This application is for informational and educational purposes only. We do NOT facilitate gambling, accept deposits, or process bets. This is a sports analytics tool.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Sources</Text>
        <Text style={styles.dataSource}>• NBA Stats: nba_api</Text>
        <Text style={styles.dataSource}>• Betting Odds: The Odds API</Text>
        <Text style={styles.dataSource}>• Database: Supabase</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0 (Alpha)</Text>
        <Text style={styles.footerText}>Built with React Native & Expo</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  section: {
    backgroundColor: '#16213e',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16c172',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 14,
    color: '#a0a0a0',
    lineHeight: 22,
  },
  feature: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 8,
  },
  disclaimer: {
    fontSize: 12,
    color: '#ffaa00',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  dataSource: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 6,
  },
  footer: {
    alignItems: 'center',
    padding: 30,
  },
  footerText: {
    fontSize: 12,
    color: '#808080',
    marginBottom: 4,
  },
});
