import React from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { DashboardScreen } from '../screens/habits/DashboardScreen';
import { DesktopHomeScreen } from '../screens/habits/DesktopHomeScreen';
import { HabitsScreen } from '../screens/habits/HabitsScreen';
import { DietScreen } from '../screens/diet/DietScreen';
import { FinanceScreen } from '../screens/finance/FinanceScreen';
import { GymScreen } from '../screens/gym/GymScreen';
import { accents, useTheme } from '../theme';

type TabParams = {
  Overview: undefined;
  Habits: undefined;
  Dashboard: undefined;
  Diet: undefined;
  Gym: undefined;
  Finance: undefined;
};
const Tab = createBottomTabNavigator<TabParams>();

type IconName = keyof typeof Ionicons.glyphMap;
const tabs: {
  name: keyof TabParams;
  title: string;
  icon: [IconName, IconName];
  accent: string;
  component: React.ComponentType;
}[] = [
  { name: 'Overview', title: 'Inicio', icon: ['home', 'home-outline'], accent: accents.habits, component: DesktopHomeScreen },
  { name: 'Habits', title: 'Hábitos', icon: ['checkmark-circle', 'checkmark-circle-outline'], accent: accents.habits, component: HabitsScreen },
  { name: 'Dashboard', title: 'Dashboard', icon: ['stats-chart', 'stats-chart-outline'], accent: accents.habits, component: DashboardScreen },
  { name: 'Diet', title: 'Dieta', icon: ['nutrition', 'nutrition-outline'], accent: accents.diet, component: DietScreen },
  { name: 'Gym', title: 'Gym', icon: ['barbell', 'barbell-outline'], accent: accents.gym, component: GymScreen },
  { name: 'Finance', title: 'Finanzas', icon: ['wallet', 'wallet-outline'], accent: accents.finance, component: FinanceScreen },
];

export function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width >= 900;
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.bg,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: accents.habits,
    },
  };
  const visibleTabs = desktop
    ? tabs.filter((tab) => tab.name !== 'Habits' && tab.name !== 'Dashboard')
    : tabs.filter((tab) => tab.name !== 'Overview');

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarPosition: desktop ? 'left' : 'bottom',
          tabBarVariant: desktop ? 'material' : 'uikit',
          tabBarLabelPosition: desktop ? 'beside-icon' : 'below-icon',
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: desktop
            ? {
                width: 224,
                backgroundColor: colors.surface,
                borderRightColor: colors.border,
                borderTopColor: 'transparent',
                paddingTop: 18,
              }
            : { backgroundColor: colors.surface, borderTopColor: colors.border },
          tabBarItemStyle: desktop ? { minHeight: 54, justifyContent: 'center' } : undefined,
          tabBarLabelStyle: { fontSize: desktop ? 13 : 11, fontWeight: '700' },
        }}
      >
        {visibleTabs.map((t) => (
          <Tab.Screen
            key={t.name}
            name={t.name}
            component={t.component}
            options={{
              title: t.title,
              tabBarActiveTintColor: t.accent,
              tabBarIcon: ({ focused, color, size }) => (
                <Ionicons name={focused ? t.icon[0] : t.icon[1]} size={size} color={color} />
              ),
            }}
          />
        ))}
      </Tab.Navigator>
    </NavigationContainer>
  );
}
