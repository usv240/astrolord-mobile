import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../shared/contexts/AuthContext';
import { dailyBriefingAPI, streaksAPI } from '../../shared/api/client';
import { colors } from '../../theme/colors';

export const HomeScreen = () => {
  const { user } = useAuth();
  const [briefing, setBriefing] = useState<any>(null);
  const [streak, setStreak] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [briefRes, streakRes] = await Promise.allSettled([
        dailyBriefingAPI.getBriefing(),
        streaksAPI.getStreak(),
      ]);
      if (briefRes.status === 'fulfilled') setBriefing(briefRes.value.data);
      if (streakRes.status === 'fulfilled') setStreak(streakRes.value.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    // Daily check-in
    const today = new Date().toISOString().split('T')[0];
    streaksAPI.checkIn(today).catch(() => {});
  }, []);

  const onRefresh = () => { setRefreshing(true); load(); };

  const firstName = user?.name?.split(' ')[0] || 'Seeker';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Namaste, {firstName} ✦</Text>
            <Text style={styles.date}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          </View>
          {streak && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.streakCount}>{streak.current_streak ?? 0}</Text>
            </View>
          )}
        </View>

        {loading ? (
          <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Daily Briefing */}
            {briefing ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Today's Cosmic Briefing</Text>
                {briefing.forecasts?.map((f: any, i: number) => (
                  <View key={i} style={styles.forecastItem}>
                    <Text style={styles.forecastChart}>{f.chart_name || 'Chart ' + (i + 1)}</Text>
                    <Text style={styles.forecastText}>{f.summary || f.forecast || ''}</Text>
                  </View>
                ))}
                {!briefing.forecasts?.length && (
                  <Text style={styles.emptyText}>Create a birth chart to see your daily briefing.</Text>
                )}
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Today's Cosmic Briefing</Text>
                <Text style={styles.emptyText}>Create a birth chart to get started.</Text>
              </View>
            )}

            {/* Streak card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Your Streak</Text>
              <View style={styles.streakRow}>
                <View style={styles.streakStat}>
                  <Text style={styles.streakNum}>{streak?.current_streak ?? 0}</Text>
                  <Text style={styles.streakLabel}>Current</Text>
                </View>
                <View style={styles.streakStat}>
                  <Text style={styles.streakNum}>{streak?.longest_streak ?? 0}</Text>
                  <Text style={styles.streakLabel}>Longest</Text>
                </View>
                <View style={styles.streakStat}>
                  <Text style={styles.streakNum}>{streak?.total_check_in_days ?? 0}</Text>
                  <Text style={styles.streakLabel}>Total Days</Text>
                </View>
              </View>
              {streak?.next_milestone && (
                <Text style={styles.milestoneText}>
                  {streak.days_to_next_milestone} days to {streak.next_milestone.name}
                </Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark },
  scroll: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  date: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 4 },
  streakEmoji: { fontSize: 16 },
  streakCount: { fontSize: 16, fontWeight: '700', color: colors.warning },
  card: { backgroundColor: colors.bgCard, borderRadius: 16, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: colors.bgBorder },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  forecastItem: { marginBottom: 12 },
  forecastChart: { fontSize: 12, color: colors.accent, fontWeight: '600', marginBottom: 4 },
  forecastText: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
  emptyText: { fontSize: 13, color: colors.textSubtle, fontStyle: 'italic' },
  streakRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  streakStat: { alignItems: 'center' },
  streakNum: { fontSize: 22, fontWeight: '700', color: colors.accent },
  streakLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  milestoneText: { fontSize: 12, color: colors.textSubtle, textAlign: 'center', marginTop: 4 },
});
