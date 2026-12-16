import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import type { LoginScreenProps } from '@/navigation/types';
import { signIn } from '@/services/authApi';
import { colors } from '@/theme/colors';
import { hasErrors, validateLogin, type AuthErrors } from '@/utils/validation';

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    const found = validateLogin(email, password);
    setErrors(found);
    setMessage('');
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      await signIn(email, password);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>TutorHub</Text>
        <Text style={styles.subtitle}>Log in to book peer tutoring sessions.</Text>

        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          error={errors.password}
        />

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <PrimaryButton title="Log in" onPress={() => void handleLogin()} loading={busy} />

        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>No account yet? Register</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 48 },
  logo: { fontSize: 34, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  subtitle: { textAlign: 'center', color: colors.muted, marginBottom: 28, marginTop: 4 },
  message: {
    backgroundColor: colors.dangerLight,
    color: colors.danger,
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
    textAlign: 'center',
  },
  link: { color: colors.primary, textAlign: 'center', marginTop: 20, fontWeight: '700' },
});
