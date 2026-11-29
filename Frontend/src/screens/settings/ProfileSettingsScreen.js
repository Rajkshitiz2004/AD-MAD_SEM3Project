import React from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import {
  Text, Avatar, Card, List, Divider, Button, useTheme, Switch,
} from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { useTheme as useAppTheme } from '../../context/ThemeContext';
import { THEME_OPTIONS, COLORS } from '../../constants';

export default function ProfileSettingsScreen({ navigation }) {
  const papertheme      = useTheme();
  const { user, logout } = useAuth();
  const { themePref, setTheme, isDark } = useAppTheme();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: papertheme.colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Profile card */}
      <Card style={[styles.profileCard, { backgroundColor: papertheme.colors.surface }]} elevation={1}>
        <Card.Content style={styles.profileContent}>
          <Avatar.Image
            size={72}
            source={user?.profilePicture ? { uri: user.profilePicture } : require('../../../assets/icon.png')}
          />
          <View style={styles.profileText}>
            <Text variant="titleLarge" style={{ color: papertheme.colors.onSurface, fontWeight: '700' }}>
              {user?.name}
            </Text>
            <Text variant="bodyMedium" style={{ color: papertheme.colors.onSurfaceVariant }}>
              {user?.email}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Theme section */}
      <List.Section>
        <List.Subheader style={{ color: papertheme.colors.primary }}>Appearance</List.Subheader>
        {THEME_OPTIONS.map((opt) => (
          <List.Item
            key={opt.key}
            title={opt.label}
            titleStyle={{ color: papertheme.colors.onSurface }}
            right={() => (
              <List.Icon
                icon={themePref === opt.key ? 'radiobox-marked' : 'radiobox-blank'}
                color={themePref === opt.key ? papertheme.colors.primary : papertheme.colors.onSurfaceVariant}
              />
            )}
            onPress={() => setTheme(opt.key)}
            style={{ backgroundColor: papertheme.colors.surface }}
          />
        ))}
      </List.Section>

      <Divider />

      {/* Navigation */}
      <List.Section>
        <List.Subheader style={{ color: papertheme.colors.primary }}>Manage</List.Subheader>
        <List.Item
          title="Categories"
          description="Create and manage task categories"
          left={(p) => <List.Icon {...p} icon="tag-multiple" color={papertheme.colors.primary} />}
          right={(p) => <List.Icon {...p} icon="chevron-right" />}
          onPress={() => navigation.navigate('Categories')}
          titleStyle={{ color: papertheme.colors.onSurface }}
          style={{ backgroundColor: papertheme.colors.surface }}
        />
        <List.Item
          title="Completed Tasks"
          description="View all your finished tasks"
          left={(p) => <List.Icon {...p} icon="check-circle-outline" color={papertheme.colors.primary} />}
          right={(p) => <List.Icon {...p} icon="chevron-right" />}
          onPress={() => navigation.navigate('CompletedTasks')}
          titleStyle={{ color: papertheme.colors.onSurface }}
          style={{ backgroundColor: papertheme.colors.surface }}
        />
      </List.Section>

      <Divider />

      {/* Account */}
      <List.Section>
        <List.Subheader style={{ color: papertheme.colors.primary }}>Account</List.Subheader>
        <List.Item
          title="Logout"
          titleStyle={{ color: '#BA1A1A' }}
          left={(p) => <List.Icon {...p} icon="logout" color="#BA1A1A" />}
          onPress={handleLogout}
          style={{ backgroundColor: papertheme.colors.surface }}
        />
      </List.Section>

      {/* App info */}
      <View style={styles.footer}>
        <Text variant="bodySmall" style={{ color: papertheme.colors.onSurfaceVariant, textAlign: 'center' }}>
          ToDo App • v1.0.0{'\n'}Built with React Native + Expo
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1 },
  profileCard:    { margin: 16, borderRadius: 16 },
  profileContent: { alignItems: 'center', paddingVertical: 20, gap: 16 },
  profileText:    { alignItems: 'center' },
  footer:         { padding: 32 },
});
