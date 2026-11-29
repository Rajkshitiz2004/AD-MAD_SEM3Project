import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import {
  Text, FAB, Card, Button, TextInput, Menu, Dialog, Portal, useTheme, Chip,
} from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { categoryService } from '../../services';
import { LoadingState, EmptyState, ErrorState } from '../../components/StateViews';
import { DEFAULT_CATEGORIES } from '../../constants';

const PRESET_COLORS = ['#6750A4','#0288D1','#F57C00','#2E7D32','#7D5260','#625B71','#E91E63','#009688'];

export default function CategoriesScreen() {
  const theme = useTheme();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editCat,    setEditCat]    = useState(null);
  const [name,  setName]            = useState('');
  const [color, setColor]           = useState('#6750A4');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await categoryService.getCategories();
      setCategories(res.data.categories);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const openCreate = () => { setName(''); setColor('#6750A4'); setEditCat(null); setShowCreate(true); };
  const openEdit   = (cat) => { setName(cat.name); setColor(cat.color); setEditCat(cat); setShowCreate(true); };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Required', 'Enter a category name'); return; }
    setSubmitting(true);
    try {
      if (editCat) {
        await categoryService.updateCategory(editCat.id, { name: name.trim(), color });
      } else {
        await categoryService.createCategory({ name: name.trim(), color });
      }
      setShowCreate(false);
      await load();
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setSubmitting(false); }
  };

  const handleDelete = (cat) => {
    Alert.alert(
      'Delete Category',
      `Delete "${cat.name}"? Tasks in this category will become uncategorized.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await categoryService.deleteCategory(cat.id);
            setCategories((prev) => prev.filter((c) => c.id !== cat.id));
          } catch (e) { Alert.alert('Error', e.message); }
        }},
      ]
    );
  };

  const seedDefaults = async () => {
    setSubmitting(true);
    try {
      for (const def of DEFAULT_CATEGORIES) {
        try { await categoryService.createCategory(def); } catch {}
      }
      await load();
    } finally { setSubmitting(false); }
  };

  if (loading) return <LoadingState message="Loading categories…" />;
  if (error)   return <ErrorState message={error} onRetry={load} />;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {categories.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState icon="🏷️" title="No categories yet" subtitle="Organise your tasks with custom categories" />
          <Button mode="outlined" onPress={seedDefaults} style={styles.seedBtn} loading={submitting}>
            Add Default Categories
          </Button>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
              <Card.Content style={styles.cardContent}>
                <View style={[styles.colorSwatch, { backgroundColor: item.color }]} />
                <View style={styles.catInfo}>
                  <Text variant="titleMedium" style={{ color: theme.colors.onSurface }}>{item.name}</Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    {item._count?.tasks ?? 0} task{item._count?.tasks !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Button compact icon="pencil" onPress={() => openEdit(item)}>Edit</Button>
                <Button compact icon="delete" textColor="#BA1A1A" onPress={() => handleDelete(item)}>Delete</Button>
              </Card.Content>
            </Card>
          )}
        />
      )}

      <FAB icon="plus" style={[styles.fab, { backgroundColor: theme.colors.primary }]} color="#fff" onPress={openCreate} />

      {/* Create / Edit dialog */}
      <Portal>
        <Dialog visible={showCreate} onDismiss={() => setShowCreate(false)}>
          <Dialog.Title>{editCat ? 'Edit Category' : 'New Category'}</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Name" value={name} onChangeText={setName} mode="outlined" style={{ marginBottom: 16 }} maxLength={100} />
            <Text variant="labelMedium" style={{ marginBottom: 8 }}>Color</Text>
            <View style={styles.colorGrid}>
              {PRESET_COLORS.map((c) => (
                <View
                  key={c}
                  style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorSelected]}
                  onStartShouldSetResponder={() => true}
                  onResponderRelease={() => setColor(c)}
                />
              ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowCreate(false)}>Cancel</Button>
            <Button onPress={handleSave} loading={submitting}>{editCat ? 'Save' : 'Create'}</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1 },
  empty:         { flex: 1, alignItems: 'center', justifyContent: 'center' },
  seedBtn:       { marginTop: 16 },
  card:          { marginBottom: 12, borderRadius: 16 },
  cardContent:   { flexDirection: 'row', alignItems: 'center', paddingLeft: 0 },
  colorSwatch:   { width: 12, height: '100%', borderRadius: 4, marginRight: 12 },
  catInfo:       { flex: 1 },
  fab:           { position: 'absolute', right: 20, bottom: 24, borderRadius: 28 },
  colorGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingVertical: 8 },
  colorDot:      { width: 36, height: 36, borderRadius: 18 },
  colorSelected: { borderWidth: 3, borderColor: '#000' },
});
