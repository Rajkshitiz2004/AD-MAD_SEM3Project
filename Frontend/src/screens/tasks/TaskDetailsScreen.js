import React, { useState, useEffect, useCallback } from 'react';
import {
  View, ScrollView, StyleSheet, Alert, Platform,
} from 'react-native';
import {
  Text, Button, Chip, Divider, useTheme, Dialog, Portal, FAB,
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { taskService, reminderService } from '../../services';
import { useTask } from '../../context/TaskContext';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../../theme';
import { formatDateTime, formatDate, getDueDateLabel, isOverdue } from '../../utils/dateHelpers';
import { LoadingState, ErrorState } from '../../components/StateViews';
import { PriorityBadge } from '../../components/Badges';
import {
  scheduleLocalNotification, cancelLocalNotification, requestNotificationPermissions,
} from '../../hooks/useNotifications';

export default function TaskDetailsScreen({ navigation, route }) {
  const { taskId } = route.params;
  const theme = useTheme();
  const { deleteTask, toggleStatus } = useTask();

  const [task,       setTask]      = useState(null);
  const [reminders,  setReminders] = useState([]);
  const [loading,    setLoading]   = useState(true);
  const [error,      setError]     = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  const [reminderDate, setReminderDate] = useState(new Date());
  const [reminderStep, setReminderStep] = useState('date'); // 'date' | 'time'

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [taskRes, remRes] = await Promise.all([
        taskService.getTask(taskId),
        reminderService.getReminders(taskId),
      ]);
      setTask(taskRes.data.task);
      setReminders(remRes.data.reminders);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [taskId]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    setDeleteDialog(false);
    try {
      await deleteTask(taskId);
      navigation.goBack();
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const handleToggle = async () => {
    await toggleStatus(taskId, task.status);
    setTask((t) => ({
      ...t,
      status: t.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED',
      completedAt: t.status === 'COMPLETED' ? null : new Date().toISOString(),
    }));
  };

  const addReminder = async () => {
    const granted = await requestNotificationPermissions();
    if (!granted) return;

    try {
      const res = await reminderService.createReminder(taskId, {
        scheduledAt:    reminderDate.toISOString(),
        deliveryMethod: 'LOCAL',
      });
      const reminder = res.data.reminder;
      // Schedule on device
      const localId = await scheduleLocalNotification(reminder, task);
      if (localId) {
        await reminderService.updateReminder(reminder.id, { localNotificationId: localId });
      }
      setReminders((prev) => [...prev, { ...reminder, localNotificationId: localId }]);
      setShowReminderPicker(false);
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const deleteReminder = async (reminder) => {
    try {
      await cancelLocalNotification(reminder.localNotificationId);
      await reminderService.deleteReminder(reminder.id);
      setReminders((prev) => prev.filter((r) => r.id !== reminder.id));
    } catch (e) { Alert.alert('Error', e.message); }
  };

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} onRetry={load} />;

  const overdue = isOverdue(task);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text
          variant="headlineSmall"
          style={[styles.title, { color: theme.colors.onBackground }, task.status === 'COMPLETED' && styles.strikethrough]}
        >
          {task.title}
        </Text>

        {/* Meta row */}
        <View style={styles.metaRow}>
          <PriorityBadge priority={task.priority} />
          {task.category && (
            <Chip style={{ backgroundColor: task.category.color + '22' }}>
              <Text style={{ color: task.category.color }}>{task.category.name}</Text>
            </Chip>
          )}
          <Chip
            style={{ backgroundColor: task.status === 'COMPLETED' ? '#2E7D3222' : '#F57C0022' }}
          >
            <Text style={{ color: task.status === 'COMPLETED' ? '#2E7D32' : '#F57C00' }}>
              {task.status}
            </Text>
          </Chip>
        </View>

        <Divider style={styles.divider} />

        {/* Description */}
        {task.description ? (
          <>
            <Text variant="titleSmall" style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>Description</Text>
            <Text variant="bodyMedium" style={[styles.description, { color: theme.colors.onBackground }]}>
              {task.description}
            </Text>
            <Divider style={styles.divider} />
          </>
        ) : null}

        {/* Dates */}
        <Text variant="titleSmall" style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>Details</Text>
        {task.dueAt && (
          <View style={styles.detailRow}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Due</Text>
            <Text variant="bodyMedium" style={{ color: overdue ? '#BA1A1A' : theme.colors.onBackground }}>
              {overdue ? '⚠ ' : ''}{formatDateTime(task.dueAt)}
            </Text>
          </View>
        )}
        {task.completedAt && (
          <View style={styles.detailRow}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Completed</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onBackground }}>{formatDateTime(task.completedAt)}</Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Created</Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onBackground }}>{formatDateTime(task.createdAt)}</Text>
        </View>

        <Divider style={styles.divider} />

        {/* Reminders */}
        <View style={styles.reminderHeader}>
          <Text variant="titleSmall" style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
            Reminders ({reminders.length})
          </Text>
          {task.status !== 'COMPLETED' && (
            <Button compact icon="bell-plus" onPress={() => { setReminderDate(new Date()); setShowReminderPicker(true); setReminderStep('date'); }}>
              Add
            </Button>
          )}
        </View>
        {reminders.map((r) => (
          <View key={r.id} style={[styles.reminderRow, { borderColor: theme.colors.surfaceVariant }]}>
            <Text variant="bodyMedium" style={{ color: theme.colors.onBackground }}>
              🔔 {formatDateTime(r.scheduledAt)}
            </Text>
            <Chip compact onClose={() => deleteReminder(r)} style={{ backgroundColor: theme.colors.surfaceVariant }}>
              {r.status}
            </Chip>
          </View>
        ))}

        {/* Date picker for reminder */}
        {showReminderPicker && reminderStep === 'date' && (
          <DateTimePicker
            value={reminderDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date()}
            onChange={(e, date) => {
              if (date) { setReminderDate(date); setReminderStep('time'); }
              else setShowReminderPicker(false);
            }}
          />
        )}
        {showReminderPicker && reminderStep === 'time' && (
          <DateTimePicker
            value={reminderDate}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, date) => {
              if (date) { setReminderDate(date); addReminder(); }
              else setShowReminderPicker(false);
            }}
          />
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action buttons */}
      <View style={[styles.actions, { backgroundColor: theme.colors.surface }]}>
        <Button
          mode="contained"
          icon={task.status === 'COMPLETED' ? 'restore' : 'check-circle'}
          onPress={handleToggle}
          style={styles.actionBtn}
          buttonColor={task.status === 'COMPLETED' ? '#F57C00' : '#2E7D32'}
        >
          {task.status === 'COMPLETED' ? 'Reopen' : 'Complete'}
        </Button>
        <Button
          mode="outlined"
          icon="pencil"
          onPress={() => navigation.navigate('EditTask', { taskId: task.id })}
          style={styles.actionBtn}
        >
          Edit
        </Button>
        <Button
          mode="outlined"
          icon="delete"
          onPress={() => setDeleteDialog(true)}
          style={styles.actionBtn}
          textColor="#BA1A1A"
        >
          Delete
        </Button>
      </View>

      {/* Delete confirmation dialog */}
      <Portal>
        <Dialog visible={deleteDialog} onDismiss={() => setDeleteDialog(false)}>
          <Dialog.Title>Delete Task</Dialog.Title>
          <Dialog.Content>
            <Text>Are you sure you want to delete "{task.title}"? This cannot be undone.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteDialog(false)}>Cancel</Button>
            <Button textColor="#BA1A1A" onPress={handleDelete}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1 },
  scroll:         { padding: 20 },
  title:          { fontWeight: '700', marginBottom: 12 },
  strikethrough:  { textDecorationLine: 'line-through', opacity: 0.6 },
  metaRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  divider:        { marginVertical: 16 },
  sectionTitle:   { fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 11 },
  description:    { lineHeight: 22 },
  detailRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  reminderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reminderRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, marginBottom: 4 },
  actions:        { flexDirection: 'row', padding: 12, gap: 8, elevation: 8, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  actionBtn:      { flex: 1 },
});
