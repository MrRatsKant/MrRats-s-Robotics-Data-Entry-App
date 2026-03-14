import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Session, AppSettings } from '../types';

const SESSIONS_KEY = '@ratsgripper_sessions';
const SETTINGS_KEY = '@ratsgripper_settings';
const TUTORIAL_KEY = '@ratsgripper_tutorial_completed';

interface StorageResult {
  success: boolean;
  error?: string;
}

export const StorageService = {
  async getSessions(): Promise<Session[]> {
    try {
      const data = await AsyncStorage.getItem(SESSIONS_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting sessions:', error);
      return [];
    }
  },

  async saveSession(session: Session): Promise<StorageResult> {
    try {
      const sessions = await this.getSessions();
      sessions.push(session);
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      
      const settings = await this.getSettings();
      settings.lastSessionNumber = session.sessionNumber;
      await this.saveSettings(settings);
      
      return { success: true };
    } catch (error: any) {
      console.error('Error saving session:', error?.message || error);
      return { success: false, error: error?.message || 'Unknown error' };
    }
  },

  async deleteSession(sessionId: string): Promise<boolean> {
    try {
      const sessions = await this.getSessions();
      const filtered = sessions.filter(s => s.id !== sessionId);
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting session:', error);
      return false;
    }
  },

  async getSettings(): Promise<AppSettings> {
    try {
      const data = await AsyncStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : { lastSessionNumber: 0, collectorName: '' };
    } catch (error) {
      console.error('Error getting settings:', error);
      return { lastSessionNumber: 0, collectorName: '' };
    }
  },

  async saveSettings(settings: AppSettings): Promise<boolean> {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Error saving settings:', error);
      return false;
    }
  },

  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  },

  async clearAllData(): Promise<boolean> {
    try {
      await AsyncStorage.multiRemove([SESSIONS_KEY, SETTINGS_KEY, TUTORIAL_KEY]);
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  },

  async isTutorialCompleted(): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(TUTORIAL_KEY);
      return data === 'true';
    } catch (error) {
      return false;
    }
  },

  async setTutorialCompleted(completed: boolean): Promise<boolean> {
    try {
      await AsyncStorage.setItem(TUTORIAL_KEY, completed.toString());
      return true;
    } catch (error) {
      return false;
    }
  }
};

const CSV_HEADERS = 'Session Number,Collector Name,Start Time,End Time,Duration (min),Remarks,Created At';

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString();
}

function getDurationMinutes(startTime: string, endTime: string): string {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const diffMs = end - start;
  const diffMins = (diffMs / 60000).toFixed(2);
  return diffMins;
}

export const ExportService = {
  async generateCSV(sessions: Session[]): Promise<string> {
    const rows = sessions.map(session => {
      return [
        session.sessionNumber.toString(),
        escapeCSV(session.collectorName),
        formatDate(session.startTime),
        formatDate(session.endTime),
        getDurationMinutes(session.startTime, session.endTime),
        escapeCSV(session.remarks),
        formatDate(session.createdAt)
      ].join(',');
    });

    return [CSV_HEADERS, ...rows].join('\n');
  },

  async exportToCSV(sessions: Session[]): Promise<{ success: boolean; message: string }> {
    try {
      console.log('=== EXPORT START ===');
      console.log('Sessions count:', sessions.length);
      
      if (sessions.length === 0) {
        return { success: false, message: 'No sessions to export' };
      }

      // Generate CSV
      const csvContent = await this.generateCSV(sessions);
      console.log('CSV length:', csvContent.length);
      
      // Create filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `RatsGripperData_${timestamp}.csv`;
      
      // Check document directory
      const docDir = FileSystem.documentDirectory;
      console.log('Document directory:', docDir);
      
      if (!docDir) {
        return { success: false, message: 'Error: Document directory not available' };
      }
      
      const fileUri = docDir + fileName;
      console.log('Full file path:', fileUri);

      // Write file
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8
      });
      console.log('File written');

      // Check if sharing is available
      const canShare = await Sharing.isAvailableAsync();
      console.log('Can share:', canShare);
      
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Data',
          UTI: 'public.comma-separated-values-text'
        });
        return { success: true, message: 'Exported via share' };
      }

      return { success: true, message: 'Saved to Documents' };
    } catch (error: any) {
      console.error('=== EXPORT ERROR ===');
      console.error('Error type:', typeof error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      console.error('Full error:', error);
      
      let errorDetails = 'Unknown error';
      if (error?.message) {
        errorDetails = error.message;
      } else if (typeof error === 'string') {
        errorDetails = error;
      }
      
      return { success: false, message: `Export failed: ${errorDetails}` };
    }
  }
};