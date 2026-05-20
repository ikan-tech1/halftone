import type { Alarm } from '@halftone/state';
import { useEffect, useRef } from 'react';
import { STATIONS } from '../data/stations';
import { useAlarmStore } from '../stores/alarmStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function shouldFireToday(alarm: Alarm, now: Date): boolean {
  if (!alarm.enabled) return false;
  if (alarm.daysOfWeek.length > 0 && !alarm.daysOfWeek.includes(now.getDay())) return false;
  if (alarm.lastFiredOn === todayKey()) return false;
  return true;
}

function alarmTimeMinutes(time: string): number | null {
  const [h, m] = time.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

/**
 * Linear volume ramp from 0 → target over `minutes`. Updates the Howl volume
 * directly so we don't interfere with the user's saved volume value.
 */
function fadeIn(targetVolume: number, minutes: number): void {
  const player = usePlayerStore.getState();
  const sound = player.sound;
  if (!sound) return;
  const start = Date.now();
  const durationMs = Math.max(0, minutes) * 60_000;
  if (durationMs === 0) {
    try {
      sound.volume(targetVolume);
    } catch (err) {
      console.warn('[useAlarm] Failed to set volume', err);
    }
    return;
  }
  try {
    sound.volume(0);
  } catch (err) {
    console.warn('[useAlarm] Failed to reset volume', err);
  }
  const id = window.setInterval(() => {
    const elapsed = Date.now() - start;
    const progress = Math.min(1, elapsed / durationMs);
    const value = targetVolume * progress;
    const live = usePlayerStore.getState().sound;
    if (!live) {
      window.clearInterval(id);
      return;
    }
    try {
      live.volume(value);
    } catch (err) {
      console.warn('[useAlarm] Failed to ramp volume', err);
    }
    if (progress >= 1) window.clearInterval(id);
  }, 250);
}

function triggerAlarm(alarm: Alarm): void {
  const station = STATIONS.find((s) => s.id === alarm.stationId) ?? STATIONS[0];
  if (!station) return;
  const player = usePlayerStore.getState();
  player.setStation(station, { skipCrossfade: true });
  const targetVolume = player.volume;
  // Give the stream a moment to load before fading in.
  window.setTimeout(() => fadeIn(targetVolume, alarm.fadeInMinutes), 1500);
  useUIStore.getState().pushToast({
    message: alarm.label ? `Alarm · ${alarm.label}` : `Alarm at ${alarm.time}`,
    description: `Waking up to ${station.name}.`,
    tone: 'info',
  });
}

/** Polls active alarms once per second and fires the first one due. */
export function useAlarm(): void {
  const fired = useRef(new Set<string>());

  useEffect(() => {
    const tick = (): void => {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const { alarms, updateAlarm } = useAlarmStore.getState();
      alarms.forEach((alarm) => {
        // Snooze takes precedence over the scheduled time.
        if (alarm.snoozedUntil && alarm.snoozedUntil <= Date.now()) {
          if (!fired.current.has(alarm.id)) {
            fired.current.add(alarm.id);
            triggerAlarm(alarm);
            updateAlarm(alarm.id, { snoozedUntil: undefined, lastFiredOn: todayKey() });
            window.setTimeout(() => fired.current.delete(alarm.id), 90_000);
          }
          return;
        }
        if (!shouldFireToday(alarm, now)) return;
        const target = alarmTimeMinutes(alarm.time);
        if (target === null) return;
        if (nowMinutes !== target) return;
        if (fired.current.has(alarm.id)) return;
        fired.current.add(alarm.id);
        triggerAlarm(alarm);
        // For one-shot alarms (no days), disable after firing so we don't repeat next day.
        if (alarm.daysOfWeek.length === 0) {
          updateAlarm(alarm.id, { enabled: false, lastFiredOn: todayKey() });
        } else {
          updateAlarm(alarm.id, { lastFiredOn: todayKey() });
        }
        window.setTimeout(() => fired.current.delete(alarm.id), 90_000);
      });
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
}

/** Compute the next alarm to fire (used for player bar display). */
export function getNextAlarm(alarms: Alarm[]): Alarm | null {
  const now = new Date();
  const candidates = alarms
    .filter((a) => a.enabled)
    .map((alarm) => {
      // Compute next firing timestamp in ms.
      const [h, m] = alarm.time.split(':').map(Number);
      if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
      let next = new Date(now);
      next.setHours(h, m, 0, 0);
      if (alarm.snoozedUntil && alarm.snoozedUntil > Date.now()) {
        next = new Date(alarm.snoozedUntil);
      } else if (next.getTime() <= now.getTime()) {
        next.setDate(next.getDate() + 1);
      }
      // If repeats are set, advance until we hit a matching day.
      if (alarm.daysOfWeek.length > 0) {
        let safety = 0;
        while (!alarm.daysOfWeek.includes(next.getDay()) && safety < 8) {
          next.setDate(next.getDate() + 1);
          safety += 1;
        }
      }
      return { alarm, next: next.getTime() };
    })
    .filter((x): x is { alarm: Alarm; next: number } => Boolean(x))
    .sort((a, b) => a.next - b.next);
  return candidates[0]?.alarm ?? null;
}
