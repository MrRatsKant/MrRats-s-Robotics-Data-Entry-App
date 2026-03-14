import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../src/utils/theme';
import { StorageService } from '../src/services/storage';

export default function RootLayout() {
  const [showTutorial, setShowTutorial] = useState<boolean | null>(null);

  useEffect(() => {
    checkTutorial();
  }, []);

  const checkTutorial = async () => {
    const completed = await StorageService.isTutorialCompleted();
    setShowTutorial(!completed);
  };

  if (showTutorial === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={colors.background} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background }
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background
  }
});