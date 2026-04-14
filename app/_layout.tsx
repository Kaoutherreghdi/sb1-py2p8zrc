import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '@/store/authStore';
import { ChildProvider } from '@/store/childStore';
import { AlertProvider } from '@/store/alertStore';

export default function RootLayout() {
  useFrameworkReady();

  return (
    <AuthProvider>
      <ChildProvider>
        <AlertProvider>
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(app)" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </AlertProvider>
      </ChildProvider>
    </AuthProvider>
  );
}
