import React, { useState, useCallback, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import { calendarService } from '../../services';
import TaskCard from '../../components/TaskCard';
import { LoadingState, EmptyState, ErrorState } from '../../components/StateViews';
import { COLORS } from '../../theme';
import { getStartOfMonth, getEndOfMonth } from '../../utils/dateHelpers';
import { useTask } from '../../context/TaskContext';

export default function CalendarScreen({ navigation }) {
  const theme = useTheme();
  const { toggleStatus } = useTask();
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [grouped, setGrouped] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const loadMonth = useCallback(async (monthDate) => {
    setLoading(true);
    setError(null);
    try {
      const from = getStartOfMonth(monthDate).toISOString();
      const to   = getEndOfMonth(monthDate).toISOString();
      const res  = await calendarService.getCalendarTasks(from, to);
      const data = res.data.grouped || {};
      setGrouped(data);

      // Build markedDates for calendar
      const marks = {};
      Object.keys(data).forEach((date) => {
        const tasksOnDate = data[date];
        const hasOverdue  = tasksOnDate.some((t) => t.status === 'PENDING' && new Date(t.dueAt) < new Date());
        marks[date] = {
          marked: true,
          dotColor: hasOverdue ? COLORS.error : COLORS.primary,
          selectedColor: COLORS.primary,
        };
      });
      setMarkedDates(marks);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadMonth(currentMonth); }, []);

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    setSelectedTasks(grouped[day.dateString] || []);
  };

  const handleMonthChange = (month) => {
    const date = new Date(month.year, month.month - 1, 1);
    setCurrentMonth(date);
    loadMonth(date);
  };

  const today = new Date().toISOString().split('T')[0];

  const marks = {
    ...markedDates,
    [today]: { ...(markedDates[today] || {}), today: true },
    ...(selectedDate ? {
      [selectedDate]: { ...(markedDates[selectedDate] || {}), selected: true, selectedColor: COLORS.primary },
    } : {}),
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Calendar
        markedDates={marks}
        onDayPress={handleDayPress}
        onMonthChange={handleMonthChange}
        theme={{
          backgroundColor:              theme.colors.background,
          calendarBackground:           theme.colors.surface,
          textSectionTitleColor:        theme.colors.primary,
          selectedDayBackgroundColor:   COLORS.primary,
          selectedDayTextColor:         '#fff',
          todayTextColor:               COLORS.primary,
          dayTextColor:                 theme.colors.onSurface,
          textDisabledColor:            theme.colors.onSurfaceVariant,
          dotColor:                     COLORS.primary,
          selectedDotColor:             '#fff',
          arrowColor:                   COLORS.primary,
          monthTextColor:               theme.colors.onBackground,
          indicatorColor:               COLORS.primary,
        }}
        style={styles.calendar}
      />

      {selectedDate && (
        <>
          <View style={styles.selectedHeader}>
            <Text variant="titleMedium" style={{ color: theme.colors.onBackground }}>
              {selectedDate}
            </Text>
            <Text
              variant="labelMedium"
              style={{ color: COLORS.primary }}
              onPress={() => navigation.navigate('CreateTask', { defaultDate: selectedDate })}
            >
              + Add task
            </Text>
          </View>

          {selectedTasks.length === 0 ? (
            <EmptyState icon="📅" title="No tasks on this date" />
          ) : (
            <FlatList
              data={selectedTasks}
              keyExtractor={(t) => t.id}
              renderItem={({ item }) => (
                <TaskCard
                  task={item}
                  onPress={() => navigation.navigate('TaskDetails', { taskId: item.id })}
                  onToggleStatus={(t) => toggleStatus(t.id, t.status)}
                />
              )}
              contentContainerStyle={{ paddingBottom: 32 }}
            />
          )}
        </>
      )}

      {loading && <LoadingState message="Loading calendar…" />}
      {error && <ErrorState message={error} onRetry={() => loadMonth(currentMonth)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1 },
  calendar:       { borderRadius: 16, margin: 8, elevation: 2 },
  selectedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
});
