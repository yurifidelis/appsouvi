import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { CURRENT_CITY, CURRENT_NEIGHBORHOOD } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

// ─── Types ────────────────────────────────────────────────────────────────────
interface PlaceCard {
  name: string;
  category: string;
  distance: string;
  rating: number;
  image: keyof typeof imageMap;
  tip?: string;
  lat: number;
  lng: number;
}

interface ItineraryCard {
  title: string;
  duration: string;
  stops: number;
  budget: string;
  emoji: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  places?: PlaceCard[];
  itinerary?: ItineraryCard;
  followUps?: string[];
}

// ─── Assets ───────────────────────────────────────────────────────────────────
const imageMap = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu:    require("@/assets/images/genipabu.png"),
  forte:       require("@/assets/images/forte.png"),
  restaurant:  require("@/assets/images/restaurant.png"),
};

// ─── Quick action categories ──────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { label: "🏖 Praias",         query: "Quais são as melhores praias?" },
  { label: "🗺 Planejar dia",    query: "Pode planejar meu dia em Natal?" },
  { label: "🍽 Onde comer",      query: "Melhores restaurantes?" },
  { label: "💎 Lugares secretos",query: "Me conta lugares escondidos" },
  { label: "🏰 Histórico",       query: "Pontos históricos de Natal?" },
  { label: "🌿 Natureza",        query: "Trilhas e natureza perto daqui?" },
];

// ─── Response database ────────────────────────────────────────────────────────
interface SouviResponse {
  text: string;
  places?: PlaceCard[];
  itinerary?: ItineraryCard;
  followUps: string[];
}

