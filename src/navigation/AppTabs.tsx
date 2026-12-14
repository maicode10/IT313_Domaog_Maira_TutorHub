import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps } from 'react';
import { Text } from 'react-native';

import type { AppTabParamList } from '@/navigation/types';
import SessionsScreen from '@/screens/SessionsScreen';
import { colors } from '@/theme/colors';

const Tab = createBottomTabNavigator<AppTabParamList>();

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<keyof AppTabParamList, IconName> = {
  Sessions: 'book-outline',
  MyBookings: 'calendar-outline',
  Profile: 'person-circle-outline',
};

const MyBookingsPlaceholder = () => <Text>My Bookings comes in Stage 4.</Text>;
const ProfilePlaceholder = () => <Text>Profile comes in Stage 4.</Text>;

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Sessions" component={SessionsScreen} />
      <Tab.Screen name="MyBookings" component={MyBookingsPlaceholder} options={{ title: 'My Bookings' }} />
      <Tab.Screen name="Profile" component={ProfilePlaceholder} />
    </Tab.Navigator>
  );
}
