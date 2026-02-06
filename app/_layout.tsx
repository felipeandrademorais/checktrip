import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LocaleProvider } from '@/lib/i18n/locale-context';
import { supabase } from '@/lib/supabase';

export const unstable_settings = {
  anchor: '(tabs)',
};

/**
 * Custom navigation themes for Flat Design
 */
const FlatLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.light.primary,
    background: Colors.light.background,
    card: Colors.light.surface,
    text: Colors.light.text,
    border: Colors.light.border,
    notification: Colors.light.danger,
  },
};

const FlatDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.dark.primary,
    background: Colors.dark.background,
    card: Colors.dark.surface,
    text: Colors.dark.text,
    border: Colors.dark.border,
    notification: Colors.dark.danger,
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, loading, segments, router]);

  useEffect(() => {
    if (session?.user?.email) {
      void supabase.rpc('sync_my_profile', { p_email: session.user.email });
    }
  }, [session?.user?.email]);

  if (loading) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.background,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LocaleProvider>
        <ThemeProvider value={colorScheme === 'dark' ? FlatDarkTheme : FlatLightTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              headerStyle: {
                backgroundColor: colors.background,
              },
              headerTintColor: colors.text,
              headerTitleStyle: {
                fontWeight: '600',
              },
              headerShadowVisible: false,
              contentStyle: {
                backgroundColor: colors.background,
              },
            }}
          >
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="trip/[id]"
              options={{
                headerShown: true,
                title: 'Trip',
                headerBackTitle: 'Trips',
              }}
            />
            <Stack.Screen
              name="new-trip"
              options={{
                headerShown: true,
                title: 'New Trip',
                headerBackTitle: 'Trips',
              }}
            />
            <Stack.Screen
              name="share/[tripId]"
              options={{
                headerShown: true,
                title: 'Share Trip',
                headerBackTitle: 'Trip',
              }}
            />
            <Stack.Screen
              name="edit-trip/[id]"
              options={{
                headerShown: true,
                title: 'Edit Trip',
                headerBackTitle: 'Trip',
              }}
            />
            <Stack.Screen
              name="templates/index"
              options={{
                headerShown: true,
                title: 'My templates',
                headerBackTitle: 'Profile',
              }}
            />
            <Stack.Screen
              name="templates/[id]"
              options={{
                headerShown: true,
                title: 'Edit template',
                headerBackTitle: 'My templates',
              }}
            />
          </Stack>
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        </ThemeProvider>
      </LocaleProvider>
    </GestureHandlerRootView>
  );
}