const RESPONSES: Record<string, SouviResponse> = {
  welcome: {
    text: `Olá! Sou o **Souvi**, seu guia local para ${CURRENT_CITY}. 🌊\n\nConheço cada cantinho desta cidade — as melhores praias, restaurantes escondidos, eventos locais e os roteiros perfeitos.\n\nComo posso te ajudar a explorar hoje?`,
    followUps: ["🏖 Praias", "🗺 Planejar dia", "🍽 Onde comer", "💎 Lugares secretos"],
  },

  beaches: {
    text: `${CURRENT_CITY} tem praias incríveis! Aqui estão as minhas favoritas:`,
    places: [
      { name: "Ponta Negra Beach", category: "Praia", distance: "0.3 km", rating: 4.9, image: "ponta_negra", tip: "Melhor antes das 9h — sol, mar calmo e coco gelado", lat: -5.8833, lng: -35.1765 },
      { name: "Praia de Maracajaú", category: "Praia · Snorkeling", distance: "61 km", rating: 4.8, image: "ponta_negra", tip: "Piscinas naturais e corais — leve snorkel!", lat: -5.4706, lng: -35.1706 },
      { name: "Praia do Cotovelo", category: "Praia · Família", distance: "26 km", rating: 4.6, image: "ponta_negra", tip: "Piscinas naturais na maré baixa. Poucos turistas!", lat: -5.9812, lng: -35.1234 },
    ],
    followUps: ["🗺 Planejar dia na praia", "🌊 Maré de hoje", "🍽 Restaurante beira-mar"],
  },

  plan: {
    text: `Ótimo! Aqui está um dia perfeito em ${CURRENT_CITY}:`,
    itinerary: {
      title: "Dia Completo em Natal",
      duration: "10h · 5 paradas",
      stops: 5,
      budget: "~R$150",
      emoji: "☀️",
    },
    places: [
      { name: "Ponta Negra Beach", category: "07:00 · Praia", distance: "0.3 km", rating: 4.9, image: "ponta_negra", tip: "Banho matinal + coco fresco dos ambulantes", lat: -5.8833, lng: -35.1765 },
      { name: "Forte dos Reis Magos", category: "10:00 · Histórico", distance: "8.2 km", rating: 4.7, image: "forte", tip: "Fortaleza do séc. XVI. Reserve 1h30. R$10 entrada", lat: -5.7575, lng: -35.2049 },
      { name: "Restaurante Mangai", category: "12:30 · Almoço", distance: "6 km", rating: 4.8, image: "restaurant", tip: "Buffet nordestino com +100 pratos. ~R$65/pessoa", lat: -5.8000, lng: -35.2000 },
      { name: "Parque das Dunas", category: "14:30 · Natureza", distance: "3.5 km", rating: 4.6, image: "genipabu", tip: "Maior parque urbano do Brasil. Trilha gratuita", lat: -5.8571, lng: -35.1831 },
    ],
    followUps: ["📅 Salvar roteiro", "🌙 Sugestões pra noite", "🚗 Como chegar"],
  },

  food: {
    text: `A gastronomia de ${CURRENT_CITY} é incrível! Minhas recomendações:`,
    places: [
      { name: "Camarões Potiguar", category: "Frutos do Mar · $$$", distance: "1.2 km", rating: 4.8, image: "restaurant", tip: "Moqueca de camarão irresistível. Aberto até 22h", lat: -5.882, lng: -35.173 },
      { name: "Restaurante Mangai", category: "Regional · $$", distance: "6 km", rating: 4.8, image: "restaurant", tip: "+100 pratos no bufê. O melhor do Nordeste!", lat: -5.800, lng: -35.200 },
      { name: "Mandacaru Cozinha", category: "Nordestino · $$", distance: "4.5 km", rating: 4.5, image: "restaurant", tip: "Carne de sol autêntica e baião de dois perfeito", lat: -5.810, lng: -35.195 },
    ],
    followUps: ["🍹 Bares e happy hour", "🌙 Jantar romântico", "💸 Opções mais baratas"],
  },

  gems: {
    text: `Aqui estão os lugares escondidos de Natal que os turistas geralmente não conhecem:`,
    places: [
      { name: "Dunas de Genipabu", category: "Natureza · Aventura", distance: "25 km", rating: 4.8, image: "genipabu", tip: "Lagoa entre as dunas. Vá de buggy ao pôr do sol! 🌅", lat: -5.6316, lng: -35.1971 },
      { name: "Teatro Alberto Maranhão", category: "Cultura · Belle Époque", distance: "10.2 km", rating: 4.8, image: "forte", tip: "Teatro de 1898. Visita gratuita nos dias de semana", lat: -5.7907, lng: -35.2049 },
      { name: "Museu Câmara Cascudo", category: "Museu · História", distance: "7.8 km", rating: 4.4, image: "forte", tip: "Museu antropológico mais importante do Nordeste", lat: -5.8131, lng: -35.2087 },
    ],
    followUps: ["🎭 Agenda cultural", "🌅 Melhores pôres do sol", "🚌 Como chegar"],
  },

  historic: {
    text: `Natal tem uma história incrível! Os principais pontos históricos:`,
    places: [
      { name: "Forte dos Reis Magos", category: "Séc. XVI · Fortaleza", distance: "8.2 km", rating: 4.7, image: "forte", tip: "Fundado em 1598. Em forma de estrela. Vista linda do mar", lat: -5.7575, lng: -35.2049 },
      { name: "Teatro Alberto Maranhão", category: "1898 · Belle Époque", distance: "10.2 km", rating: 4.8, image: "forte", tip: "Um dos teatros mais belos do Nordeste. Visita grátis!", lat: -5.7907, lng: -35.2049 },
      { name: "Centro de Turismo", category: "Shopping · Artesanato", distance: "9.1 km", rating: 4.5, image: "forte", tip: "Antiga prisão transformada em mercado de artesanato", lat: -5.7935, lng: -35.2062 },
    ],
    followUps: ["🗺 Roteiro histórico completo", "🎭 Teatro Alberto Maranhão", "🏛 Museus"],
  },

  nature: {
    text: `Para quem ama natureza, Natal tem muito a oferecer:`,
    places: [
      { name: "Dunas de Genipabu", category: "Dunas · Lagoa", distance: "25 km", rating: 4.8, image: "genipabu", tip: "Buggy, sandboard e lagoa. A aventura completa!", lat: -5.6316, lng: -35.1971 },
      { name: "Parque das Dunas", category: "Mata Atlântica · Trilhas", distance: "3.5 km", rating: 4.6, image: "genipabu", tip: "Maior parque urbano do Brasil. Fauna e flora nativas", lat: -5.8571, lng: -35.1831 },
      { name: "Praia de Maracajaú", category: "Corais · Snorkeling", distance: "61 km", rating: 4.8, image: "ponta_negra", tip: "Maior sistema de recifes de barreira do Brasil!", lat: -5.4706, lng: -35.1706 },
    ],
    followUps: ["🐠 Snorkeling e mergulho", "🌅 Mirantes e vistas", "🚵 Aventura e esportes"],
  },

  fallback: {
    text: `Boa pergunta! ${CURRENT_CITY} tem muito a oferecer. Posso te ajudar com:`,
    followUps: ["🏖 Melhores praias", "🗺 Planejar meu dia", "🍽 Onde comer", "💎 Lugares escondidos"],
  },
};

