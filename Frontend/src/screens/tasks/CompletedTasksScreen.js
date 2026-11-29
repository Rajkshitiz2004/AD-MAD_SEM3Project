import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useTask } from '../../context/TaskContext';
import TaskCard from '../../components/TaskCard';
import { LoadingState, EmptyState, ErrorState } from '../../components/StateViews';

export default function CompletedTasksScreen({ navigation }) {
  const theme = useTheme();
  const { tasks, loading, error, fetchTasks, toggleStatus } = useTask();

  useFocusEffect(useCallback(() => {
    fetchTasks({ status: 'COMPLETED', sortBy: 'completedAt', sortOrder: 'desc' });
  }, []));

  const completed = tasks.filter((t) => t.status === 'COMPLETED');

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading ? (
        <LoadingState message="Loading completed tasks…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchTasks({ status: 'COMPLETED' })} />
      ) : completed.length === 0 ? (
        <EmptyState icon="🎯" title="No completed tasks" subtitle="Complete a task to see it here." />
      ) : (
        <FlatList
          data={completed}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('TaskDetails', { taskId: item.id })}
              onToggleStatus={(t) => toggleStatus(t.id, t.status)}
            />
          )}
          ListHeaderComponent={
            <Text variant="bodySmall" style={[styles.header, { color: theme.colors.onSurfaceVariant }]}>
              {completed.length} task{completed.length !== 1 ? 's' : ''} completed
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => fetchTasks({ status: 'COMPLETED' })} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header:    { padding: 16, paddingBottom: 4 },
});
