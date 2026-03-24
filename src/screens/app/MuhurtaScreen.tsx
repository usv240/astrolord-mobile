import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

export const MuhurtaScreen = () => (
  <SafeAreaView style={styles.container}>
    <View style={styles.center}>
      <Text style={styles.emoji}>📅</Text>
      <Text style={styles.title}>Muhurta Finder</Text>
      <Text style={styles.subtitle}>Find auspicious dates for important events — coming in the next update.</Text>
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emoji: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
