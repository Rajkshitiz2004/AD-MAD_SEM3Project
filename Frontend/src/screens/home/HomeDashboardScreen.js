import React, { useEffect, useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Text, FAB, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { dashboardService } from '../../services';
import { StatCard, ProgressCard } from '../../components/StatsCards';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { COLORS } from '../../theme';

export default function HomeDashboardScreen({ navigation }) {
  const theme = useTheme();
  const [stats, setStats]         = useState(null);
  const [catDist, setCatDist]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefresh]  = useState(false);
  const [error, setError]         = useState(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getStats();
      setStats(res.data.stats);
      setCatDist(res.data.categoryDistribution || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefresh(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading) return <LoadingState message="Loading dashboard…" />;
  if (error)   return <ErrorState message={error} onRetry={load} />;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefresh(true); load(true); }} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.header}>
          <Text variant="headlineSmall" style={[styles.heading, { color: theme.colors.onBackground }]}>
            Your Dashboard
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {stats?.total > 0 ? `${stats.completionPercentage}% completed overall` : 'No tasks yet'}
          </Text>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard icon="📋" label="Total"     value={stats?.total      ?? 0} color={COLORS.primary} />
          <StatCard icon="⏳" label="Pending"   value={stats?.pending    ?? 0} color={COLORS.warning} />
        </View>
        <View style={styles.statsGrid}>
          <StatCard icon="✅" label="Completed" value={stats?.completed  ?? 0} color={COLORS.success} />
          <StatCard icon="⚠️" label="Overdue"   value={stats?.overdue    ?? 0} color={COLORS.error}   />
        </View>
        <View style={styles.statsGrid}>
          <StatCard icon="📅" label="Due Today" value={stats?.dueToday   ?? 0} color="#0288D1" />
          <StatCard icon="🔮" label="Upcoming"  value={stats?.upcoming   ?? 0} color="#7D5260" />
        </View>

        {/* Progress bar */}
        {stats?.total > 0 && (
          <ProgressCard
            title="Overall Progress"
            completed={stats.completed}
            total={stats.total}
            color={COLORS.primary}
          />
        )}

        {/* Category distribution */}
        {catDist.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
              By Category
            </Text>
            {catDist.map((cat) => (
              <ProgressCard
                key={cat.id}
                title={`${cat.icon ? '' : ''}${cat.name}`}
                completed={cat.count}
                total={stats?.total || 1}
                color={cat.color}
              />
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="#fff"
        onPress={() => navigation.navigate('CreateTask')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1 },
  header:       { padding: 20, paddingBottom: 8 },
  heading:      { fontWeight: '700', marginBottom: 4 },
  statsGrid:    { flexDirection: 'row', marginHorizontal: 10, marginBottom: 0 },
  section:      { marginTop: 8 },
  sectionTitle: { paddingHorizontal: 20, paddingVertical: 12, fontWeight: '600' },
  fab:          { position: 'absolute', right: 20, bottom: 24, borderRadius: 28 },
});
