import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/store/authStore';
import SplashScreen from './splash';

export default function IndexScreen() {
  const { session, loading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const navigated = useRef(false);

  function onSplashFinish() {
    if (!loading && !navigated.current) {
      navigated.current = true;
      setShowSplash(false);
      if (session) {
        router.replace('/(app)/dashboard');
      } else {
        router.replace('/(auth)/login');
      }
    } else if (!navigated.current) {
      setShowSplash(false);
    }
  }

  useEffect(() => {
    if (!loading && !showSplash && !navigated.current) {
      navigated.current = true;
      if (session) {
        router.replace('/(app)/dashboard');
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [loading, session, showSplash]);

  if (showSplash) {
    return <SplashScreen onFinish={onSplashFinish} />;
  }

  return <View style={{ flex: 1 }} />;
}
