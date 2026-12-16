import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

// Shown while the saved session and the saved filter are being read (F12).
export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TutorHub</Text>
      <Text style={styles.tagline}>Peer tutoring at USTP CDO</Text>
      <ActivityIndicator color={colors.white} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  logo: { fontSize: 36, fontWeight: '800', color: colors.white },
  tagline: { marginTop: 4, color: colors.primaryLight },
  spinner: { marginTop: 24 },
});
