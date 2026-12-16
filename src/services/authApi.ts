import type { Session } from '@supabase/supabase-js';

import { supabase } from '@/services/supabase';
export function friendlyAuthMessage(raw: string): string {
  const text = raw.toLowerCase();
  if (text.includes('invalid login credentials')) return 'Wrong email or password.';
  if (text.includes('already registered')) return 'That email already has an account. Try logging in.';
  if (text.includes('email not confirmed')) return 'Please confirm your email first, then log in.';
  if (text.includes('network') || text.includes('fetch')) {
    return 'No internet connection. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthMessage(error.message));
}

export async function signUp(email: string, password: string): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthMessage(error.message));
  return data.session !== null;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error('Could not log out. Please try again.');
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// Calls the callback every time the user logs in or out. Returns a function that stops listening.
export function onAuthChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}