function getSouviResponse(msg: string): SouviResponse {
  const q = msg.toLowerCase();
  if (q.includes("praia") || q.includes("beach") || q.includes("mar") || q.includes("ponta negra"))
    return RESPONSES.beaches;
  if (q.includes("planejar") || q.includes("dia") || q.includes("plan") || q.includes("roteiro") || q.includes("itinerary"))
    return RESPONSES.plan;
  if (q.includes("comer") || q.includes("restaurante") || q.includes("food") || q.includes("comida") || q.includes("almoço") || q.includes("jantar"))
    return RESPONSES.food;
  if (q.includes("escondido") || q.includes("secreto") || q.includes("gem") || q.includes("hidden") || q.includes("dica"))
    return RESPONSES.gems;
  if (q.includes("histór") || q.includes("forte") || q.includes("colonial") || q.includes("historic"))
    return RESPONSES.historic;
  if (q.includes("natureza") || q.includes("trilha") || q.includes("nature") || q.includes("duna") || q.includes("parque"))
    return RESPONSES.nature;
  return RESPONSES.fallback;
}

// ─── Typing dots animation ────────────────────────────────────────────────────
function TypingDots() {
  const colors = useColors();
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    const animations = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: -6, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.delay(300),
        ])
      )
    );
    Animated.parallel(animations).start();
    return () => animations.forEach((a) => a.stop());
  }, []);

  return (
    <View style={styles.dotsRow}>
      {dots.map((dot, i) => (
        <Animated.View
          key={i}
          style={[styles.dot, { backgroundColor: colors.mutedForeground, transform: [{ translateY: dot }] }]}
        />
      ))}
    </View>
  );
}

// ─── Inline place card ────────────────────────────────────────────────────────
function InlinePlaceCard({ place, index }: { place: PlaceCard; index: number }) {
  const colors = useColors();
  const openMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`https://maps.google.com/?q=${place.lat},${place.lng}`);
  };

  return (
    <TouchableOpacity
      style={[styles.placeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={openMaps}
      activeOpacity={0.85}
    >
      <Image source={imageMap[place.image]} style={styles.placeCardImage} resizeMode="cover" />
      <View style={styles.placeCardBody}>
        <View style={styles.placeCardTop}>
          <View style={[styles.placeCardNum, { backgroundColor: colors.primary }]}>
            <Text style={styles.placeCardNumText}>{index + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.placeCardName, { color: colors.foreground }]} numberOfLines={1}>
              {place.name}
            </Text>
            <Text style={[styles.placeCardCategory, { color: colors.mutedForeground }]}>{place.category}</Text>
          </View>
          <View style={styles.placeCardRating}>
            <Feather name="star" size={10} color="#FFD700" />
            <Text style={[styles.placeCardRatingText, { color: colors.foreground }]}>{place.rating}</Text>
          </View>
        </View>
        {place.tip && (
          <View style={[styles.placeCardTip, { backgroundColor: colors.primary + "12" }]}>
            <Feather name="info" size={10} color={colors.primary} />
            <Text style={[styles.placeCardTipText, { color: colors.primary }]} numberOfLines={2}>
              {place.tip}
            </Text>
          </View>
        )}
        <View style={styles.placeCardFooter}>
          <View style={styles.placeCardDist}>
            <Feather name="map-pin" size={10} color={colors.mutedForeground} />
            <Text style={[styles.placeCardDistText, { color: colors.mutedForeground }]}>{place.distance}</Text>
          </View>
          <TouchableOpacity
            style={[styles.placeCardNavBtn, { backgroundColor: colors.primary }]}
            onPress={openMaps}
          >
            <Feather name="navigation" size={10} color="#fff" />
            <Text style={styles.placeCardNavText}>Direções</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Inline itinerary card ────────────────────────────────────────────────────
function InlineItineraryCard({ card }: { card: ItineraryCard }) {
  const colors = useColors();
  return (
    <LinearGradient
      colors={[colors.primary, colors.primary + "CC"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.itineraryCard}
    >
      <Text style={styles.itineraryCardEmoji}>{card.emoji}</Text>
      <Text style={styles.itineraryCardTitle}>{card.title}</Text>
      <View style={styles.itineraryCardMeta}>
        <View style={styles.itineraryCardItem}>
          <Feather name="clock" size={12} color="rgba(255,255,255,0.8)" />
          <Text style={styles.itineraryCardItemText}>{card.duration}</Text>
        </View>
        <View style={styles.itineraryCardItem}>
          <Feather name="dollar-sign" size={12} color="rgba(255,255,255,0.8)" />
          <Text style={styles.itineraryCardItemText}>{card.budget}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.itineraryCardBtn, { backgroundColor: colors.accent }]}
        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
      >
        <Feather name="bookmark" size={13} color={colors.accentForeground} />
        <Text style={[styles.itineraryCardBtnText, { color: colors.accentForeground }]}>
          Salvar nas Trips
        </Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

// ─── Markdown-like text renderer ─────────────────────────────────────────────
function RichText({ text, color }: { text: string; color: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <Text style={[styles.bubbleText, { color }]}>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <Text key={i} style={{ fontWeight: "700" }}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        return part;
      })}
    </Text>
  );
}

