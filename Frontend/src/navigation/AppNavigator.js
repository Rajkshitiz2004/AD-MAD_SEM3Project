import React from 'react';
import {
  NavigationContainer,
  DefaultTheme as NavigationLightTheme,
  DarkTheme as NavigationDarkTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

import { useAuth } from '../context/AuthContext';

// Auth screens
import SplashScreen from '../screens/auth/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';

// Tab screens
import HomeDashboard from '../screens/home/HomeDashboardScreen';
import AllTasksScreen from '../screens/tasks/AllTasksScreen';
import CalendarScreen from '../screens/calendar/CalendarScreen';
import SettingsScreen from '../screens/settings/ProfileSettingsScreen';

// Stack screens
import CreateTaskScreen from '../screens/tasks/CreateTaskScreen';
import EditTaskScreen from '../screens/tasks/EditTaskScreen';
import TaskDetailsScreen from '../screens/tasks/TaskDetailsScreen';
import CategoriesScreen from '../screens/categories/CategoriesScreen';
import CompletedTasksScreen from '../screens/tasks/CompletedTasksScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Home: focused ? 'home' : 'home-outline',
            Tasks: focused ? 'checkbox-marked-circle' : 'checkbox-marked-circle-outline',
            Calendar: focused ? 'calendar-month' : 'calendar-month-outline',
            Settings: focused ? 'cog' : 'cog-outline',
          };
          return <MaterialCommunityIcons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopWidth: 0, elevation: 8 },
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.onSurface,
        headerShadowVisible: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeDashboard} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Tasks" component={AllTasksScreen} options={{ title: 'Tasks' }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ title: 'Calendar' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  const theme = useTheme();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer
      theme={{
        ...(theme.dark ? NavigationDarkTheme : NavigationLightTheme),
        dark: theme.dark,
        colors: {
          ...(theme.dark
            ? NavigationDarkTheme.colors
            : NavigationLightTheme.colors),
          primary: theme.colors.primary,
          background: theme.colors.background,
          text: theme.colors.onBackground,
          card: theme.colors.surface,
          border: theme.colors.surfaceVariant,
          notification: theme.colors.primary,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: theme.colors.surface }, headerTintColor: theme.colors.onSurface, headerShadowVisible: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="CreateTask" component={CreateTaskScreen} options={{ title: 'New Task' }} />
            <Stack.Screen name="EditTask" component={EditTaskScreen} options={{ title: 'Edit Task' }} />
            <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} options={{ title: 'Task Details' }} />
            <Stack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Categories' }} />
            <Stack.Screen name="CompletedTasks" component={CompletedTasksScreen} options={{ title: 'Completed Tasks' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
