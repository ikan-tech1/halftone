/**
 * DJ tab — conversational AI DJ.
 * DESIGN_MANIFESTO §2: "Es Devlin for the stadium moments (visualizer, AI DJ reveal)".
 * The DJ panel is full-bleed, Neue Machina, machine aesthetic — not editorial.
 */
import React, { useState, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider';
import { colors, spacing } from '../../utils/tokens';

interface DJMessage {
  id: string;
  role: 'user' | 'dj';
  content: string;
  timestamp: Date;
}

export default function DJScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<DJMessage[]>([
    {
      id: '0',
      role: 'dj',
      content:
        "Hi. I've been listening to what you've been listening to. Tell me what you're in the mood for and I'll build an hour.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const isDark = theme === 'dark';
  // DJ screen uses Press Black surface regardless — machine aesthetic
  const surface = colors.pressBlack;
  const ink = colors.newsprint;

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg: DJMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    // HALFTONE-TEAM-5: wire to DJ WebSocket Durable Object
    // const ws = useDJSession();
    // ws.send({ type: 'utterance', text: userMsg.content });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: surface }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header — PP Neue Machina, machine voice */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.djLabel}>AI DJ</Text>
        <View style={styles.djStatusDot} />
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={{ paddingBottom: spacing[6] }}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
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
                {
                  color: msg.role === 'dj' ? colors.newsprint : colors.pressBlack,
                },
                msg.role === 'dj' ? styles.djText : styles.userText,
              ]}
            >
              {msg.content}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Input row */}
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
          onSubmitEditing={sendMessage}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendButton, { opacity: input.trim() ? 1 : 0.3 }]}
          onPress={sendMessage}
          disabled={!input.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.sendLabel}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  djLabel: {
    fontFamily: 'NeueMachinaUltrabold',
    fontSize: 14,
    letterSpacing: 2,
    color: colors.newsprint,
    textTransform: 'uppercase',
  },
  djStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.acidLime,
  },
  messages: {
    flex: 1,
    paddingHorizontal: spacing[5],
  },
  messageBubble: {
    maxWidth: '80%',
    marginBottom: spacing[4],
  },
  userBubble: {
    alignSelf: 'flex-end',
  },
  djBubble: {
    alignSelf: 'flex-start',
  },
  djSender: {
    fontFamily: 'FraktionMono',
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
    fontFamily: 'SohneBuch',
    color: colors.newsprint,
  },
  userText: {
    fontFamily: 'SohneBuch',
    backgroundColor: colors.newsprint,
    color: colors.pressBlack,
    borderRadius: 6,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    overflow: 'hidden',
  },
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
    fontFamily: 'SohneBuch',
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
    fontFamily: 'SoehneHalbfett',
    fontSize: 14,
    color: colors.acidLime,
    letterSpacing: 0.3,
  },
});
