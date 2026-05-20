export interface HistoryEntry {
  stationId: string;
  playedAt: number;
}

export interface SavedSong {
  id: string;
  title: string;
  artist: string;
  stationId: string;
  savedAt: number;
}

export interface Playlist {
  id: string;
  name: string;
  stationIds: string[];
  createdAt: number;
}
