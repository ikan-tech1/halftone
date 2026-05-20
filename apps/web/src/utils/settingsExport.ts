interface ExportedSettings {
  version: number;
  exportedAt: number;
  ui?: unknown;
  player?: unknown;
  library?: unknown;
}

const STORAGE_KEYS = ['halftone-ui', 'halftone-player', 'halftone-library'];

export function exportSettings(): ExportedSettings {
  const payload: ExportedSettings = {
    version: 1,
    exportedAt: Date.now(),
  };

  try {
    const ui = localStorage.getItem('halftone-ui');
    if (ui) payload.ui = JSON.parse(ui);
  } catch (err) {
    console.warn('[settingsExport] Failed to read ui settings', err);
  }
  try {
    const player = localStorage.getItem('halftone-player');
    if (player) payload.player = JSON.parse(player);
  } catch (err) {
    console.warn('[settingsExport] Failed to read player settings', err);
  }
  try {
    const library = localStorage.getItem('halftone-library');
    if (library) payload.library = JSON.parse(library);
  } catch (err) {
    console.warn('[settingsExport] Failed to read library settings', err);
  }
  return payload;
}

export function downloadSettings(): void {
  const data = exportSettings();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().split('T')[0];
  const a = document.createElement('a');
  a.href = url;
  a.download = `halftone-settings-${today}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importSettings(payload: ExportedSettings): boolean {
  if (!payload || typeof payload !== 'object') return false;
  if (payload.ui) {
    try {
      localStorage.setItem('halftone-ui', JSON.stringify(payload.ui));
    } catch (err) {
      console.warn('[settingsExport] Failed to persist ui settings', err);
    }
  }
  if (payload.player) {
    try {
      localStorage.setItem('halftone-player', JSON.stringify(payload.player));
    } catch (err) {
      console.warn('[settingsExport] Failed to persist player settings', err);
    }
  }
  if (payload.library) {
    try {
      localStorage.setItem('halftone-library', JSON.stringify(payload.library));
    } catch (err) {
      console.warn('[settingsExport] Failed to persist library settings', err);
    }
  }
  return true;
}

export function clearAllData(): void {
  STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch (err) {
      console.warn(`[settingsExport] Failed to remove ${key}`, err);
    }
  });
}
