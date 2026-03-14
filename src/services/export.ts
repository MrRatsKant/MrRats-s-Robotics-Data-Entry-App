import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Session } from '../types';

const CSV_HEADERS = 'Session Number,Collector Name,Start Time,End Time,Remarks,Created At';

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

export const ExportService = {
  async generateCSV(sessions: Session[]): Promise<string> {
    const rows = sessions.map(session => {
      return [
        session.sessionNumber.toString(),
        escapeCSV(session.collectorName),
        formatDate(session.startTime),
        formatDate(session.endTime),
        escapeCSV(session.remarks),
        formatDate(session.createdAt)
      ].join(',');
    });

    return [CSV_HEADERS, ...rows].join('\n');
  },

  async exportToCSV(sessions: Session[]): Promise<{ success: boolean; message: string }> {
    try {
      if (sessions.length === 0) {
        return { success: false, message: 'No sessions to export' };
      }

      const csvContent = await this.generateCSV(sessions);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `FieldData_Export_${timestamp}.csv`;
      const cacheUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(cacheUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8
      });

      const fileInfo = await FileSystem.getInfoAsync(cacheUri);
      if (!fileInfo.exists) {
        return { success: false, message: 'Failed to create export file' };
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(cacheUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Field Data',
          UTI: 'public.comma-separated-values-text'
        });
        return { success: true, message: 'File shared successfully' };
      }

      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      if (status !== 'granted') {
        return { success: false, message: 'Storage permission not granted' };
      }

      try {
        const asset = await MediaLibrary.createAssetAsync(cacheUri);
        const album = await MediaLibrary.getAlbumAsync('FieldData Pro');
        if (album) {
          await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
        } else {
          const newAlbum = await MediaLibrary.createAlbumAsync('FieldData Pro', asset, false);
          if (newAlbum) {
            await MediaLibrary.addAssetsToAlbumAsync([asset], newAlbum, false);
          }
        }
        return { success: true, message: 'Saved to Gallery' };
      } catch (mediaError: any) {
        await Sharing.shareAsync(cacheUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Field Data',
          UTI: 'public.comma-separated-values-text'
        });
        return { success: true, message: 'File shared successfully' };
      }
    } catch (error: any) {
      console.error('Error exporting CSV:', error);
      const errorMessage = error?.message || 'Unknown error';
      return { success: false, message: `Export failed: ${errorMessage}` };
    }
  },

  async saveToCustomDirectory(sessions: Session[], directoryUri: string): Promise<{ success: boolean; message: string }> {
    try {
      if (sessions.length === 0) {
        return { success: false, message: 'No sessions to export' };
      }

      const csvContent = await this.generateCSV(sessions);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `FieldData_Export_${timestamp}.csv`;
      const cacheUri = `${FileSystem.cacheDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(cacheUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8
      });

      const destPath = directoryUri.endsWith('/') 
        ? `${directoryUri}${fileName}` 
        : directoryUri;

      await FileSystem.copyAsync({ from: cacheUri, to: destPath });

      return { success: true, message: `Saved to ${destPath}` };
    } catch (error: any) {
      console.error('Error saving to directory:', error);
      const errorMessage = error?.message || 'Unknown error';
      return { success: false, message: `Failed to save: ${errorMessage}` };
    }
  }
};