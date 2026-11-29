import React, { useState, useCallback, useEffect } from 'react';
import {
  View, FlatList, StyleSheet, RefreshControl, TouchableOpacity,
} from 'react-native';
import {
  Searchbar, FAB, Chip, Text, Menu, Button, Divider, useTheme,
} from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useTask } from '../../context/TaskContext';
import TaskCard from '../../components/TaskCard';
import { LoadingState, EmptyState, ErrorState } from '../../components/StateViews';
import { FILTERS, SORT_OPTIONS } from '../../constants';

export default function AllTasksScreen({ navigation }) {
  const theme = useTheme();
  const { tasks, loading, error, fetchTasks, fetchCategories, toggleStatus } = useTask();

  const [search,    setSearch]    = useState('');
  const [filter,    setFilter]    = useState('all');
  const [sortBy,    setSortBy]    = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortMenu,  setSortMenu]  = useState(false);
  const [debounce,  setDebounce]  = useState(null);

  const load = useCallback((params = {}) => {
    fetchTasks({ filter: filter === 'all' ? undefined : filter, search: params.search, sortBy, sortOrder });
    fetchCategories();
  }, [filter, sortBy, sortOrder, fetchTasks, fetchCategories]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Debounced search
  const handleSearch = (text) => {
    setSearch(text);
    if (debounce) clearTimeout(debounce);
    setDebounce(setTimeout(() => {
      fetchTasks({ filter: filter === 'all' ? undefined : filter, search: text, sortBy, sortOrder });
    }, 400));
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search bar */}
      <Searchbar
        placeholder="Search tasks…"
        value={search}
        onChangeText={handleSearch}
        style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}
        iconColor={theme.colors.primary}
      />

      {/* Filter chips */}
      <View style={styles.chipRow}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(f) => f.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
          renderItem={({ item }) => (
            <Chip
              selected={filter === item.key}
              onPress={() => { setFilter(item.key); fetchTasks({ filter: item.key === 'all' ? undefined : item.key, search, sortBy, sortOrder }); }}
              style={styles.chip}
              selectedColor={theme.colors.primary}
            >
              {item.label}
            </Chip>
          )}
        />

        {/* Sort menu */}
        <Menu
          visible={sortMenu}
          onDismiss={() => setSortMenu(false)}
          anchor={
            <Button icon="sort" compact onPress={() => setSortMenu(true)}>Sort</Button>
          }
        >
          {SORT_OPTIONS.map((opt) => (
            <Menu.Item
              key={opt.key}
              title={opt.label}
              leadingIcon={sortBy === opt.key ? 'check' : undefined}
              onPress={() => {
                const newOrder = sortBy === opt.key && sortOrder === 'asc' ? 'desc' : 'asc';
                setSortBy(opt.key);
                setSortOrder(newOrder);
                setSortMenu(false);
                fetchTasks({ filter: filter === 'all' ? undefined : filter, search, sortBy: opt.key, sortOrder: newOrder });
              }}
            />
          ))}
        </Menu>
      </View>

      <Divider />

      {/* Task list */}
      {loading ? (
        <LoadingState message="Loading tasks…" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No tasks found"
          subtitle="Tap the + button to add your first task"
        />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('TaskDetails', { taskId: item.id })}
              onToggleStatus={(t) => toggleStatus(t.id, t.status)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} />
          }
        />
      )}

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
  container: { flex: 1 },
  searchBar: { marginHorizontal: 16, marginTop: 12, marginBottom: 4, borderRadius: 12 },
  chipRow:   { flexDirection: 'row', alignItems: 'center' },
  chip:      { marginRight: 8 },
  fab:       { position: 'absolute', right: 20, bottom: 24, borderRadius: 28 },
});
