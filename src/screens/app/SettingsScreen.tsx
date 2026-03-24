import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../shared/contexts/AuthContext';
import { colors } from '../../theme/colors';

export const SettingsScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <Text style={styles.name}>{user?.name || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          {user?.subscription?.plan && user.subscription.plan !== 'free' && (
            <View style={styles.planBadge}>
              <Text style={styles.planText}>{user.subscription.plan.toUpperCase()}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Bonus Messages</Text>
        <View style={styles.card}>
          <Text style={styles.bonusNum}>{user?.bonus_messages?.messages_bonus ?? 0}</Text>
          <Text style={styles.bonusLabel}>messages in your bonus bank</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark },
  header: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, padding: 16, paddingBottom: 8 },
  section: { padding: 16, paddingTop: 8 },
  sectionLabel: { fontSize: 12, color: colors.textSubtle, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  card: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.bgBorder },
  name: { fontSize: 17, fontWeight: '600', color: colors.textPrimary },
  email: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  planBadge: { marginTop: 8, backgroundColor: colors.primary + '33', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  planText: { fontSize: 11, color: colors.primary, fontWeight: '700' },
  bonusNum: { fontSize: 28, fontWeight: '700', color: colors.accent },
  bonusLabel: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  logoutButton: { margin: 16, marginTop: 8, backgroundColor: colors.error + '22', borderWidth: 1, borderColor: colors.error + '44', borderRadius: 12, padding: 16, alignItems: 'center' },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 15 },
});
