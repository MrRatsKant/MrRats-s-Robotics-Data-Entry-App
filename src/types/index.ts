export interface Session {
  id: string;
  sessionNumber: number;
  collectorName: string;
  startTime: string;
  endTime: string;
  remarks: string;
  createdAt: string;
}

export interface AppSettings {
  lastSessionNumber: number;
  collectorName: string;
}