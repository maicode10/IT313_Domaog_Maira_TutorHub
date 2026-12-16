import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import type { RegisterScreenProps } from '@/navigation/types';
import { signUp } from '@/services/authApi';
import { colors } from '@/theme/colors';
import { hasErrors, validateRegister, type AuthErrors } from '@/utils/validation';

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    const found = validateRegister(email, password, confirm);
    setErrors(found);
    setMessage('');
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      const signedIn = await signUp(email, password);
      if (!signedIn) {
        // Email confirmation is on in Supabase: no session yet.
        Alert.alert('Check your email', 'Confirm your email address, then log in.');
        navigation.goBack();
      }
      // If signedIn is true, the navigator switches to the tabs by itself.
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
        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />
        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          error={errors.password}
        />
        <FormField
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          error={errors.confirm}
        />

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <PrimaryButton title="Create account" onPress={() => void handleRegister()} loading={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24 },
  message: {
    backgroundColor: colors.dangerLight,
    color: colors.danger,
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
    textAlign: 'center',
  },
});
