import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text, Checkbox, useTheme } from 'react-native-paper';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../theme';
import { formatDate, getDueDateLabel, isOverdue } from '../utils/dateHelpers';

export default function TaskCard({ task, onPress, onToggleStatus, onDelete }) {
  const theme   = useTheme();
  const overdue = isOverdue(task);
  const dueLabel = getDueDateLabel(task);
  const priorityColor = PRIORITY_COLORS[task.priority] || theme.colors.primary;

  return (
    <Card
      style={[styles.card, { backgroundColor: theme.colors.surface }]}
      onPress={onPress}
      elevation={1}
    >
      <Card.Content style={styles.content}>
        {/* Priority strip */}
        <View style={[styles.priorityStrip, { backgroundColor: priorityColor }]} />

        <View style={styles.row}>
          <Checkbox
            status={task.status === 'COMPLETED' ? 'checked' : 'unchecked'}
            onPress={() => onToggleStatus && onToggleStatus(task)}
            color={theme.colors.primary}
          />

          <View style={styles.taskInfo}>
            <Text
              variant="bodyLarge"
              style={[
                styles.title,
                task.status === 'COMPLETED' && styles.strikethrough,
                { color: theme.colors.onSurface },
              ]}
              numberOfLines={2}
            >
              {task.title}
            </Text>

            {task.description ? (
              <Text
                variant="bodySmall"
                style={[styles.description, { color: theme.colors.onSurfaceVariant }]}
                numberOfLines={1}
              >
                {task.description}
              </Text>
            ) : null}

            <View style={styles.meta}>
              {/* Priority badge */}
              <View style={[styles.badge, { backgroundColor: priorityColor + '22' }]}>
                <View style={[styles.dot, { backgroundColor: priorityColor }]} />
                <Text variant="labelSmall" style={{ color: priorityColor }}>
                  {PRIORITY_LABELS[task.priority]}
                </Text>
              </View>

              {/* Category chip */}
              {task.category && (
                <View style={[styles.badge, { backgroundColor: task.category.color + '22' }]}>
                  <Text variant="labelSmall" style={{ color: task.category.color }}>
                    {task.category.name}
                  </Text>
                </View>
              )}

              {/* Due date */}
              {dueLabel && (
                <Text
                  variant="labelSmall"
                  style={{ color: overdue ? '#BA1A1A' : theme.colors.onSurfaceVariant }}
                >
                  {overdue ? '⚠ ' : '📅 '}{dueLabel}
                </Text>
              )}
            </View>
          </View>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card:         { marginHorizontal: 16, marginVertical: 6, borderRadius: 12, overflow: 'hidden' },
  content:      { paddingLeft: 0, paddingRight: 12 },
  priorityStrip:{ width: 4, position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 4 },
  row:          { flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  taskInfo:     { flex: 1, paddingLeft: 4 },
  title:        { fontWeight: '500' },
  strikethrough:{ textDecorationLine: 'line-through', opacity: 0.5 },
  description:  { marginTop: 2, opacity: 0.7 },
  meta:         { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  badge:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, gap: 4 },
  dot:          { width: 6, height: 6, borderRadius: 3 },
});
