import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { fetch } from "expo/fetch";
import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { CURRENT_CITY, CURRENT_NEIGHBORHOOD } from "@/data/mockData";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  "What's nearby?",
  "Plan my day",
  "Best food spots",
  "Hidden gems",
];

const SOUVI_RESPONSES: Record<string, string> = {
  default: `Olá! I'm Souvi, your local guide for ${CURRENT_CITY}! 🌊

I know everything about this beautiful city — the best beaches, hidden restaurants, local events, and the perfect itineraries.

How can I help you explore today?`,

  nearby: `Here are some great places near you in ${CURRENT_NEIGHBORHOOD}:

🏖 **Ponta Negra Beach** — 0.3 km
The most iconic beach in Natal. Calm waters, dunes, and the famous Morro do Careca. Best in the morning.

🌊 **Morro do Careca** — 0.8 km
The bald dune that's a postcard of Natal. Walk to the base for the best photos.

🍽 **Camarões Potiguar** — 1.2 km
Best shrimp restaurant in RN. Open until 22:00. Worth the wait!

💡 **Tip:** Visit the beach before 9am — it gets busy after 10!`,

  plan: `Perfect! Here's a great day plan for you in ${CURRENT_CITY}:

**Morning (7:00–10:00)**
☀️ Start at Ponta Negra Beach for a swim while it's still cool. Get a fresh coconut from the vendors.

**Late Morning (10:00–12:00)**
🏰 Visit Forte dos Reis Magos — the 16th century star fortress. Budget 1.5h, R$10 entry.

**Lunch (12:00–14:00)**
🍽 Restaurante Mangai — the unmissable regional buffet. R$60-80 per person.

**Afternoon (14:00–17:00)**
🌿 Parque das Dunas — walk the Atlantic Forest trails. Free entry.

**Evening (19:00+)**
🎵 Forró na Praia — free concert on the beach every Friday!

Total budget: ~R$150. Shall I create a full itinerary?`,

  food: `${CURRENT_CITY}'s food scene is incredible! Here are my top picks:

🦐 **Camarões Potiguar** — Fine seafood. Famous shrimp moqueca. $$$ · Open until 22:00

🥩 **Restaurante Mangai** — Regional buffet with 100+ dishes. Must-try! $$ · 11:00–15:30

🐐 **Bode Assado do Chico** — Roasted goat + live forró. $$ · 18:00–21:30

🥘 **Mandacaru Cozinha Nordestina** — Authentic carne de sol. $$ · Open until 21:00

🍡 **Coxinha da Fran** — Legendary street snacks. Always a queue! $ · Until 20:00

💡 **Nordestino tip:** Try tapioca with coalho cheese for breakfast — it's the local staple!`,

  gems: `Natal's hidden gems that tourists usually miss:

💎 **Lagoa de Genipabu** — A lagoon between the dunes. Take a buggy at sunset.

💎 **Praia do Cotovelo** — Natural pools at low tide. 30min south. Very few tourists.

💎 **Teatro Alberto Maranhão** — 1898 Belle Époque theater. Free tours on weekdays.

💎 **Cidade Alta at sunrise** — The old town before tourists arrive. Beautiful colonial architecture.

💎 **Praia da Redinha** — Where locals swim. Tiny fried shrimp vendors on the beach!

💎 **Espaço Cultural Instituto Câmara Cascudo** — Fascinating local history museum.

Want directions to any of these? 📍`,
};

function getSouviResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("nearby") || lower.includes("near me") || lower.includes("perto"))
    return SOUVI_RESPONSES.nearby;
  if (lower.includes("plan") || lower.includes("day") || lower.includes("itinerary") || lower.includes("dia"))
    return SOUVI_RESPONSES.plan;
  if (lower.includes("food") || lower.includes("eat") || lower.includes("restaurant") || lower.includes("comer"))
    return SOUVI_RESPONSES.food;
  if (lower.includes("gem") || lower.includes("hidden") || lower.includes("secret") || lower.includes("dica"))
    return SOUVI_RESPONSES.gems;
  return `Great question about "${message}"! 

${CURRENT_CITY} has so much to offer. Based on your interest, I'd recommend starting at Ponta Negra Beach and then heading to the nearby restaurants.

Would you like me to:
• Plan a custom itinerary?
• Show you the best spots in a specific category?
• Help you find something open right now?`;
}

