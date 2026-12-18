import '../src/global.css';
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';
import { AppProvider } from '../src/context/AppContext';
import { ReadingThemeProvider, useTheme } from '../src/context/ThemeContext';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { ApiError } from '../src/services/httpClient';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

function RootContent() {
  const { palette, isThemeLoaded, statusBarStyle } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    'CormorantGaramond-Regular': require('../assets/fonts/CormorantGaramond-Regular.ttf'),
    'CormorantGaramond-SemiBold': require('../assets/fonts/CormorantGaramond-SemiBold.ttf'),
    'CormorantGaramond-Italic': require('../assets/fonts/CormorantGaramond-Italic.ttf'),
  });

  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    async function prepare() {
      try {
        const v = await AsyncStorage.getItem('onboarding_complete');
        setShowOnboarding(v !== 'true');
      } catch {
        setShowOnboarding(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    if ((fontsLoaded || fontError) && showOnboarding !== null && isThemeLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, showOnboarding, isThemeLoaded]);

  if ((!fontsLoaded && !fontError) || showOnboarding === null || !isThemeLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StatusBar style={statusBarStyle} />
        <ActivityIndicator size="large" color={palette.primary} />
      </View>
    );
  }

  if (showOnboarding) {
    const Onboarding = require('./onboarding').default;
    return (
      <>
        <StatusBar style={statusBarStyle} />
        <Onboarding onComplete={() => setShowOnboarding(false)} />
      </>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar style={statusBarStyle} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: palette.surface },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="verse/[id]" options={{ headerShown: false }} />
          </Stack>
        </AppProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <ReadingThemeProvider>
        <RootContent />
      </ReadingThemeProvider>
    </ErrorBoundary>
  );
}
