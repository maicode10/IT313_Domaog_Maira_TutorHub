import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';

import AppStack from '@/navigation/AppStack';
import { queryClient } from '@/services/queryClient';
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <AppStack />
        <StatusBar style="light" />
      </NavigationContainer>
    </QueryClientProvider>
  );
}
