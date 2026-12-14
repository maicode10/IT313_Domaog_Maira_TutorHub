import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';
import { colors } from '@/theme/colors';

type Props = {
  mode: 'loading' | 'error';
  message: string;
  onRetry?: () => void;
};

export default function StatusView({ mode, message, onRetry }: Props) {
  return (
    <View style={styles.container}>
      {mode === 'loading' ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Text style={styles.title}>Something went wrong</Text>
      )}
      <Text style={styles.message}>{message}</Text>
      {mode === 'error' && onRetry ? <PrimaryButton title="Retry" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.danger },
  message: { marginTop: 8, color: colors.muted, textAlign: 'center' },
});