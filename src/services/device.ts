import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

// Every device feature returns one of these, so screens can handle each case.
export type PhotoResult =
  | { status: 'ok'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied'; canAskAgain: boolean };

export type PositionResult =
  | { status: 'ok'; lat: number; lng: number }
  | { status: 'denied'; canAskAgain: boolean };

const PHOTO_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1], // square crop
  quality: 0.7,
};

// Library: modern Android and iOS use a system picker, so no permission is needed.
export async function pickPhotoFromLibrary(): Promise<PhotoResult> {
  const result = await ImagePicker.launchImageLibraryAsync(PHOTO_OPTIONS);
  if (result.canceled) return { status: 'canceled' }; // check canceled first
  return { status: 'ok', uri: result.assets[0].uri };
}

// Camera: ask for permission only now, when the button is tapped.
export async function takePhoto(): Promise<PhotoResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return { status: 'denied', canAskAgain: permission.canAskAgain };
  }
  const result = await ImagePicker.launchCameraAsync(PHOTO_OPTIONS);
  if (result.canceled) return { status: 'canceled' };
  return { status: 'ok', uri: result.assets[0].uri };
}

export async function getCurrentPosition(): Promise<PositionResult> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    return { status: 'denied', canAskAgain: permission.canAskAgain };
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return { status: 'ok', lat: position.coords.latitude, lng: position.coords.longitude };
}

// "Blocked" means the user said no and checked "don't ask again".
// The only way back is the phone's Settings app.
export function openAppSettings(): void {
  void Linking.openSettings();
}

// Show reminders even while the app is open.
export function setupNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const REMINDER_CHANNEL = 'reminders';

// Creates the Android channel once. Returns false if the phone refused,
// so the reminder can still be sent on the default channel.
let channelReady: boolean | null = null;

async function ensureReminderChannel(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  if (channelReady !== null) return channelReady;

  try {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
      name: 'Session reminders',
      description: 'Reminders for your tutoring sessions',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6D28D9',
      enableVibrate: true,
      showBadge: false,
    });
    channelReady = true;
  } catch (e) {
    console.warn('Could not create reminder channel, using default:', e);
    channelReady = false;
  }
  return channelReady;
}

// Returns the notification id, or null when permission was refused.
export async function scheduleReminder(
  subject: string,
  room: string,
  seconds = 5, // a few seconds so it is easy to test on video
): Promise<string | null> {
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) return null;

  const useChannel = await ensureReminderChannel();

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Tutoring reminder',
      body: `${subject} is coming up in ${room}.`,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      ...(useChannel && Platform.OS === 'android' ? { channelId: REMINDER_CHANNEL } : {}),
    },
  });
}

export async function cancelReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}