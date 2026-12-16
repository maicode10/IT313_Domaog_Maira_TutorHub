
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';
import { useBookSession } from '@/hooks/useBookings';
import { useSession } from '@/hooks/useSessions';
import type { BookSessionProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { hasErrors, validateBooking, type BookingErrors } from '@/utils/validation';

export default function BookSessionScreen({ route, navigation }: BookSessionProps) {
  const { sessionId } = route.params;
  const { data: session } = useSession(sessionId);
  const bookMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<BookingErrors>({});
  const [serverError, setServerError] = useState('');

  if (!session) {
    return <StatusView mode="error" message="This session was not found." />;
  }

  const handleSubmit = () => {
    const found = validateBooking(studentId, topic);
    setErrors(found);
    setServerError('');

    if (hasErrors(found)) return;

    bookMutation.mutate(
      {
        session_id: session.id,
        student_id: studentId.trim(),
        topic: topic.trim(),
      },
      {
        onSuccess: () => {
          Alert.alert('Booked!', `You are booked for ${session.subject}.`);
          navigation.goBack();
        },
        onError: (e) => setServerError(e.message),
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{session.subject}</Text>

        <Text style={styles.subtitle}>
          {session.day} {session.start_time}–{session.end_time} · {session.room}
        </Text>

        <FormField
          label="Student ID"
          placeholder="10 digits, e.g. 2024123456"
          value={studentId}
          onChangeText={setStudentId}
          keyboardType="number-pad"
          maxLength={10}
          error={errors.studentId}
        />

        <FormField
          label="Topic"
          placeholder="What do you need help with?"
          value={topic}
          onChangeText={setTopic}
          error={errors.topic}
        />

        {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

        <PrimaryButton
          title="Book session"
          onPress={handleSubmit}
          loading={bookMutation.isPending}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { color: colors.primary, fontWeight: '600', marginTop: 2, marginBottom: 18 },
  serverError: { color: colors.danger, marginBottom: 8, textAlign: 'center' },
});