// ─── Message bubble ───────────────────────────────────────────────────────────
function MessageBubble({ message, onFollowUp }: { message: Message; onFollowUp: (q: string) => void }) {
  const colors = useColors();
  const isUser = message.role === "user";

  return (
    <View style={[styles.bubbleWrapper, isUser ? styles.userWrapper : styles.assistantWrapper]}>
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>S</Text>
        </View>
      )}

      <View style={[styles.bubbleColumn, isUser && styles.userColumn]}>
        {/* Main bubble */}
        <View
          style={[
            styles.bubble,
            isUser
              ? [styles.userBubble, { backgroundColor: colors.primary }]
              : [styles.assistantBubble, { backgroundColor: colors.card, borderColor: colors.border }],
          ]}
        >
          <RichText
            text={message.text}
            color={isUser ? "#fff" : colors.foreground}
          />
          <Text style={[styles.timestamp, { color: isUser ? "rgba(255,255,255,0.55)" : colors.mutedForeground }]}>
            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>

        {/* Inline itinerary card */}
        {message.itinerary && <InlineItineraryCard card={message.itinerary} />}

        {/* Inline place cards */}
        {message.places && message.places.length > 0 && (
          <View style={styles.placeCardsStack}>
            {message.places.map((place, i) => (
              <InlinePlaceCard key={i} place={place} index={i} />
            ))}
          </View>
        )}

        {/* Follow-up chips */}
        {message.followUps && message.followUps.length > 0 && (
          <View style={styles.followUpsRow}>
            {message.followUps.map((fu) => (
              <TouchableOpacity
                key={fu}
                style={[styles.followUpChip, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => {
                  Haptics.selectionAsync();
                  const matched = QUICK_ACTIONS.find((q) => q.label === fu);
                  onFollowUp(matched ? matched.query : fu);
                }}
              >
                <Text style={[styles.followUpText, { color: colors.primary }]}>{fu}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: RESPONSES.welcome.text,
      timestamp: new Date(),
      followUps: RESPONSES.welcome.followUps,
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const flatRef = useRef<FlatList>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const keyboardOffset = Platform.OS === "ios" ? 0 : Platform.OS === "web" ? 84 : 0;

  const sendMessage = useCallback((text: string) => {
    if (!text.trim() || isTyping) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowQuickActions(false);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    const delay = 900 + Math.random() * 700;
    setTimeout(() => {
      const resp = getSouviResponse(text);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: resp.text,
        timestamp: new Date(),
        places: resp.places,
        itinerary: resp.itinerary,
        followUps: resp.followUps,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, delay);
  }, [isTyping]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Blue header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.headerBg }]}>
        <View style={styles.headerLeft}>
          <View style={styles.souviLogoWrap}>
            <View style={[styles.souviLogo, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.souviLogoText}>S</Text>
            </View>
            <View style={[styles.onlineDot, { backgroundColor: colors.success, borderColor: colors.headerBg }]} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Souvi AI</Text>
            <View style={styles.headerStatusRow}>
              <View style={[styles.statusDotSmall, { backgroundColor: colors.success }]} />
              <Text style={styles.headerSub}>Online · Guia local de {CURRENT_CITY}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.headerBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMessages([{ id: "welcome", role: "assistant", text: RESPONSES.welcome.text, timestamp: new Date(), followUps: RESPONSES.welcome.followUps }]); setShowQuickActions(true); }}
        >
          <Feather name="refresh-cw" size={15} color="#fff" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={keyboardOffset}>
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MessageBubble message={item} onFollowUp={sendMessage} />}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            showQuickActions ? (
              <View style={styles.quickActionsGrid}>
                <Text style={[styles.quickActionsLabel, { color: colors.mutedForeground }]}>
                  Toque para explorar
                </Text>
                <View style={styles.quickActionsWrap}>
                  {QUICK_ACTIONS.map((a) => (
                    <TouchableOpacity
                      key={a.label}
                      style={[styles.quickActionChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                      onPress={() => sendMessage(a.query)}
                    >
                      <Text style={[styles.quickActionChipText, { color: colors.foreground }]}>{a.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null
          }
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingRow}>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>S</Text>
                </View>
                <View style={[styles.typingBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TypingDots />
                </View>
              </View>
            ) : null
          }
        />

        {/* Input bar */}
        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
          <View style={[styles.inputWrap, { backgroundColor: colors.muted }]}>
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Pergunte qualquer coisa sobre Natal..."
              placeholderTextColor={colors.mutedForeground}
              value={inputText}
              onChangeText={setInputText}
              multiline
              returnKeyType="send"
              onSubmitEditing={() => sendMessage(inputText)}
            />
          </View>
          <TouchableOpacity
            style={[
              styles.sendBtn,
              { backgroundColor: inputText.trim() && !isTyping ? colors.accent : colors.muted },
            ]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim() || isTyping}
          >
            <Feather
              name="send"
              size={17}
              color={inputText.trim() && !isTyping ? colors.accentForeground : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  souviLogoWrap: { position: "relative" },
  souviLogo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  souviLogoText: { color: "#fff", fontSize: 20, fontWeight: "800" },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
  headerTitle: { color: "#fff", fontSize: 17, fontWeight: "800" },
  headerStatusRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  statusDotSmall: { width: 6, height: 6, borderRadius: 3 },
  headerSub: { color: "rgba(255,255,255,0.75)", fontSize: 11 },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  // Messages list
  messageList: { padding: 16, gap: 0 },

  // Quick actions
  quickActionsGrid: { marginBottom: 20 },
  quickActionsLabel: { fontSize: 11, fontWeight: "600", letterSpacing: 0.5, marginBottom: 10, textTransform: "uppercase" },
  quickActionsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickActionChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionChipText: { fontSize: 13, fontWeight: "600" },

  // Bubbles
  bubbleWrapper: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 14 },
  assistantWrapper: { justifyContent: "flex-start" },
  userWrapper: { justifyContent: "flex-end" },
  bubbleColumn: { flex: 1, gap: 8, alignItems: "flex-start" },
  userColumn: { alignItems: "flex-end" },
  avatar: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 },
  avatarText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  bubble: {
    maxWidth: "85%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: {
    borderBottomRightRadius: 4,
    shadowColor: "#1A5FA8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  assistantBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  bubbleText: { fontSize: 14, lineHeight: 21 },
  timestamp: { fontSize: 10, marginTop: 4, alignSelf: "flex-end" },

  // Typing
  typingRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 14 },
  typingBubble: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 0.5,
  },
  dotsRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },

  // Follow-up chips
  followUpsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  followUpChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  followUpText: { fontSize: 12, fontWeight: "600" },

  // Place cards
  placeCardsStack: { gap: 8, width: "100%", maxWidth: "90%" },
  placeCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 0.5,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  placeCardImage: { width: 76, height: "100%" as any },
  placeCardBody: { flex: 1, padding: 10, gap: 6 },
  placeCardTop: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  placeCardNum: { width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", marginTop: 1 },
  placeCardNumText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  placeCardName: { fontSize: 12, fontWeight: "700", lineHeight: 16 },
  placeCardCategory: { fontSize: 10, marginTop: 1 },
  placeCardRating: { flexDirection: "row", alignItems: "center", gap: 2, marginLeft: "auto" },
  placeCardRatingText: { fontSize: 11, fontWeight: "700" },
  placeCardTip: { flexDirection: "row", alignItems: "flex-start", gap: 5, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 8 },
  placeCardTipText: { fontSize: 10, flex: 1, lineHeight: 14 },
  placeCardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  placeCardDist: { flexDirection: "row", alignItems: "center", gap: 3 },
  placeCardDistText: { fontSize: 10 },
  placeCardNavBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  placeCardNavText: { color: "#fff", fontSize: 10, fontWeight: "700" },

  // Itinerary card
  itineraryCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
    width: "100%",
    maxWidth: "90%",
  },
  itineraryCardEmoji: { fontSize: 28 },
  itineraryCardTitle: { color: "#fff", fontSize: 16, fontWeight: "800" },
  itineraryCardMeta: { flexDirection: "row", gap: 16 },
  itineraryCardItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  itineraryCardItemText: { color: "rgba(255,255,255,0.85)", fontSize: 12 },
  itineraryCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  itineraryCardBtnText: { fontSize: 13, fontWeight: "700" },

  // Input bar
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  inputWrap: { flex: 1, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 8 },
  input: { fontSize: 14, maxHeight: 100, padding: 0 },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
});
