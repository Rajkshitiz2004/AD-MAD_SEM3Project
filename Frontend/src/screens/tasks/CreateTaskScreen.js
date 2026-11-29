import React, { useState, useEffect } from 'react';
import {
  View, ScrollView, StyleSheet, Platform, KeyboardAvoidingView, Alert,
} from 'react-native';
import {
  TextInput, Button, Text, useTheme, SegmentedButtons, Chip, Menu,
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTask } from '../../context/TaskContext';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../../theme';
import { formatDateTime } from '../../utils/dateHelpers';
import { LoadingState } from '../../components/StateViews';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

export default function CreateTaskScreen({ navigation, route }) {
  const theme = useTheme();
  const { createTask, fetchCategories, categories } = useTask();

  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [priority,    setPriority]    = useState('MEDIUM');
  const [categoryId,  setCategoryId]  = useState(null);
  const [dueAt,       setDueAt]       = useState(route?.params?.defaultDate ? new Date(route.params.defaultDate) : null);
  const [showDate,    setShowDate]    = useState(false);
  const [showTime,    setShowTime]    = useState(false);
  const [catMenu,     setCatMenu]     = useState(false);
  const [submitting,  setSubmitting]  = useState(false);

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async () => {
    if (!title.trim()) { Alert.alert('Required', 'Please enter a task title'); return; }
    setSubmitting(true);
    try {
      await createTask({
        title:       title.trim(),
        description: description.trim() || undefined,
        priority,
        categoryId:  categoryId || undefined,
        dueAt:       dueAt ? dueAt.toISOString() : undefined,
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  if (submitting) return <LoadingState message="Creating task…" />;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <TextInput
          label="Task Title *"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          mode="outlined"
          maxLength={255}
        />

        <TextInput
          label="Description (optional)"
          value={description}
          onChangeText={setDescription}
          style={[styles.input, styles.multiline]}
          mode="outlined"
          multiline
          numberOfLines={3}
          maxLength={2000}
        />

        {/* Priority */}
        <Text variant="labelLarge" style={[styles.label, { color: theme.colors.onBackground }]}>
          Priority
        </Text>
        <SegmentedButtons
          value={priority}
          onValueChange={setPriority}
          buttons={PRIORITIES.map((p) => ({
            value: p,
            label: PRIORITY_LABELS[p],
            icon: 'circle',
            style: { backgroundColor: priority === p ? PRIORITY_COLORS[p] + '33' : undefined },
            labelStyle: { color: PRIORITY_COLORS[p] },
          }))}
          style={styles.segmented}
        />

        {/* Category */}
        <Text variant="labelLarge" style={[styles.label, { color: theme.colors.onBackground }]}>
          Category
        </Text>
        <Menu
          visible={catMenu}
          onDismiss={() => setCatMenu(false)}
          anchor={
            <Button
              mode="outlined"
              icon="tag"
              onPress={() => setCatMenu(true)}
              style={styles.catBtn}
            >
              {selectedCategory ? selectedCategory.name : 'No Category'}
            </Button>
          }
        >
          <Menu.Item title="No Category" onPress={() => { setCategoryId(null); setCatMenu(false); }} />
          {categories.map((cat) => (
            <Menu.Item
              key={cat.id}
              title={cat.name}
              onPress={() => { setCategoryId(cat.id); setCatMenu(false); }}
              leadingIcon={categoryId === cat.id ? 'check' : 'circle-outline'}
            />
          ))}
        </Menu>

        {/* Due Date */}
        <Text variant="labelLarge" style={[styles.label, { color: theme.colors.onBackground }]}>
          Due Date & Time
        </Text>
        <View style={styles.dateRow}>
          <Button mode="outlined" icon="calendar" onPress={() => setShowDate(true)} style={styles.dateBtn}>
            {dueAt ? formatDateTime(dueAt) : 'Set due date'}
          </Button>
          {dueAt && (
            <Button icon="close" compact onPress={() => setDueAt(null)}>Clear</Button>
          )}
        </View>

        {showDate && (
          <DateTimePicker
            value={dueAt || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date()}
            onChange={(e, date) => {
              setShowDate(false);
              if (date) { setDueAt(date); setShowTime(true); }
            }}
          />
        )}
        {showTime && (
          <DateTimePicker
            value={dueAt || new Date()}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, date) => {
              setShowTime(false);
              if (date) setDueAt(date);
            }}
          />
        )}

        <Button
          mode="contained"
          onPress={handleSubmit}
          style={styles.submitBtn}
          contentStyle={styles.submitContent}
          disabled={submitting}
        >
          Create Task
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1 },
  scroll:        { padding: 16, paddingBottom: 40 },
  input:         { marginBottom: 16 },
  multiline:     { minHeight: 80 },
  label:         { marginBottom: 8, fontWeight: '600' },
  segmented:     { marginBottom: 20 },
  catBtn:        { marginBottom: 20, alignSelf: 'flex-start' },
  dateRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 8 },
  dateBtn:       { flex: 1 },
  submitBtn:     { marginTop: 8, borderRadius: 28 },
  submitContent: { height: 52 },
});
