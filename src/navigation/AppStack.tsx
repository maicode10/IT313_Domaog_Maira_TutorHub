import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AppTabs from '@/navigation/AppTabs';
import { purpleHeader } from '@/navigation/navStyles';
import type { AppStackParamList } from '@/navigation/types';
import BookSessionScreen from '@/screens/BookSessionScreen';
import SessionDetailsScreen from '@/screens/SessionDetailsScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();

export default function AppStack() {
  return (
    <Stack.Navigator screenOptions={purpleHeader}>
      <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={{ title: 'Session' }}
      />
      <Stack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{ presentation: 'modal', title: 'Book session' }}
      />
    </Stack.Navigator>
  );
}
