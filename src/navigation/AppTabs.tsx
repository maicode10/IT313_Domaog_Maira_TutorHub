
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps } from 'react';
import { Text } from 'react-native';

import { useBookings } from '@/hooks/useBookings';
import type { AppTabParamList } from '@/navigation/types';
import MyBookingsScreen from '@/screens/MyBookingsScreen';
import SessionsScreen from '@/screens/SessionsScreen';
import { colors } from '@/theme/colors';

const Tab = createBottomTabNavigator<AppTabParamList>();

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<keyof AppTabParamList, IconName> = {
  Sessions: 'book-outline',
  MyBookings: 'calendar-outline',
  Profile: 'person-circle-outline',
};

const ProfilePlaceholder = () => <Text>Profile comes in Stage 4.</Text>;

export default function AppTabs() {
  const { data: bookings } = useBookings();
  const count = bookings?.length ?? 0;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Sessions" component={SessionsScreen} />

      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.white,
          },
        }}
      />

      <Tab.Screen name="Profile" component={ProfilePlaceholder} />
    </Tab.Navigator>
  );
}
