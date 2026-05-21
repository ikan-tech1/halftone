/**
 * DJ tab — conversational AI DJ with expo-speech TTS.
 *
 * DESIGN_MANIFESTO §2: "Es Devlin for the stadium moments — visualizer, AI DJ reveal."
 * The DJ panel uses Press Black surface + Neue Machina (Space Grotesk) — machine aesthetic,
 * not editorial.
 *
 * Features:
 *  - expo-speech for default DJ voice (browser-equivalent of Web Speech API)
 *  - Voice toggle in this screen (on/off). Full provider toggle lives in Settings/DJ.
 *  - Same chat UI shape as web /dj route.
 *  - Greeting from DESIGN_MANIFESTO §7 canonical voice.
 *  - Steering chips: "More like this / Make it brighter / Go deeper / Slow it down"
 *  - Trust line: "STEERED BY YOU, NOT THE LABEL · SONNET 4.6"
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Speech from 'expo-speech';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing, typography } from '../../utils/tokens';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface DJMessage {
  id: string;
  role: 'user' | 'dj';
  content: string;
  timestamp: Date;
}

// ---------------------------------------------------------------------------
// Steering chips — the conversational shortcuts
// ---------------------------------------------------------------------------
const STEERING_CHIPS = [
  'More like this',
  'Make it brighter',
  'Go deeper',
  'Slow it down',
  'Something I know',
  'Surprise me',
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function DJScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<DJMessage[]>([
    {
      id: '0',
      role: 'dj',
      content:
        "Hi. I've been listening to what you've been listening to. Here's an hour I think you'll like. I'll talk a little between tracks. Skip me anytime.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // DJ screen always uses Press Black — machine aesthetic
  const surface = colors.pressBlack;

  // ---------------------------------------------------------------------------
  // Speak a DJ message via expo-speech
  // ---------------------------------------------------------------------------
  const speak = useCallback(
    (text: string) => {
      if (!voiceEnabled) return;
      Speech.stop();
      setIsSpeaking(true);
      Speech.speak(text, {
        language: 'en-US',
        rate: 0.9,
        pitch: 0.95,
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [voiceEnabled],
  );

  // Speak the greeting on mount
  useEffect(() => {
    speak(messages[0].content);
    return () => {
      Speech.stop();
    };
  }, []);

  // ---------------------------------------------------------------------------
  // Send a message (user utterance → simulated DJ response)
  // ---------------------------------------------------------------------------
  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const userMsg: DJMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: trimmed,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');

      // HALFTONE-TEAM-5: replace stub with real DJ WebSocket Durable Object call.
      // const ws = useDJSession();
      // ws.send({ type: 'utterance', text: trimmed });
      //
      // Stub response so the UI is fully functional without a backend:
      const djReply: DJMessage = {
        id: (Date.now() + 1).toString(),
        role: 'dj',
        content: "Got it. Steering toward that. Give it two tracks.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, djReply]);
      speak(djReply.content);
    },
    [speak],
  );

  const handleChip = useCallback(
    (chip: string) => sendMessage(chip),
    [sendMessage],
  );

  const toggleVoice = useCallback(() => {
    if (isSpeaking) Speech.stop();
    setVoiceEnabled((v) => !v);
  }, [isSpeaking]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: surface }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* ── Header — Neue Machina / Space Grotesk, machine voice ── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.djLabel}>AI DJ</Text>
          {/* Live indicator dot */}
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isSpeaking ? colors.risographOrange : colors.acidLime },
            ]}
          />
        </View>

        {/* Voice toggle */}
        <TouchableOpacity
          style={[
            styles.voiceToggle,
            {
              borderColor: voiceEnabled
                ? colors.acidLime
                : 'rgba(244,239,230,0.2)',
            },
          ]}
          onPress={toggleVoice}
          accessibilityRole="switch"
          accessibilityLabel={voiceEnabled ? 'Voice on. Tap to mute.' : 'Voice off. Tap to unmute.'}
          accessibilityState={{ checked: voiceEnabled }}
        >
          <Text
            style={[
              styles.voiceToggleLabel,
              { color: voiceEnabled ? colors.acidLime : 'rgba(244,239,230,0.35)' },
            ]}
          >
            {voiceEnabled ? 'VOICE ON' : 'VOICE OFF'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Trust line ── */}
      <Text style={styles.trustLine}>
        STEERED BY YOU, NOT THE LABEL{' '}·{' '}SONNET 4.6
      </Text>

      {/* ── Messages ── */}
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={{ paddingBottom: spacing[4] }}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        keyboardDismissMode="interactive"
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.messageBubble,
              msg.role === 'user' ? styles.userBubble : styles.djBubble,
            ]}
          >
            {msg.role === 'dj' && <Text style={styles.djSender}>DJ</Text>}
            <Text
              style={[
                styles.messageText,
                msg.role === 'dj' ? styles.djText : styles.userText,
              ]}
            >
              {msg.content}
            </Text>
          </View>
        ))}

        {/* ── Steering chips — shown after at least one exchange ── */}
        {messages.length >= 1 && (
          <View style={styles.chips}>
            <Text style={styles.chipsLabel}>STEER IT</Text>
            <View style={styles.chipsRow}>
              {STEERING_CHIPS.map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={styles.chip}
                  onPress={() => handleChip(chip)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={chip}
                >
                  <Text style={styles.chipLabel}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* ── Input row ── */}
      <View
        style={[
          styles.inputRow,
          {
            paddingBottom: insets.bottom + 8,
            borderTopColor: 'rgba(244,239,230,0.1)',
          },
        ]}
      >
        <TextInput
          style={styles.djInput}
          placeholder="What are you in the mood for?"
          placeholderTextColor="rgba(244,239,230,0.3)"
          value={input}
          onChangeText={setInput}
          multiline
          returnKeyType="send"
          onSubmitEditing={() => sendMessage(input)}
          blurOnSubmit={false}
          accessibilityLabel="Message the DJ"
        />
        <TouchableOpacity
          style={[styles.sendButton, { opacity: input.trim() ? 1 : 0.3 }]}
          onPress={() => sendMessage(input)}
          disabled={!input.trim()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <Text style={styles.sendLabel}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  djLabel: {
    fontFamily: typography.machine,     // Space Grotesk Bold
    fontSize: 14,
    letterSpacing: 2,
    color: colors.newsprint,
    textTransform: 'uppercase',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  voiceToggle: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  voiceToggleLabel: {
    fontFamily: typography.mono,
    fontSize: 9,
    letterSpacing: 1.4,
  },

  // Trust line
  trustLine: {
    fontFamily: typography.mono,
    fontSize: 9,
    letterSpacing: 1.2,
    color: 'rgba(244,239,230,0.25)',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    textTransform: 'uppercase',
  },

  // Messages
  messages: {
    flex: 1,
    paddingHorizontal: spacing[5],
  },
  messageBubble: {
    maxWidth: '85%',
    marginBottom: spacing[4],
  },
  userBubble: { alignSelf: 'flex-end' },
  djBubble: { alignSelf: 'flex-start' },
  djSender: {
    fontFamily: typography.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.acidLime,
    marginBottom: spacing[1],
    textTransform: 'uppercase',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  djText: {
    fontFamily: typography.body,
    color: colors.newsprint,
  },
  userText: {
    fontFamily: typography.body,
    backgroundColor: colors.newsprint,
    color: colors.pressBlack,
    borderRadius: 6,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    overflow: 'hidden',
  },

  // Steering chips
  chips: {
    marginTop: spacing[4],
    marginBottom: spacing[5],
    gap: spacing[3],
  },
  chipsLabel: {
    fontFamily: typography.mono,
    fontSize: 9,
    letterSpacing: 1.4,
    color: 'rgba(244,239,230,0.3)',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  chip: {
    borderWidth: 1,
    borderColor: 'rgba(244,239,230,0.2)',
    borderRadius: 3,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1] + 2,
  },
  chipLabel: {
    fontFamily: typography.body,
    fontSize: 13,
    color: colors.newsprint,
  },

  // Input row
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing[3],
  },
  djInput: {
    flex: 1,
    fontFamily: typography.body,
    fontSize: 15,
    color: colors.newsprint,
    maxHeight: 100,
    paddingVertical: spacing[3],
  },
  sendButton: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  sendLabel: {
    fontFamily: typography.bodySemibold,
    fontSize: 14,
    color: colors.acidLime,
    letterSpacing: 0.3,
  },
});
