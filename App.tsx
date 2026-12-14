import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import AppStack from '@/navigation/AppStack';

export default function App() {
  return (
    <NavigationContainer>
      <AppStack />
      <StatusBar style="light" />
    </NavigationContainer>
  );
}