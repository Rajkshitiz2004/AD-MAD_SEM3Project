import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform, Alert } from 'react-native';
import { notificationService } from '../services';

// Configure how notifications appear when the app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  false,
  }),
});

export function useNotifications(navigation) {
  const responseListener = useRef();

  useEffect(() => {
    // Handle tapped notifications — navigate to task
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const taskId = response.notification.request.content.data?.taskId;
      if (taskId && navigation) {
        navigation.navigate('TaskDetails', { taskId });
      }
    });
    return () => {
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, [navigation]);

  return {};
}

export async function requestNotificationPermissions() {
  if (!Device.isDevice) {
    Alert.alert('Notice', 'Push notifications require a physical device.');
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('todo-reminders', {
      name:       'Task Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6750A4',
      sound:      'default',
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Notifications Disabled',
      'Enable notifications in Settings to receive task reminders.',
    );
    return false;
  }
  return true;
}

export async function getExpoPushToken() {
  try {
    const { data } = await Notifications.getExpoPushTokenAsync();
    return data;
  } catch {
    return null;
  }
}

export async function scheduleLocalNotification(reminder, task) {
  const scheduledDate = new Date(reminder.scheduledAt);
  if (scheduledDate <= new Date()) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ ${task.title}`,
      body:   task.description || 'You have a task reminder.',
      data:  { taskId: task.id, reminderId: reminder.id },
      sound: 'default',
    },
    trigger: { date: scheduledDate, channelId: 'todo-reminders' },
  });
  return id;
}

export async function cancelLocalNotification(localNotificationId) {
  if (localNotificationId) {
    await Notifications.cancelScheduledNotificationAsync(localNotificationId);
  }
}
