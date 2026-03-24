import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { chartAPI } from '../../shared/api/client';
import { colors } from '../../theme/colors';

export const ChartsScreen = () => {
  const [charts, setCharts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chartAPI.getMyCharts().then(r => setCharts(r.data?.charts || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator color={colors.accent} style={{ marginTop: 60 }} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>My Charts</Text>
      {charts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>✨</Text>
          <Text style={styles.emptyTitle}>No charts yet</Text>
          <Text style={styles.emptyText}>Create your first birth chart to get started.</Text>
        </View>
      ) : (
        <FlatList
          data={charts}
          keyExtractor={(item) => item._id || item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card}>
              <Text style={styles.chartName}>{item.name || 'Unnamed Chart'}</Text>
              <Text style={styles.chartMeta}>{item.response?.request_subject?.dob || ''}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark },
  header: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, padding: 16, paddingBottom: 8 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  card: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.bgBorder },
  chartName: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  chartMeta: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
});
