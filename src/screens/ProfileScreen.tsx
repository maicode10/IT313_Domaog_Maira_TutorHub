import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/authApi';
import { openAppSettings, pickPhotoFromLibrary, takePhoto, type PhotoResult } from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { colors } from '@/theme/colors';

export default function ProfileScreen() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const photoUri = useProfileStore((s) => s.photoUri);
  const setPhotoUri = useProfileStore((s) => s.setPhotoUri);
  const [loggingOut, setLoggingOut] = useState(false);

  const email = session?.user.email ?? '';

  // One place that handles every photo result: ok, canceled, denied, blocked.
  const handlePhoto = (result: PhotoResult) => {
    if (result.status === 'canceled') return; // user closed the picker: do nothing
    if (result.status === 'ok') {
      setPhotoUri(result.uri);
      return;
    }
    if (result.canAskAgain) {
      Alert.alert('Camera not allowed', 'You can allow the camera next time you tap Take photo.');
    } else {
      // Blocked: Android will not ask again, so offer Settings.
      Alert.alert('Camera is blocked', 'Turn on the camera for TutorHub in Settings.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: openAppSettings },
      ]);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      queryClient.clear(); // forget this account's cached bookings
      // No navigate() here: the RootNavigator sees session = null and shows Login by itself.
    } catch (e) {
      Alert.alert('Log out failed', e instanceof Error ? e.message : 'Please try again.');
      setLoggingOut(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel="Profile photo" />
      ) : (
        <View style={[styles.photo, styles.placeholder]}>
          <Text style={styles.placeholderText}>{email.charAt(0).toUpperCase() || '?'}</Text>
        </View>
      )}

      <Text style={styles.email}>{email}</Text>

      <PrimaryButton
        title="Choose photo"
        variant="outline"
        onPress={() => void pickPhotoFromLibrary().then(handlePhoto)}
      />
      <PrimaryButton
        title="Take photo"
        variant="outline"
        onPress={() => void takePhoto().then(handlePhoto)}
      />

      <View style={styles.spacer} />
      <PrimaryButton
        title="Log out"
        variant="danger"
        onPress={() => void handleLogout()}
        loading={loggingOut}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, alignItems: 'stretch' },
  photo: {
    width: 128,
    height: 128,
    borderRadius: 64,
    alignSelf: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
  },
  placeholder: { backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  placeholderText: { fontSize: 48, fontWeight: '800', color: colors.primary },
  email: { textAlign: 'center', marginTop: 12, marginBottom: 12, color: colors.text, fontWeight: '600' },
  spacer: { height: 24 },
});
