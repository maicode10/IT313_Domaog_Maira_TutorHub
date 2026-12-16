
import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { useEffect } from 'react';

import { useAuth } from '@/context/AuthContext';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import AppStack from '@/navigation/AppStack';
import AuthStack from '@/navigation/AuthStack';
import SplashScreen from '@/screens/SplashScreen';
import { setupNotifications } from '@/services/device';
import { colors } from '@/theme/colors';

const purpleTheme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.background },
};

export default function RootNavigator() {
  const { session, loading } = useAuth();
  const storesReady = useStoresHydrated();

  useEffect(() => {
    setupNotifications();
  }, []);

  if (loading || !storesReady) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={purpleTheme}>
      {session ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
