import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { colors } from '@/theme/colors';

export const purpleHeader: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: '700' },
  contentStyle: { backgroundColor: colors.background },
};
