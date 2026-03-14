import { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, spacing, borderRadius } from '../src/utils/theme';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const heartAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 4, tension: 40, useNativeDriver: true }),
      ]),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true })
    ]).start();

    const heartbeat = Animated.loop(
      Animated.sequence([
        Animated.timing(heartAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
        Animated.timing(heartAnim, { toValue: 1, duration: 500, useNativeDriver: true })
      ])
    );
    heartbeat.start();

    const timeout = setTimeout(() => {
      router.replace('/(tabs)');
    }, 4000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={[
          styles.iconWrapper,
          { 
            opacity: fadeAnim, 
            transform: [{ scale: scaleAnim }] 
          }
        ]}>
          <View style={styles.capybaraContainer}>
            <Text style={styles.capybaraEmoji}>🦫</Text>
            <View style={styles.glasses}>
              <View style={styles.glass} />
              <View style={styles.glass} />
            </View>
          </View>
        </Animated.View>

        <Animated.View style={[
          styles.textContainer,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.appName}>FieldData Pro</Text>
          
          <View style={styles.divider} />
          
          <Animated.View style={{ transform: [{ scale: heartAnim }] }}>
            <Text style={styles.madeWithLove}>Made With Love by</Text>
            <Text style={styles.creatorName}>Ritik</Text>
          </Animated.View>
        </Animated.View>
      </View>

      <View style={styles.loadingContainer}>
        <View style={styles.loadingBar}>
          <Animated.View style={[styles.loadingProgress, { width: '100%' }]} />
        </View>
        <Text style={styles.loadingText}>Loading your workspace...</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg
  },
  iconWrapper: {
    marginBottom: spacing.xl
  },
  capybaraContainer: {
    position: 'relative',
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center'
  },
  capybaraEmoji: {
    fontSize: 80,
  },
  glasses: {
    position: 'absolute',
    top: 55,
    flexDirection: 'row',
    gap: 10
  },
  glass: {
    width: 28,
    height: 18,
    backgroundColor: '#1a1a2e',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#333'
  },
  textContainer: {
    alignItems: 'center'
  },
  welcomeText: {
    fontSize: 18,
    color: colors.textSecondary,
    marginBottom: 4
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md
  },
  divider: {
    width: 60,
    height: 2,
    backgroundColor: colors.accent,
    marginBottom: spacing.lg,
    borderRadius: 1
  },
  madeWithLove: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center'
  },
  creatorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.accent,
    textAlign: 'center',
    marginTop: 4
  },
  loadingContainer: {
    padding: spacing.xl,
    alignItems: 'center'
  },
  loadingBar: {
    width: width - 80,
    height: 4,
    backgroundColor: colors.surface,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.md
  },
  loadingProgress: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 2
  },
  loadingText: {
    fontSize: 12,
    color: colors.textSecondary
  }
});