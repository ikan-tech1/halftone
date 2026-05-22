/**
 * Settings › DJ — /settings/dj
 *
 * HALFTONE_SPEC.md §4.10 + §3.3 voice rules:
 * - Voice toggle (SpeechSynthesis on/off)
 * - Voice persona radio chips (Default + locked PREMIUM stand-ins)
 * - Auto-speak on play toggle
 * - Personality slider (Reserved ↔ Talkative, 3 stops)
 * - Tools enabled checklist (rewrite_queue, add_to_queue, explain, recommend, take_me_somewhere)
 * - Read-only model display "OWL ALPHA · OPENROUTER" — NEVER show API key
 *
 * The user-facing surface is "DJ" — never "AI" (per spec §4.10).
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { DJPersonas } from '../../components/dj/DJPersonas';
import {
  type PersonaId,
  readPersistedPersona,
  writePersistedPersona,
} from '../../components/dj/personas';
import {
  ConfirmInline,
  ResetSection,
  SettingsPage,
  SettingsSection,
  Slider,
  Toggle,
} from '../../components/settings/EditorialSettings';
import {
  type CompanionFrequency,
  useCompanionStore,
} from '../../stores/companionStore';
import { useUIStore } from '../../stores/uiStore';
import { isBrowserTTSSupported } from '../../utils/dj-tts';

const STORAGE_KEYS = {
  voice: 'halftone:dj:voice',
  persona: 'halftone:dj:persona',
  autoSpeak: 'halftone:dj:auto-speak',
  personality: 'halftone:dj:personality',
  tools: 'halftone:dj:tools',
};

const TOOLS: Array<{ id: string; label: string; whatThisDoes: string }> = [
  {
    id: 'rewrite_queue',
    label: 'Rewrite queue',
    whatThisDoes: 'Lets the DJ reorder or replace what plays next',
  },
  {
    id: 'add_to_queue',
    label: 'Add to queue',
    whatThisDoes: 'Lets the DJ push one or more tracks into the queue',
  },
  {
    id: 'explain',
    label: 'Explain',
    whatThisDoes: 'Lets the DJ answer "why am I hearing this"',
  },
  {
    id: 'recommend',
    label: 'Recommend',
    whatThisDoes: 'Lets the DJ surface tracks based on what you said',
  },
  {
    id: 'take_me_somewhere',
    label: 'Take me somewhere',
    whatThisDoes: 'Lets the DJ plan a multi-track adventure from A to B',
  },
];

const PERSONALITY_STOPS = [
  { id: 'reserved', label: 'Reserved' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'talkative', label: 'Talkative' },
];

const COMPANION_FREQUENCY_STOPS: Array<{ id: CompanionFrequency; label: string }> = [
  { id: 'quiet', label: 'Quiet' },
  { id: 'occasional', label: 'Occasional' },
  { id: 'chatty', label: 'Chatty' },
];

const DEFAULT_TOOLS = [
  'rewrite_queue',
  'add_to_queue',
  'explain',
  'recommend',
  'take_me_somewhere',
];

function readLS(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function readToolSet(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.tools);
    if (!raw) return new Set(DEFAULT_TOOLS);
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set(DEFAULT_TOOLS);
  }
}

function writeToolSet(tools: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.tools, JSON.stringify([...tools]));
  } catch {
    // ignore
  }
}

export default function DJSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);

  const [voiceOn, setVoiceOn] = useState<boolean>(
    () => readLS(STORAGE_KEYS.voice, 'false') === 'true',
  );
  // Wave C7: the active DJ persona ("default" | "critic" | "historian").
  // Persisted via the shared persona module so /dj and /settings/dj stay
  // in lockstep across reloads.
  const [personaId, setPersonaId] = useState<PersonaId>('default');
  useEffect(() => {
    setPersonaId(readPersistedPersona());
  }, []);
  const handlePersonaChange = useCallback((next: PersonaId) => {
    setPersonaId(next);
    writePersistedPersona(next);
  }, []);

  const [autoSpeak, setAutoSpeak] = useState<boolean>(
    () => readLS(STORAGE_KEYS.autoSpeak, 'false') === 'true',
  );
  const [personalityIdx, setPersonalityIdx] = useState<number>(
    () => Number(readLS(STORAGE_KEYS.personality, '1')) || 1,
  );
  const [tools, setTools] = useState<Set<string>>(() => readToolSet());
  const [ttsSupported, setTtsSupported] = useState(true);
  const [resetConfirm, setResetConfirm] = useState(false);

  // Wave C8: companion frequency, persisted via companionStore.
  const companionFrequency = useCompanionStore((s) => s.frequency);
  const setCompanionFrequency = useCompanionStore((s) => s.setFrequency);
  const companionFrequencyIdx = useMemo(
    () => COMPANION_FREQUENCY_STOPS.findIndex((s) => s.id === companionFrequency),
    [companionFrequency],
  );

  useEffect(() => {
    setTtsSupported(isBrowserTTSSupported());
  }, []);

  useEffect(() => writeLS(STORAGE_KEYS.voice, voiceOn ? 'true' : 'false'), [voiceOn]);
  useEffect(() => writeLS(STORAGE_KEYS.autoSpeak, autoSpeak ? 'true' : 'false'), [autoSpeak]);
  useEffect(() => writeLS(STORAGE_KEYS.personality, String(personalityIdx)), [personalityIdx]);
  useEffect(() => writeToolSet(tools), [tools]);

  const toggleTool = useCallback((id: string) => {
    setTools((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    setVoiceOn(false);
    setPersonaId('default');
    writePersistedPersona('default');
    setAutoSpeak(false);
    setPersonalityIdx(1);
    setCompanionFrequency('occasional');
    setTools(new Set(DEFAULT_TOOLS));
    setResetConfirm(false);
    pushToast({ message: 'DJ reset', tone: 'info' });
  }, [pushToast, setCompanionFrequency]);

  const personalityLabel = useMemo(
    () => PERSONALITY_STOPS[personalityIdx]?.label ?? 'Balanced',
    [personalityIdx],
  );

  return (
    <SettingsPage
      section="DJ"
      title="The DJ"
      intro="Halftone's DJ doesn't just chat — it rewrites your queue, plans adventures, and explains its picks. Tune what it can do and how it sounds."
    >
      {/* Voice */}
      <SettingsSection
        kicker="Voice"
        title="How the DJ sounds"
        description="The default voice is your browser's built-in SpeechSynthesis — free, on-device, no key required. Premium personas use ElevenLabs and require an upgrade."
      >
        <Toggle
          label="Voice"
          whatThisDoes="Speak DJ messages out loud using your browser's voice"
          checked={voiceOn && ttsSupported}
          onChange={setVoiceOn}
          disabled={!ttsSupported}
        />
        {!ttsSupported && (
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            Not available in this browser
          </p>
        )}
        <div>
          <p
            style={{
              margin: 0,
              marginBottom: 14,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            DJ persona
          </p>
          <DJPersonas active={personaId} onChange={handlePersonaChange} />
          <p
            style={{
              margin: '14px 0 0',
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            Each persona changes the DJ's voice + system prompt. Browser TTS
            rate/pitch shifts to match. ElevenLabs voice ids documented for
            Premium upgrade.
          </p>
        </div>
        <Toggle
          label="Auto-speak on play"
          whatThisDoes="The DJ announces each new track as it starts"
          checked={autoSpeak}
          onChange={setAutoSpeak}
          disabled={!voiceOn || !ttsSupported}
        />
      </SettingsSection>

      {/* Personality */}
      <SettingsSection
        kicker="Personality"
        title="How much the DJ talks"
        description="From a quiet curator to a chatty radio host. Settings save instantly."
      >
        <Slider
          label="Personality"
          whatThisDoes={`Currently: ${personalityLabel}`}
          min={0}
          max={2}
          step={1}
          value={personalityIdx}
          onChange={setPersonalityIdx}
          format={(v) => PERSONALITY_STOPS[v]?.label ?? 'Balanced'}
          leftLabel="Reserved"
          rightLabel="Talkative"
        />
      </SettingsSection>

      {/* Companion (C8) */}
      <SettingsSection
        kicker="Companion"
        title="How often the booth peeks in"
        description="The companion sits on the DJ surface and occasionally surfaces one specific suggestion based on your recent plays. Dismiss any time — it goes quiet for 30 minutes."
      >
        <Slider
          label="Companion frequency"
          whatThisDoes={`Currently: ${COMPANION_FREQUENCY_STOPS[companionFrequencyIdx]?.label ?? 'Occasional'}`}
          min={0}
          max={2}
          step={1}
          value={companionFrequencyIdx === -1 ? 1 : companionFrequencyIdx}
          onChange={(idx) => {
            const stop = COMPANION_FREQUENCY_STOPS[idx];
            if (stop) setCompanionFrequency(stop.id);
          }}
          format={(v) => COMPANION_FREQUENCY_STOPS[v]?.label ?? 'Occasional'}
          leftLabel="Quiet"
          rightLabel="Chatty"
        />
      </SettingsSection>

      {/* Tools */}
      <SettingsSection
        kicker="Capabilities"
        title="What the DJ can do"
        description="Each tool unlocks one verb. Disable the ones you don't want the DJ to touch."
      >
        {TOOLS.map((tool) => (
          <Toggle
            key={tool.id}
            label={tool.label}
            whatThisDoes={tool.whatThisDoes}
            checked={tools.has(tool.id)}
            onChange={() => toggleTool(tool.id)}
          />
        ))}
      </SettingsSection>

      {/* Model */}
      <SettingsSection
        kicker="Model"
        title="Who thinks for the DJ"
        description="Owl Alpha is a free, fast streaming model on OpenRouter. The API key lives on the Halftone server — it never crosses the wire to your browser."
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '14px 18px',
            background: 'var(--ht-text)',
            color: 'var(--ht-surface)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--ht-acid-lime)',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Owl Alpha · OpenRouter
          </span>
        </div>
        <p
          style={{
            margin: 0,
            marginTop: 8,
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
          }}
        >
          Key managed server-side · not displayed
        </p>
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset DJ settings?"
            hint="Voice, persona, auto-speak, personality, and tool list all return to defaults."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset DJ" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}