function MessageBubble({ message }: { message: Message }) {
  const colors = useColors();
  const isUser = message.role === "user";

  return (
    <View
      style={[
        styles.bubbleRow,
        isUser ? styles.userRow : styles.assistantRow,
      ]}
    >
      {!isUser && (
        <View style={[styles.souviAvatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.souviAvatarText}>S</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.primary }]
            : [styles.assistantBubble, { backgroundColor: colors.card }],
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            { color: isUser ? "#fff" : colors.foreground },
          ]}
        >
          {message.content}
        </Text>
        <Text
          style={[
            styles.timestamp,
            {
              color: isUser ? "rgba(255,255,255,0.6)" : colors.mutedForeground,
            },
          ]}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: SOUVI_RESPONSES.default,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatRef = useRef<FlatList>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: text.trim(),
        timestamp: new Date(),
      };

      const currentText = text.trim();
      setMessages((prev) => [...prev, userMsg]);
      setInputText("");
      setIsTyping(true);

      setTimeout(() => {
        const response = getSouviResponse(currentText);
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsTyping(false);
      }, 900 + Math.random() * 600);
    },
    []
  );

  const keyboardVerticalOffset =
    Platform.OS === "ios" ? 0 : Platform.OS === "web" ? 84 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={[styles.souviHeaderAvatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.souviHeaderAvatarText}>S</Text>
          <View style={[styles.onlineDot, { backgroundColor: colors.success }]} />
        </View>
        <View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Souvi AI
          </Text>
          <Text style={[styles.headerSub, { color: colors.secondary }]}>
            Your local guide · Online
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={[
            styles.messageList,
            { paddingBottom: 12 },
          ]}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            flatRef.current?.scrollToEnd({ animated: true })
          }
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingRow}>
                <View style={[styles.souviAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.souviAvatarText}>S</Text>
                </View>
                <View
                  style={[
                    styles.typingBubble,
                    { backgroundColor: colors.card },
                  ]}
                >
                  <Text style={[styles.typingText, { color: colors.mutedForeground }]}>
                    Souvi is thinking...
                  </Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* Quick Actions */}
        <View style={styles.quickActionsRow}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action}
              style={[
                styles.quickAction,
                {
                  backgroundColor: colors.accent,
                  borderColor: colors.primary + "40",
                  borderWidth: 1,
                },
              ]}
              onPress={() => sendMessage(action)}
            >
              <Text style={[styles.quickActionText, { color: colors.primary }]}>
                {action}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Input bar */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: bottomPad + 8,
            },
          ]}
        >
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.muted,
                color: colors.foreground,
                borderRadius: 22,
              },
            ]}
            placeholder="Ask Souvi anything..."
            placeholderTextColor={colors.mutedForeground}
            value={inputText}
            onChangeText={setInputText}
            multiline
            returnKeyType="send"
            onSubmitEditing={() => sendMessage(inputText)}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              {
                backgroundColor:
                  inputText.trim() ? colors.primary : colors.muted,
              },
            ]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
          >
            <Feather
              name="send"
              size={18}
              color={inputText.trim() ? "#fff" : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  souviHeaderAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  souviHeaderAvatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#fff",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  headerSub: {
    fontSize: 12,
    fontWeight: "500",
  },
  messageList: {
    padding: 16,
    gap: 12,
  },
  bubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 10,
  },
  userRow: {
    justifyContent: "flex-end",
  },
  assistantRow: {
    justifyContent: "flex-start",
  },
  souviAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  souviAvatarText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: {
    borderBottomRightRadius: 4,
    shadowColor: "#FF6B35",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  assistantBubble: {
    borderBottomLeftRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 21,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  typingRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 4,
  },
  typingBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
  },
  typingText: {
    fontSize: 13,
    fontStyle: "italic",
  },
  quickActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  quickAction: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "600",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
});
