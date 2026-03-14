import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { colors } from '../../src/utils/theme';
import { StorageService } from '../../src/services/storage';

export default function TabLayout() {
  useEffect(() => {
    checkTutorial();
  }, []);

  const checkTutorial = async () => {
    const completed = await StorageService.isTutorialCompleted();
    if (!completed) {
      router.replace('/tutorial');
    }
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600'
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'New Session',
          tabBarIcon: ({ color }) => (
            <TabIcon name="plus-circle" color={color} />
          )
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => (
            <TabIcon name="history" color={color} />
          )
        }}
      />
    </Tabs>
  );
}

function TabIcon({ name, color }: { name: string; color: string }) {
  const iconMap: { [key: string]: string } = {
    'plus-circle': '+',
    'history': '☰'
  };
  
  return (
    <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 20, color }}>{iconMap[name] || '•'}</Text>
    </View>
  );
}