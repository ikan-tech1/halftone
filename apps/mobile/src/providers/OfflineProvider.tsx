import * as FileSystem from 'expo-file-system';
import * as Network from 'expo-network';
/**
 * OfflineProvider — manages offline download queue and WiFi-only smart downloads.
 *
 * Responsibilities:
 * - Watch network state (expo-network)
 * - Queue smart-download of Today's Halftone on Wi-Fi
 * - Expose offline track cache to the rest of the app
 * - Trigger background fetch task on schedule
 */
import React, { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { MMKV } from 'react-native-mmkv';

interface DownloadRecord {
  trackId: string;
  localUri: string;
  downloadedAt: number;
  sizeBytes: number;
}

interface OfflineContextValue {
  isConnected: boolean;
  isWifi: boolean;
  downloads: DownloadRecord[];
  downloadTrack: (trackId: string, url: string) => Promise<void>;
  deleteDownload: (trackId: string) => Promise<void>;
  isDownloaded: (trackId: string) => boolean;
}

const OfflineContext = createContext<OfflineContextValue>({
  isConnected: true,
  isWifi: false,
  downloads: [],
  downloadTrack: async () => {},
  deleteDownload: async () => {},
  isDownloaded: () => false,
});

const storage = new MMKV({ id: 'halftone-offline' });
const DOWNLOADS_KEY = 'downloads';
const WIFI_ONLY_KEY = 'wifi-only-downloads';
const OFFLINE_DIR = `${FileSystem.documentDirectory}halftone-offline/`;

function loadDownloads(): DownloadRecord[] {
  const raw = storage.getString(DOWNLOADS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DownloadRecord[];
  } catch {
    return [];
  }
}

function saveDownloads(records: DownloadRecord[]) {
  storage.set(DOWNLOADS_KEY, JSON.stringify(records));
}

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = React.useState(true);
  const [isWifi, setIsWifi] = React.useState(false);
  const [downloads, setDownloads] = React.useState<DownloadRecord[]>(loadDownloads);
  const downloadTasksRef = useRef<Map<string, FileSystem.DownloadResumable>>(new Map());

  useEffect(() => {
    // Ensure offline dir exists
    void FileSystem.makeDirectoryAsync(OFFLINE_DIR, { intermediates: true });

    // Watch network state
    const checkNetwork = async () => {
      const state = await Network.getNetworkStateAsync();
      setIsConnected(state.isConnected ?? false);
      setIsWifi(state.type === Network.NetworkStateType.WIFI);
    };

    void checkNetwork();
    // Poll every 30s — expo-network doesn't have a real-time listener
    const interval = setInterval(checkNetwork, 30_000);

    return () => clearInterval(interval);
  }, []);

  // Smart-download Today's Halftone on Wi-Fi
  useEffect(() => {
    const wifiOnly = storage.getBoolean(WIFI_ONLY_KEY) ?? true;
    if (!isWifi && wifiOnly) return;
    // HALFTONE-TEAM-5: fetch Today's Halftone track list from API
    // and queue downloads here
  }, [isWifi]);

  const downloadTrack = async (trackId: string, url: string): Promise<void> => {
    const wifiOnly = storage.getBoolean(WIFI_ONLY_KEY) ?? true;
    if (wifiOnly && !isWifi) {
      throw new Error('Wi-Fi required for downloads. Change in Settings.');
    }

    const localUri = `${OFFLINE_DIR}${trackId}.mp3`;

    const task = FileSystem.createDownloadResumable(
      url,
      localUri,
      {},
      ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
        // Progress reporting — HALFTONE-TEAM-4: wire to download progress UI
      },
    );

    downloadTasksRef.current.set(trackId, task);

    try {
      const result = await task.downloadAsync();
      if (!result) throw new Error('Download failed');

      const info = await FileSystem.getInfoAsync(localUri, { size: true });
      const record: DownloadRecord = {
        trackId,
        localUri,
        downloadedAt: Date.now(),
        sizeBytes: (info as { size?: number }).size ?? 0,
      };

      const updated = [...downloads.filter((d) => d.trackId !== trackId), record];
      setDownloads(updated);
      saveDownloads(updated);
    } finally {
      downloadTasksRef.current.delete(trackId);
    }
  };

  const deleteDownload = async (trackId: string): Promise<void> => {
    const record = downloads.find((d) => d.trackId === trackId);
    if (record) {
      try {
        await FileSystem.deleteAsync(record.localUri, { idempotent: true });
      } catch {}
    }

    const updated = downloads.filter((d) => d.trackId !== trackId);
    setDownloads(updated);
    saveDownloads(updated);
  };

  const isDownloaded = (trackId: string): boolean => downloads.some((d) => d.trackId === trackId);

  return (
    <OfflineContext.Provider
      value={{
        isConnected,
        isWifi,
        downloads,
        downloadTrack,
        deleteDownload,
        isDownloaded,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => useContext(OfflineContext);
