import type { Alarm } from '@halftone/state';
import { AlarmClock as AlarmIcon, Bell, BellOff, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { STATIONS } from '../../data/stations';
import { useAlarmStore } from '../../stores/alarmStore';
import { useUIStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';
import { EmptyState } from '../shared/EmptyState';
import { SidePanel } from '../shared/SidePanel';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const FADE_OPTIONS = [0, 1, 5, 10, 15];

function formatNextFire(alarm: Alarm): string {
  if (alarm.snoozedUntil && alarm.snoozedUntil > Date.now()) {
    const remaining = Math.max(0, alarm.snoozedUntil - Date.now());
    const minutes = Math.ceil(remaining / 60000);
    return `Snoozed · ${minutes}m`;
  }
  if (alarm.daysOfWeek.length === 0) return 'Once';
  return alarm.daysOfWeek.map((d) => DAY_LABELS[d]).join(' ');
}

interface DraftAlarm {
  time: string;
  stationId: string | null;
  fadeInMinutes: number;
  daysOfWeek: number[];
  label: string;
}

const DEFAULT_DRAFT: DraftAlarm = {
  time: '07:00',
  stationId: null,
  fadeInMinutes: 5,
  daysOfWeek: [],
  label: '',
};

export function AlarmClock() {
  const alarms = useAlarmStore((s) => s.alarms);
  const addAlarm = useAlarmStore((s) => s.addAlarm);
  const updateAlarm = useAlarmStore((s) => s.updateAlarm);
  const deleteAlarm = useAlarmStore((s) => s.deleteAlarm);
  const toggleAlarm = useAlarmStore((s) => s.toggleAlarm);
  const snoozeAlarm = useAlarmStore((s) => s.snoozeAlarm);
  const pushToast = useUIStore((s) => s.pushToast);
  const [draft, setDraft] = useState<DraftAlarm>(DEFAULT_DRAFT);

  const handleAdd = (): void => {
    if (!draft.stationId) {
      pushToast({
        message: 'Pick a station',
        description: 'Choose what should wake you up.',
        tone: 'warning',
      });
      return;
    }
    addAlarm({
      time: draft.time,
      stationId: draft.stationId,
      fadeInMinutes: draft.fadeInMinutes,
      daysOfWeek: draft.daysOfWeek,
      label: draft.label.trim() || undefined,
      enabled: true,
    });
    setDraft(DEFAULT_DRAFT);
  };

  const toggleDay = (day: number): void => {
    setDraft((d) => ({
      ...d,
      daysOfWeek: d.daysOfWeek.includes(day)
        ? d.daysOfWeek.filter((x) => x !== day)
        : [...d.daysOfWeek, day].sort(),
    }));
  };

  return (
    <SidePanel
      id="alarm"
      title="Alarms"
      subtitle="Wake up to a station of your choice"
      width="420px"
    >
      <div className="px-5 py-5 flex flex-col gap-6">
        <section
          aria-label="New alarm"
          className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4"
        >
          <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3 flex items-center gap-1.5">
            <Plus size={11} />
            New alarm
          </h3>

          <div className="flex items-end gap-3 mb-3">
            <label className="flex-1">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-1">
                Time
              </span>
              <input
                type="time"
                value={draft.time}
                onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))}
                className="w-full px-2 py-1.5 rounded-md bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] font-mono text-sm"
                aria-label="Alarm time"
              />
            </label>
            <label className="flex-1">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-1">
                Label
              </span>
              <input
                type="text"
                value={draft.label}
                onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
                placeholder="optional"
                className="w-full px-2 py-1.5 rounded-md bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] text-sm"
                aria-label="Alarm label"
              />
            </label>
          </div>

          <label className="block mb-3">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-1">
              Station
            </span>
            <select
              value={draft.stationId ?? ''}
              onChange={(e) => setDraft((d) => ({ ...d, stationId: e.target.value || null }))}
              className="w-full px-2 py-1.5 rounded-md bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] text-sm"
              aria-label="Station to wake to"
            >
              <option value="">Choose a station…</option>
              {STATIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.icon} {s.name}
                </option>
              ))}
            </select>
          </label>

          <div className="mb-3">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-1.5">
              Repeat
            </span>
            <div className="flex gap-1">
              {DAY_LABELS.map((label, day) => {
                const active = draft.daysOfWeek.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    aria-pressed={active}
                    aria-label={`${label} ${active ? 'on' : 'off'}`}
                    className={cn(
                      'flex-1 h-8 rounded-md text-xs font-mono border transition-colors',
                      active
                        ? 'bg-[var(--accent-purple)] border-[var(--accent-purple)] text-white'
                        : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]',
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-[var(--text-tertiary)] mt-1">
              No days selected = one-shot, disables after firing.
            </p>
          </div>

          <div className="mb-3">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mb-1.5">
              Fade-in
            </span>
            <div className="grid grid-cols-5 gap-1">
              {FADE_OPTIONS.map((m) => {
                const active = draft.fadeInMinutes === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, fadeInMinutes: m }))}
                    aria-pressed={active}
                    className={cn(
                      'py-1.5 rounded-md text-xs font-mono border transition-colors',
                      active
                        ? 'bg-[var(--accent-purple)] border-[var(--accent-purple)] text-white'
                        : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]',
                    )}
                  >
                    {m === 0 ? 'Off' : `${m}m`}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="w-full px-3 py-2 rounded-[var(--radius)] text-sm font-medium text-white bg-[var(--accent-purple)] hover:scale-[1.01] transition-transform"
          >
            Add alarm
          </button>
        </section>

        <section aria-label="Existing alarms">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-tertiary)] mb-3 flex items-center gap-1.5">
            <AlarmIcon size={11} />
            Alarms ({alarms.length})
          </h3>
          {alarms.length === 0 ? (
            <EmptyState
              icon="⏰"
              title="No alarms yet"
              description="Add one above and we'll fade in your station at the time you set."
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {alarms.map((alarm) => {
                const station = STATIONS.find((s) => s.id === alarm.stationId);
                return (
                  <li
                    key={alarm.id}
                    className={cn(
                      'rounded-[var(--radius)] border p-3 transition-colors',
                      alarm.enabled
                        ? 'border-[var(--border-hover)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)]/60 opacity-70',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-display text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                          {alarm.time}
                        </span>
                        {alarm.label && (
                          <span className="text-xs text-[var(--text-secondary)] truncate">
                            {alarm.label}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleAlarm(alarm.id)}
                          aria-label={alarm.enabled ? 'Disable alarm' : 'Enable alarm'}
                          aria-pressed={alarm.enabled}
                          className={cn(
                            'p-1.5 rounded-full transition-colors',
                            alarm.enabled
                              ? 'text-[var(--accent-yellow)]'
                              : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]',
                          )}
                        >
                          {alarm.enabled ? <Bell size={13} /> : <BellOff size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAlarm(alarm.id)}
                          aria-label="Delete alarm"
                          className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1.5">
                      <span className="font-mono">{formatNextFire(alarm)}</span>
                      <span className="opacity-50">·</span>
                      <span>{station ? `${station.icon} ${station.name}` : 'No station'}</span>
                      <span className="opacity-50">·</span>
                      <span className="font-mono">fade {alarm.fadeInMinutes}m</span>
                    </p>
                    {alarm.snoozedUntil && alarm.snoozedUntil > Date.now() && (
                      <div className="flex gap-1.5 mt-2">
                        <button
                          type="button"
                          onClick={() => updateAlarm(alarm.id, { snoozedUntil: undefined })}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Cancel snooze
                        </button>
                      </div>
                    )}
                    {alarm.enabled && (
                      <div className="flex gap-1.5 mt-2">
                        <button
                          type="button"
                          onClick={() => snoozeAlarm(alarm.id, 5)}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Snooze 5m
                        </button>
                        <button
                          type="button"
                          onClick={() => snoozeAlarm(alarm.id, 10)}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          Snooze 10m
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </SidePanel>
  );
}
