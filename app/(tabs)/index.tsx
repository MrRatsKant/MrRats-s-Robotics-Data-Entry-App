import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 15);
};

import { colors, spacing, borderRadius } from '../../src/utils/theme';
import { StorageService } from '../../src/services/storage';
import { Session } from '../../src/types';

export default function NewSessionScreen() {
  const [sessionNumber, setSessionNumber] = useState('');
  const [collectorName, setCollectorName] = useState('');
  const [startTime, setStartTime] = useState<string | null>(null);
  const [endTime, setEndTime] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    loadSettings();
    updateClock();
    clockRef.current = setInterval(updateClock, 100);
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true
      })
    ]).start();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (clockRef.current) clearInterval(clockRef.current);
    };
  }, []);

  const updateClock = () => {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    const s = now.getSeconds().toString().padStart(2, '0');
    setCurrentTime(`${h}:${m}:${s}`);
  };

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - elapsedMs;
      timerRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startTimeRef.current);
      }, 10);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const loadSettings = async () => {
    const settings = await StorageService.getSettings();
    if (settings.lastSessionNumber > 0) {
      setSessionNumber((settings.lastSessionNumber + 1).toString());
    }
    setCollectorName(settings.collectorName);
  };

  const formatDuration = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const millis = Math.floor((ms % 1000) / 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${millis.toString().padStart(2, '0')}`;
  };

  const formatTimeWithMs = (isoString: string | null): string => {
    if (!isoString) return '--:--:--';
    const date = new Date(isoString);
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    const s = date.getSeconds().toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleStartSession = () => {
    const now = new Date().toISOString();
    setStartTime(now);
    setElapsedMs(0);
    setIsRunning(true);
  };

  const handleEndSession = () => {
    const now = new Date().toISOString();
    setEndTime(now);
    setIsRunning(false);
  };

  const handleSave = async () => {
    const sessionNum = parseInt(sessionNumber, 10);
    
    if (!sessionNumber.trim()) {
      Alert.alert('Error', 'Please enter session number');
      return;
    }
    if (isNaN(sessionNum)) {
      Alert.alert('Error', 'Session number must be a number');
      return;
    }
    if (!collectorName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!startTime) {
      Alert.alert('Error', 'Please start a session first');
      return;
    }
    if (!endTime) {
      Alert.alert('Error', 'Please end the session first');
      return;
    }

    setIsSaving(true);

    try {
      const session: Session = {
        id: generateId(),
        sessionNumber: sessionNum,
        collectorName: collectorName.trim(),
        startTime,
        endTime,
        remarks: remarks.trim(),
        createdAt: new Date().toISOString()
      };

      console.log('Attempting to save session...');
      const result = await StorageService.saveSession(session);
      console.log('Save result:', result);

      if (result.success) {
        Alert.alert('Success', 'Session saved successfully', [
          {
            text: 'OK',
            onPress: () => {
              setSessionNumber((sessionNum + 1).toString());
              setStartTime(null);
              setEndTime(null);
              setElapsedMs(0);
              setIsRunning(false);
              setRemarks('');
              StorageService.saveSettings({
                lastSessionNumber: sessionNum,
                collectorName: collectorName.trim()
              });
            }
          }
        ]);
      } else {
        Alert.alert('Error', `Failed to save: ${result.error || 'Unknown error'}`);
      }
    } catch (error: any) {
      Alert.alert('Error', `Error: ${error?.message || 'Unknown error'}`);
    }

    setIsSaving(false);
  };

  const handleReset = () => {
    setStartTime(null);
    setEndTime(null);
    setElapsedMs(0);
    setIsRunning(false);
    setRemarks('');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            <Text style={styles.title}>New Session</Text>

            <View style={styles.clockCard}>
              <Text style={styles.clockValue}>{currentTime}</Text>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Session #</Text>
                <TextInput
                  style={styles.sessionInput}
                  value={sessionNumber}
                  onChangeText={setSessionNumber}
                  placeholder="1"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  selectionColor={colors.accent}
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.label}>Collector Name</Text>
                <TextInput
                  style={styles.input}
                  value={collectorName}
                  onChangeText={setCollectorName}
                  placeholder="Your name"
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="words"
                />
              </View>
            </View>

            <View style={styles.timerCard}>
              <Text style={styles.timerLabel}>Duration</Text>
              <Text style={[styles.timerValue, isRunning && styles.timerRunning]}>
                {formatDuration(elapsedMs)}
              </Text>
            </View>

            <View style={styles.buttonGroup}>
              <View style={styles.timeButtonWrapper}>
                <Text style={styles.timeButtonLabel}>START TIME</Text>
                <View style={styles.timestampBox}>
                  <Text style={[styles.timestampValue, startTime && styles.timestampRecorded]}>
                    {startTime ? formatTimeWithMs(startTime) : '--:--:--'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.actionButton, startTime && styles.buttonDisabled]}
                  onPress={handleStartSession}
                  disabled={!!startTime}
                  activeOpacity={0.7}
                >
                  <Text style={styles.actionButtonText}>
                    {startTime ? 'Started' : 'Start'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.timeButtonWrapper}>
                <Text style={styles.timeButtonLabel}>END TIME</Text>
                <View style={styles.timestampBox}>
                  <Text style={[styles.timestampValue, endTime && styles.timestampRecorded]}>
                    {endTime ? formatTimeWithMs(endTime) : '--:--:--'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.actionButton, 
                    !startTime && styles.buttonDisabled,
                    endTime && styles.buttonCompleted,
                    startTime && !endTime && styles.buttonEndActive
                  ]}
                  onPress={handleEndSession}
                  disabled={!startTime || !!endTime}
                  activeOpacity={0.7}
                >
                  <Text style={styles.actionButtonText}>
                    {endTime ? 'Ended' : !startTime ? 'Start First' : 'End'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.remarksCard}>
              <Text style={styles.label}>Remarks</Text>
              <TextInput
                style={styles.remarksInput}
                value={remarks}
                onChangeText={setRemarks}
                placeholder="Add notes..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={handleReset}
                activeOpacity={0.7}
              >
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={isSaving}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>
                  {isSaving ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  keyboardView: {
    flex: 1
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.lg
  },
  clockCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.accent + '40',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  clockValue: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.accent,
    fontVariant: ['tabular-nums']
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md
  },
  inputHalf: {
    flex: 1
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs
  },
  sessionInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    color: colors.text,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: colors.border
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border
  },
  timerCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border
  },
  timerLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  timerValue: {
    fontSize: 44,
    fontWeight: 'bold',
    color: colors.text,
    fontVariant: ['tabular-nums']
  },
  timerRunning: {
    color: colors.accent
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md
  },
  timeButtonWrapper: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center'
  },
  timeButtonLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs
  },
  timeDisplay: {
    fontSize: 16,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
    marginBottom: spacing.sm
  },
  timeRecorded: {
    color: colors.text,
    fontWeight: '600'
  },
  timestampBox: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center'
  },
  timestampValue: {
    fontSize: 18,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
    fontWeight: '400'
  },
  timestampRecorded: {
    color: colors.accent,
    fontWeight: 'bold'
  },
  actionButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    minWidth: 140,
    alignItems: 'center'
  },
  actionButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: 'bold'
  },
  buttonDisabled: {
    backgroundColor: colors.border
  },
  buttonEndActive: {
    backgroundColor: '#f38ba8'
  },
  buttonCompleted: {
    backgroundColor: colors.success
  },
  remarksCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md
  },
  remarksInput: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    color: colors.text,
    fontSize: 14,
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.border
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md
  },
  resetButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border
  },
  resetButtonText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold'
  },
  saveButton: {
    flex: 2,
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center'
  },
  saveButtonDisabled: {
    opacity: 0.6
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 20,
    fontWeight: 'bold'
  }
});