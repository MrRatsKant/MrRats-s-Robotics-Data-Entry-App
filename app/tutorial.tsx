import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, spacing, borderRadius } from '../src/utils/theme';
import { StorageService } from '../src/services/storage';

const { width } = Dimensions.get('window');

const PREVIEW_STYLES = {
  clockPreview: {
    backgroundColor: '#1e1e2e',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16
  },
  clockText: {
    color: '#cba6f7',
    fontSize: 32,
    fontWeight: 'bold' as const,
    fontVariant: ['tabular-nums' as const]
  },
  sessionPreview: {
    flexDirection: 'row' as const,
    gap: 8,
    marginBottom: 16
  },
  inputBox: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center' as const
  },
  inputLabel: {
    color: '#888',
    fontSize: 10,
    marginBottom: 4
  },
  inputValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold' as const
  },
  timerPreview: {
    backgroundColor: '#1e1e2e',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16
  },
  timerText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold' as const,
    fontVariant: ['tabular-nums' as const]
  },
  timePreview: {
    flexDirection: 'row' as const,
    gap: 8,
    marginBottom: 16
  },
  timeButton: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center' as const
  },
  timeButtonText: {
    color: '#888',
    fontSize: 10,
    marginBottom: 4
  },
  timeValue: {
    color: '#fff',
    fontSize: 14
  },
  savePreview: {
    backgroundColor: '#cba6f7',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center' as const,
    marginBottom: 16
  },
  saveButton: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold' as const
  },
  historyPreview: {
    backgroundColor: '#1e1e2e',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16
  },
  historyRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  historyNum: {
    color: '#cba6f7',
    fontWeight: 'bold' as const
  },
  historyName: {
    color: '#fff'
  },
  exportRow: {
    marginTop: 8,
    alignItems: 'center' as const
  },
  exportButton: {
    color: '#cba6f7',
    fontWeight: 'bold' as const,
    fontSize: 12
  }
};

interface TutorialStep {
  title: string;
  description: string;
  uiPreview?: React.ReactNode;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'System Clock',
    description: 'Real-time clock shows current time',
    uiPreview: (
      <View style={PREVIEW_STYLES.clockPreview}>
        <Text style={PREVIEW_STYLES.clockText}>12:34:56</Text>
      </View>
    )
  },
  {
    title: 'Session Details',
    description: 'Enter session number & collector name to identify your data',
    uiPreview: (
      <View style={PREVIEW_STYLES.sessionPreview}>
        <View style={PREVIEW_STYLES.inputBox}>
          <Text style={PREVIEW_STYLES.inputLabel}>Session #</Text>
          <Text style={PREVIEW_STYLES.inputValue}>001</Text>
        </View>
        <View style={PREVIEW_STYLES.inputBox}>
          <Text style={PREVIEW_STYLES.inputLabel}>Collector</Text>
          <Text style={PREVIEW_STYLES.inputValue}>Ritik</Text>
        </View>
      </View>
    )
  },
  {
    title: 'Duration Timer',
    description: 'Track elapsed time during your session',
    uiPreview: (
      <View style={PREVIEW_STYLES.timerPreview}>
        <Text style={PREVIEW_STYLES.timerText}>05:23.45</Text>
      </View>
    )
  },
  {
    title: 'Start & End Times',
    description: 'Tap to record exact start and end timestamps',
    uiPreview: (
      <View style={PREVIEW_STYLES.timePreview}>
        <View style={PREVIEW_STYLES.timeButton}>
          <Text style={PREVIEW_STYLES.timeButtonText}>START</Text>
          <Text style={PREVIEW_STYLES.timeValue}>12:30:45</Text>
        </View>
        <View style={PREVIEW_STYLES.timeButton}>
          <Text style={PREVIEW_STYLES.timeButtonText}>END</Text>
          <Text style={PREVIEW_STYLES.timeValue}>12:35:50</Text>
        </View>
      </View>
    )
  },
  {
    title: 'Save Session',
    description: 'Store your recorded session data securely',
    uiPreview: (
      <View style={PREVIEW_STYLES.savePreview}>
        <Text style={PREVIEW_STYLES.saveButton}>SAVE SESSION</Text>
      </View>
    )
  },
  {
    title: 'History & Export',
    description: 'View all saved sessions and export to CSV format',
    uiPreview: (
      <View style={PREVIEW_STYLES.historyPreview}>
        <View style={PREVIEW_STYLES.historyRow}>
          <Text style={PREVIEW_STYLES.historyNum}>#1</Text>
          <Text style={PREVIEW_STYLES.historyName}>Ritik</Text>
        </View>
        <View style={PREVIEW_STYLES.historyRow}>
          <Text style={PREVIEW_STYLES.historyNum}>#2</Text>
          <Text style={PREVIEW_STYLES.historyName}>Ritik</Text>
        </View>
        <View style={PREVIEW_STYLES.exportRow}>
          <Text style={PREVIEW_STYLES.exportButton}>Export CSV</Text>
        </View>
      </View>
    )
  }
];

export default function TutorialScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: direction === 'forward' ? -50 : 50, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 150, useNativeDriver: true })
    ]).start(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 200, useNativeDriver: true })
      ]).start();
    });
  }, [currentStep]);

  const handleNext = async () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setDirection('forward');
      setCurrentStep(currentStep + 1);
    } else {
      await StorageService.setTutorialCompleted(true);
      router.replace('/welcome');
    }
  };

  const handleSkip = async () => {
    await StorageService.setTutorialCompleted(true);
    router.replace('/welcome');
  };

  const step = TUTORIAL_STEPS[currentStep];
  const isLastStep = currentStep === TUTORIAL_STEPS.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        <View style={styles.dotsContainer}>
          {TUTORIAL_STEPS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentStep && styles.dotActive
              ]}
            />
          ))}
        </View>
        <Text style={styles.progressText}>{currentStep + 1}/{TUTORIAL_STEPS.length}</Text>
      </View>

      <View style={styles.content}>
        <Animated.View style={[
          styles.stepCard,
          {
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { scale: scaleAnim }
            ]
          }
        ]}>
          <View style={styles.iconContainer}>
            <Text style={styles.iconEmoji}>✨</Text>
          </View>
          
          {step.uiPreview && (
            <View style={styles.previewContainer}>
              {step.uiPreview}
            </View>
          )}
          
          <Text style={styles.stepTitle}>{step.title}</Text>
          <Text style={styles.stepDescription}>{step.description}</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>
            {isLastStep ? 'Continue' : 'Next'}
          </Text>
          <Text style={styles.nextArrow}>{isLastStep ? '🎉' : '→'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md
  },
  skipText: {
    color: colors.textSecondary,
    fontSize: 16
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border
  },
  dotActive: {
    backgroundColor: colors.accent,
    width: 24
  },
  progressText: {
    color: colors.textSecondary,
    fontSize: 14
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg
  },
  stepCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: width - 50,
    borderWidth: 1,
    borderColor: colors.border
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg
  },
  iconEmoji: {
    fontSize: 40
  },
  previewContainer: {
    width: '100%',
    alignItems: 'center'
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.md
  },
  stepDescription: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22
  },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing.xl
  },
  nextButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  nextButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold'
  },
  nextArrow: {
    color: colors.background,
    fontSize: 18
  }
});