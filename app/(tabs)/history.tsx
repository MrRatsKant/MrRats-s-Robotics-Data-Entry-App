import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { colors, spacing, borderRadius } from '../../src/utils/theme';
import { StorageService } from '../../src/services/storage';
import { ExportService } from '../../src/services/export';
import { Session } from '../../src/types';

export default function HistoryScreen() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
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
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [])
  );

  const loadSessions = async () => {
    const data = await StorageService.getSessions();
    const sorted = [...data].sort((a, b) => b.sessionNumber - a.sessionNumber);
    setSessions(sorted);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSessions();
    setRefreshing(false);
  };

  const handleDelete = (session: Session) => {
    Alert.alert(
      'Delete Session',
      `Delete Session #${session.sessionNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await StorageService.deleteSession(session.id);
            loadSessions();
          }
        }
      ]
    );
  };

  const handleExport = async () => {
    if (sessions.length === 0) {
      Alert.alert('No Data', 'No sessions to export');
      return;
    }

    setIsExporting(true);
    console.log('Starting export, sessions:', sessions.length);
    const result = await ExportService.exportToCSV(sessions);
    console.log('Export result:', result);
    setIsExporting(false);

    if (result.success) {
      Alert.alert('Success', result.message);
    } else {
      Alert.alert('Export Failed', result.message + '\n\nCode: EXPORT_ERROR');
    }
  };

  const getDuration = (startTime: string, endTime: string): string => {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    const diffMs = end - start;
    const mins = Math.floor(diffMs / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderItem = ({ item }: { item: Session }) => (
    <View style={styles.sessionCard}>
      <View style={styles.sessionHeader}>
        <View>
          <Text style={styles.sessionNumber}>#{item.sessionNumber}</Text>
          <Text style={styles.collectorName}>{item.collectorName}</Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.sessionDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Start</Text>
          <Text style={styles.detailValue}>{new Date(item.startTime).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' })}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>End</Text>
          <Text style={styles.detailValue}>{new Date(item.endTime).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' })}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Duration</Text>
          <Text style={[styles.detailValue, styles.durationValue]}>
            {getDuration(item.startTime, item.endTime)}
          </Text>
        </View>
        {item.remarks ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Notes</Text>
            <Text style={styles.detailValue} numberOfLines={1}>{item.remarks}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No Sessions</Text>
      <Text style={styles.emptySubtitle}>Start a session to begin recording data</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={[styles.contentWrapper, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.header}>
          <Text style={styles.title}>History</Text>
          <Text style={styles.subtitle}>{sessions.length} session(s)</Text>
        </View>

        <FlatList
          data={sessions}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accent}
            />
          }
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.exportButton,
              sessions.length === 0 && styles.exportButtonDisabled
            ]}
            onPress={handleExport}
            disabled={sessions.length === 0 || isExporting}
            activeOpacity={0.8}
          >
            <Text style={styles.exportButtonText}>
              {isExporting ? 'Exporting...' : 'Export All to CSV'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  contentWrapper: {
    flex: 1
  },
  header: {
    padding: spacing.md,
    paddingBottom: spacing.sm
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs
  },
  listContent: {
    padding: spacing.md,
    paddingTop: 0,
    paddingBottom: spacing.xl
  },
  sessionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm
  },
  sessionNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.accent
  },
  collectorName: {
    fontSize: 14,
    color: colors.text,
    marginTop: 2
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border
  },
  deleteButtonText: {
    color: colors.error,
    fontSize: 14
  },
  sessionDetails: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs
  },
  detailLabel: {
    width: 60,
    fontSize: 12,
    color: colors.textSecondary
  },
  detailValue: {
    flex: 1,
    fontSize: 12,
    color: colors.text
  },
  durationValue: {
    color: colors.accent,
    fontWeight: '600'
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center'
  },
  footer: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border
  },
  exportButton: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center'
  },
  exportButtonDisabled: {
    opacity: 0.5
  },
  exportButtonText: {
    color: colors.background,
    fontSize: 20,
    fontWeight: 'bold'
  }
});