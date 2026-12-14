export type BookingErrors = { studentId?: string; topic?: string };

export function validateBooking(studentId: string, topic: string): BookingErrors {
  const errors: BookingErrors = {};
  if (!/^\d{10}$/.test(studentId.trim())) {
    errors.studentId = 'Student ID must be exactly 10 digits.';
  }
  if (topic.trim().length < 5) {
    errors.topic = 'Topic must be at least 5 characters.';
  }
  return errors;
}

export type AuthErrors = { email?: string; password?: string; confirm?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(email: string, password: string): AuthErrors {
  const errors: AuthErrors = {};
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return errors;
}

export function validateRegister(email: string, password: string, confirm: string): AuthErrors {
  const errors = validateLogin(email, password);
  if (confirm !== password) errors.confirm = 'Passwords do not match.';
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}
