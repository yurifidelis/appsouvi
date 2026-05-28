import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: W, height: H } = Dimensions.get("window");

// ─── Slide illustrations ──────────────────────────────────────────────────────
function MapIllustration({ colors }: { colors: any }) {
  return (
    <View style={styles.illustrationWrap}>
      {/* Map grid */}
      <View style={[styles.mapBase, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {/* Grid lines */}
        {[0.33, 0.66].map((v) => (
          <View key={v} style={[styles.mapGridH, { backgroundColor: colors.border, top: `${v * 100}%` as any }]} />
        ))}
        {[0.33, 0.66].map((v) => (
          <View key={v} style={[styles.mapGridV, { backgroundColor: colors.border, left: `${v * 100}%` as any }]} />
        ))}
        {/* Roads */}
        <View style={[styles.road, styles.roadH, { backgroundColor: colors.muted, top: "45%" }]} />
        <View style={[styles.road, styles.roadV, { backgroundColor: colors.muted, left: "55%" }]} />
        {/* Pins */}
        {[
          { top: "20%", left: "22%", color: colors.primary, size: 32 },
          { top: "55%", left: "60%", color: colors.accent, size: 26 },
          { top: "68%", left: "28%", color: colors.secondary, size: 22 },
          { top: "30%", left: "70%", color: colors.primary, size: 20 },
        ].map((pin, i) => (
          <View key={i} style={[styles.mapPin, { top: pin.top as any, left: pin.left as any }]}>
            <View style={[styles.pinHead, { backgroundColor: pin.color, width: pin.size, height: pin.size, borderRadius: pin.size / 2 }]}>
              <Feather name="map-pin" size={pin.size * 0.45} color="#fff" />
            </View>
            <View style={[styles.pinTail, { backgroundColor: pin.color }]} />
            {i === 0 && (
              <View style={[styles.pinRipple, { borderColor: pin.color, width: pin.size + 16, height: pin.size + 16, borderRadius: (pin.size + 16) / 2 }]} />
            )}
          </View>
        ))}
        {/* Route line */}
        <View style={[styles.routeLine, { borderColor: colors.primary + "60" }]} />
      </View>
    </View>
  );
}

function ChatIllustration({ colors }: { colors: any }) {
  return (
    <View style={styles.illustrationWrap}>
      <View style={[styles.chatMock, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Header */}
        <View style={[styles.chatMockHeader, { backgroundColor: colors.headerBg }]}>
          <View style={[styles.chatAvatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>S</Text>
          </View>
          <View>
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>Souvi AI</Text>
            <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 10 }}>● Online</Text>
          </View>
        </View>
        {/* Messages */}
        <View style={styles.chatMessages}>
          <View style={[styles.chatBubbleLeft, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ fontSize: 11, color: colors.foreground, lineHeight: 16 }}>
              🏖 Ponta Negra Beach está{"\n"}ótima agora! Ir cedo?
            </Text>
          </View>
          <View style={[styles.chatBubbleRight, { backgroundColor: colors.primary }]}>
            <Text style={{ fontSize: 11, color: "#fff" }}>Sim! Me mostra como chegar</Text>
          </View>
          {/* Place card */}
          <View style={[styles.chatPlaceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.chatPlaceImg, { backgroundColor: colors.primary + "30" }]}>
              <Feather name="sun" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: colors.foreground }}>Ponta Negra</Text>
              <Text style={{ fontSize: 9, color: colors.mutedForeground }}>0.3 km · ★ 4.9</Text>
            </View>
            <View style={[styles.chatNavBtn, { backgroundColor: colors.accent }]}>
              <Feather name="navigation" size={10} color={colors.accentForeground} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function OfflineIllustration({ colors }: { colors: any }) {
  return (
    <View style={styles.illustrationWrap}>
      <View style={[styles.phoneMock, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Signal cut */}
        <View style={[styles.offlineBar, { backgroundColor: colors.error + "15" }]}>
          <Feather name="wifi-off" size={14} color={colors.error} />
          <Text style={{ fontSize: 11, color: colors.error, fontWeight: "600" }}>Sem sinal</Text>
        </View>
        {/* Map visible offline */}
        <View style={[styles.offlineMap, { backgroundColor: colors.surface }]}>
          {[0.3, 0.6].map((v) => (
            <View key={v} style={[styles.mapGridH, { backgroundColor: colors.border, top: `${v * 100}%` as any }]} />
          ))}
          {[0.5].map((v) => (
            <View key={v} style={[styles.mapGridV, { backgroundColor: colors.border, left: `${v * 100}%` as any }]} />
          ))}
          <View style={[styles.offlinePin, { backgroundColor: colors.primary }]}>
            <Feather name="map-pin" size={14} color="#fff" />
          </View>
          <View style={[styles.offlineBadge, { backgroundColor: colors.success }]}>
            <Feather name="download" size={10} color="#fff" />
            <Text style={{ fontSize: 9, color: "#fff", fontWeight: "700" }}>Baixado</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── Slides data ──────────────────────────────────────────────────────────────
const SLIDES = [
  {
    key: "discover",
    title: "Descubra sua cidade\ncomo nunca",
    subtitle: "Roteiros, pontos turísticos e restaurantes personalizados para você",
    Illustration: MapIllustration,
  },
  {
    key: "ai",
    title: "Sua IA de viagem\npessoal",
    subtitle: "Converse com a Souvi e planeje sua viagem em segundos",
    Illustration: ChatIllustration,
  },
  {
    key: "offline",
    title: "Funciona offline\ntambém",
    subtitle: "Baixe a cidade e navegue sem precisar de internet",
    Illustration: OfflineIllustration,
  },
];

// ─── Quiz data ────────────────────────────────────────────────────────────────
const QUIZ_QUESTIONS = [
  {
    key: "travelStyle",
    question: "Como você está viajando?",
    type: "single" as const,
    options: [
      { label: "Sozinho", icon: "user" },
      { label: "Em casal", icon: "heart" },
      { label: "Com a família", icon: "users" },
      { label: "Em grupo", icon: "globe" },
    ],
  },
  {
    key: "interests",
    question: "O que mais te interessa?",
    type: "multi" as const,
    options: [
      { label: "🏖 Praias",       icon: "" },
      { label: "🍽 Gastronomia",  icon: "" },
      { label: "🏛 História",     icon: "" },
      { label: "🌿 Natureza",     icon: "" },
      { label: "🎉 Vida noturna", icon: "" },
      { label: "🪂 Aventura",     icon: "" },
      { label: "🏛 Museus",       icon: "" },
      { label: "🛍 Compras",      icon: "" },
    ],
  },
  {
    key: "pace",
    question: "Qual é seu estilo de roteiro?",
    type: "single" as const,
    options: [
      { label: "Intenso", icon: "zap",       desc: "Ver tudo, ao máximo" },
      { label: "Equilibrado", icon: "sliders", desc: "Confortável e completo" },
      { label: "Relaxado", icon: "coffee",   desc: "Sem pressa, curtindo" },
    ],
  },
  {
    key: "currency",
    question: "Qual sua moeda de origem?",
    type: "single" as const,
    options: [
      { label: "🇧🇷 Real (BRL)",    icon: "" },
      { label: "🇺🇸 Dólar (USD)",   icon: "" },
      { label: "🇪🇺 Euro (EUR)",     icon: "" },
      { label: "🇬🇧 Libra (GBP)",   icon: "" },
      { label: "🇦🇷 Peso (ARS)",    icon: "" },
      { label: "🇨🇦 Dólar CA (CAD)",icon: "" },
    ],
  },
];

type Prefs = Record<string, string | string[]>;

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [phase, setPhase] = useState<"slides" | "quiz">("slides");
  const [slideIdx, setSlideIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [prefs, setPrefs] = useState<Prefs>({ currency: "🇧🇷 Real (BRL)" });
  const slideScrollRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 20) : insets.top;
  const bottomPad = Platform.OS === "web" ? 24 : insets.bottom;

  // ── Slide helpers ───────────────────────────────────────────────────────────
  const goToSlide = (idx: number) => {
    slideScrollRef.current?.scrollTo({ x: idx * W, animated: true });
    setSlideIdx(idx);
  };

  const onSlideScroll = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setSlideIdx(idx);
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (slideIdx < SLIDES.length - 1) {
      goToSlide(slideIdx + 1);
    } else {
      crossfadeTo("quiz");
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    crossfadeTo("quiz");
  };

  const crossfadeTo = (target: "slides" | "quiz") => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
      setPhase(target);
      setQuizIdx(0);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  // ── Quiz helpers ────────────────────────────────────────────────────────────
  const q = QUIZ_QUESTIONS[quizIdx];

  const toggleOption = (opt: string) => {
    Haptics.selectionAsync();
    if (q.type === "single") {
      setPrefs((p) => ({ ...p, [q.key]: opt }));
    } else {
      setPrefs((p) => {
        const current = (p[q.key] as string[]) ?? [];
        const next = current.includes(opt)
          ? current.filter((x) => x !== opt)
          : [...current, opt];
        return { ...p, [q.key]: next };
      });
    }
  };

  const isSelected = (opt: string) => {
    const val = prefs[q?.key];
    if (!val) return false;
    if (Array.isArray(val)) return val.includes(opt);
    return val === opt;
  };

  const canProceed = () => {
    const val = prefs[q?.key];
    if (!val) return false;
    if (Array.isArray(val)) return val.length > 0;
    return true;
  };

  const handleQuizNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (quizIdx < QUIZ_QUESTIONS.length - 1) {
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        setQuizIdx((i) => i + 1);
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
      });
    } else {
      await finishOnboarding();
    }
  };

  const finishOnboarding = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await completeOnboarding(prefs);
    router.replace("/(tabs)");
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>

        {/* ── SLIDES phase ─────────────────────────────────────────────── */}
        {phase === "slides" && (
          <>
            {/* Skip */}
            <TouchableOpacity
              style={[styles.skipBtn, { top: topPad + 12, backgroundColor: colors.muted }]}
              onPress={handleSkip}
            >
              <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Pular</Text>
            </TouchableOpacity>

            {/* Swipeable slides */}
            <ScrollView
              ref={slideScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={onSlideScroll}
              style={styles.flex}
            >
              {SLIDES.map((slide, i) => {
                const { Illustration } = slide;
                return (
                  <View key={slide.key} style={[styles.slide, { width: W }]}>
                    {/* Illustration area */}
                    <View style={styles.illustrationArea}>
                      <Illustration colors={colors} />
                    </View>

                    {/* Text area */}
                    <LinearGradient
                      colors={[colors.headerBg, colors.headerBg + "F0"]}
                      style={styles.textArea}
                    >
                      <View style={[styles.slideNumPill, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
                        <Text style={styles.slideNumText}>{i + 1} / {SLIDES.length}</Text>
                      </View>
                      <Text style={styles.slideTitle}>{slide.title}</Text>
                      <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
                    </LinearGradient>
                  </View>
                );
              })}
            </ScrollView>

            {/* Bottom controls */}
            <View style={[styles.slideControls, { paddingBottom: bottomPad + 16, backgroundColor: colors.headerBg }]}>
              {/* Dots */}
              <View style={styles.dots}>
                {SLIDES.map((_, i) => (
                  <TouchableOpacity key={i} onPress={() => goToSlide(i)}>
                    <View style={[
                      styles.dot,
                      {
                        backgroundColor: i === slideIdx ? colors.accent : "rgba(255,255,255,0.3)",
                        width: i === slideIdx ? 22 : 8,
                      },
                    ]} />
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.nextBtn, { backgroundColor: colors.accent }]}
                onPress={handleNext}
              >
                <Text style={[styles.nextBtnText, { color: colors.accentForeground }]}>
                  {slideIdx === SLIDES.length - 1 ? "Começar →" : "Próximo →"}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ── QUIZ phase ───────────────────────────────────────────────── */}
        {phase === "quiz" && (
          <View style={[styles.quizContainer, { paddingTop: topPad + 16, paddingBottom: bottomPad + 16 }]}>
            {/* Header */}
            <View style={[styles.quizHeader, { backgroundColor: colors.headerBg }]}>
              <View style={styles.quizHeaderTop}>
                <View>
                  <Text style={styles.quizHeaderLabel}>
                    Pergunta {quizIdx + 1} de {QUIZ_QUESTIONS.length}
                  </Text>
                  <Text style={styles.quizHeaderTitle}>Suas preferências</Text>
                </View>
                <View style={[styles.souviChip, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
                  <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>S</Text>
                </View>
              </View>

              {/* Progress bar */}
              <View style={[styles.quizProgressBg, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
                <View
                  style={[
                    styles.quizProgressFill,
                    {
                      backgroundColor: colors.accent,
                      width: `${((quizIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` as any,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Question */}
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.quizContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.quizQuestion, { color: colors.foreground }]}>
                {q.question}
              </Text>
              {q.type === "multi" && (
                <Text style={[styles.quizHint, { color: colors.mutedForeground }]}>
                  Selecione quantas quiser
                </Text>
              )}

              <View style={[styles.optionsGrid, q.type === "multi" && styles.optionsWrap]}>
                {q.options.map((opt) => {
                  const sel = isSelected(opt.label);
                  return (
                    <TouchableOpacity
                      key={opt.label}
                      style={[
                        styles.optionCard,
                        q.type === "multi" && styles.optionChip,
                        {
                          backgroundColor: sel ? colors.primary : colors.card,
                          borderColor: sel ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => toggleOption(opt.label)}
                      activeOpacity={0.8}
                    >
                      {opt.icon !== "" && (
                        <Feather
                          name={opt.icon as any}
                          size={q.type === "multi" ? 14 : 20}
                          color={sel ? "#fff" : colors.primary}
                        />
                      )}
                      <Text style={[
                        styles.optionLabel,
                        {
                          color: sel ? "#fff" : colors.foreground,
                          fontSize: q.type === "multi" ? 13 : 15,
                        },
                      ]}>
                        {opt.label}
                      </Text>
                      {(opt as any).desc && (
                        <Text style={[styles.optionDesc, { color: sel ? "rgba(255,255,255,0.75)" : colors.mutedForeground }]}>
                          {(opt as any).desc}
                        </Text>
                      )}
                      {sel && q.type !== "multi" && (
                        <View style={styles.checkMark}>
                          <Feather name="check" size={14} color="#fff" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* CTA */}
            <View style={styles.quizFooter}>
              {quizIdx > 0 && (
                <TouchableOpacity
                  style={[styles.backBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
                      setQuizIdx((i) => i - 1);
                      Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
                    });
                  }}
                >
                  <Feather name="arrow-left" size={18} color={colors.foreground} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  styles.nextBtn,
                  styles.quizNextBtn,
                  {
                    backgroundColor: canProceed() ? colors.accent : colors.muted,
                    flex: 1,
                  },
                ]}
                onPress={handleQuizNext}
                disabled={!canProceed()}
              >
                <Text style={[
                  styles.nextBtnText,
                  { color: canProceed() ? colors.accentForeground : colors.mutedForeground },
                ]}>
                  {quizIdx === QUIZ_QUESTIONS.length - 1 ? "Começar a explorar 🌊" : "Continuar →"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },

  // Skip
  skipBtn: {
    position: "absolute",
    right: 16,
    zIndex: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  skipText: { fontSize: 13, fontWeight: "600" },

  // Slides
  slide: { flex: 1 },
  illustrationArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
  },
  textArea: {
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 20,
    gap: 12,
  },
  slideNumPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  slideNumText: { color: "rgba(255,255,255,0.9)", fontSize: 11, fontWeight: "600" },
  slideTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  slideSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 15,
    lineHeight: 22,
  },

  // Slide controls
  slideControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  dots: { flexDirection: "row", gap: 6, alignItems: "center" },
  dot: { height: 8, borderRadius: 4 },
  nextBtn: {
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  nextBtnText: { fontSize: 15, fontWeight: "700" },

  // Illustration shared
  illustrationWrap: { alignItems: "center", justifyContent: "center", width: W * 0.78, height: W * 0.65 },

  // Map illustration
  mapBase: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  mapGridH: { position: "absolute", left: 0, right: 0, height: 1 },
  mapGridV: { position: "absolute", top: 0, bottom: 0, width: 1 },
  road: { position: "absolute", backgroundColor: "#ddd" },
  roadH: { left: 0, right: 0, height: 8 },
  roadV: { top: 0, bottom: 0, width: 8 },
  mapPin: { position: "absolute", alignItems: "center" },
  pinHead: { alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 4 },
  pinTail: { width: 3, height: 8 },
  pinRipple: { position: "absolute", borderWidth: 2, opacity: 0.3 },
  routeLine: { position: "absolute", top: "22%", left: "24%", width: "42%", height: "36%", borderWidth: 2, borderStyle: "dashed", borderRadius: 10 },

  // Chat illustration
  chatMock: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  chatMockHeader: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12 },
  chatAvatar: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  chatMessages: { padding: 10, gap: 8, flex: 1 },
  chatBubbleLeft: { alignSelf: "flex-start", borderRadius: 14, borderBottomLeftRadius: 4, borderWidth: 1, padding: 8, maxWidth: "80%" },
  chatBubbleRight: { alignSelf: "flex-end", borderRadius: 14, borderBottomRightRadius: 4, padding: 8, maxWidth: "75%" },
  chatPlaceCard: { flexDirection: "row", alignItems: "center", gap: 8, padding: 8, borderRadius: 12, borderWidth: 1 },
  chatPlaceImg: { width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  chatNavBtn: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },

  // Phone/offline illustration
  phoneMock: {
    width: "80%",
    height: "100%",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  offlineBar: { flexDirection: "row", alignItems: "center", gap: 6, padding: 10 },
  offlineMap: { flex: 1, position: "relative", overflow: "hidden" },
  offlinePin: { position: "absolute", top: "35%", left: "42%", width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  offlineBadge: { position: "absolute", bottom: 12, right: 12, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },

  // Quiz
  quizContainer: { flex: 1 },
  quizHeader: { paddingHorizontal: 20, paddingBottom: 16, paddingTop: 0 },
  quizHeaderTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  quizHeaderLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: "600", marginBottom: 2 },
  quizHeaderTitle: { color: "#fff", fontSize: 20, fontWeight: "800" },
  souviChip: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  quizProgressBg: { height: 5, borderRadius: 3, overflow: "hidden" },
  quizProgressFill: { height: "100%", borderRadius: 3 },

  quizContent: { padding: 20, paddingBottom: 8, gap: 16 },
  quizQuestion: { fontSize: 22, fontWeight: "800", lineHeight: 30, letterSpacing: -0.3 },
  quizHint: { fontSize: 13, marginTop: -8 },

  optionsGrid: { gap: 10 },
  optionsWrap: { flexDirection: "row", flexWrap: "wrap" },

  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  optionLabel: { fontWeight: "600", flex: 1 },
  optionDesc: { fontSize: 12, position: "absolute", right: 44, top: 18 },
  checkMark: {
    position: "absolute",
    right: 14,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },

  quizFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quizNextBtn: { paddingVertical: 16 },
});
