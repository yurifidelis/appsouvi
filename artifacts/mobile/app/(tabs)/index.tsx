import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { EventCard } from "@/components/EventCard";
import { Header } from "@/components/Header";
import { ItineraryCard } from "@/components/ItineraryCard";
import { PlaceCard } from "@/components/PlaceCard";
import { RestaurantCard } from "@/components/RestaurantCard";
import { WeatherWidget } from "@/components/WeatherWidget";
import { useApp } from "@/context/AppContext";
import {
  CURRENT_CITY,
  mockEvents,
  mockItineraries,
  mockPlaces,
  mockRestaurants,
  mockWeather,
} from "@/data/mockData";
import { useSmartContext } from "@/hooks/useSmartContext";
import { useColors } from "@/hooks/useColors";

// ─── Quick actions (Souvenir palette) ─────────────────────────────────────────
const QUICK_ACTIONS = [
  { icon: "map",            label: "Explorar",     tab: "explore",      colorKey: "primary" },
  { icon: "coffee",         label: "Restaurantes", tab: "explore",      colorKey: "secondary" },
  { icon: "navigation",     label: "Roteiros",     tab: "itineraries",  colorKey: "accent" },
  { icon: "message-circle", label: "Souvi AI",     tab: "chat",         colorKey: "primary" },
] as const;

// ─── SectionHeader ────────────────────────────────────────────────────────────
function SectionHeader({
  title,
  subtitle,
  badge,
  onSeeAll,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  onSeeAll?: () => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <View style={styles.sectionTitleRow}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
          {badge && (
            <View style={[styles.sectionBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.sectionBadgeText}>{badge}</Text>
            </View>
          )}
        </View>
        {subtitle && (
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>{subtitle}</Text>
        )}
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>Ver todos</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Proactive Card ───────────────────────────────────────────────────────────
function ProactiveCard({
  emoji,
  text,
  cta,
  ctaTab,
  onDismiss,
}: {
  emoji: string;
  text: string;
  cta?: string;
  ctaTab?: string;
  onDismiss: () => void;
}) {
  const colors = useColors();
  const router = useRouter();

  return (
    <LinearGradient
      colors={[colors.primary, colors.primary + "D0"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.proactiveCard}
    >
      <TouchableOpacity
        style={styles.proactiveDismiss}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onDismiss(); }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Feather name="x" size={14} color="rgba(255,255,255,0.7)" />
      </TouchableOpacity>

      <View style={styles.proactiveIcon}>
        <Text style={{ fontSize: 24 }}>{emoji}</Text>
      </View>

      <View style={styles.proactiveBody}>
        <Text style={styles.proactiveLabel}>Souvi diz</Text>
        <Text style={styles.proactiveText}>{text}</Text>
        {cta && ctaTab && (
          <TouchableOpacity
            style={[styles.proactiveCta, { backgroundColor: colors.accent }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(`/(tabs)/${ctaTab}` as any);
            }}
          >
            <Text style={[styles.proactiveCtaText, { color: colors.accentForeground }]}>{cta}</Text>
            <Feather name="arrow-right" size={12} color={colors.accentForeground} />
          </TouchableOpacity>
        )}
      </View>
    </LinearGradient>
  );
}

// ─── Context tip strip ────────────────────────────────────────────────────────
function ContextTip({ text, icon }: { text: string; icon: string }) {
  const colors = useColors();
  return (
    <View style={[styles.contextTip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Feather name={icon as any} size={13} color={colors.primary} />
      <Text style={[styles.contextTipText, { color: colors.foreground }]}>{text}</Text>
    </View>
  );
}

// ─── Crowd pill ───────────────────────────────────────────────────────────────
function CrowdPill({ level, colors }: { level: string; colors: any }) {
  const c = level === "quiet" ? colors.success : level === "moderate" ? colors.warning : colors.error;
  const lbl = level === "quiet" ? "Tranquilo" : level === "moderate" ? "Moderado" : "Cheio";
  return (
    <View style={[styles.crowdPill, { backgroundColor: c + "20" }]}>
      <View style={[styles.crowdDot, { backgroundColor: c }]} />
      <Text style={[styles.crowdPillText, { color: c }]}>{lbl}</Text>
    </View>
  );
}

// ─── ClosingSoon mini card ────────────────────────────────────────────────────
function ClosingSoonCard({ place }: { place: any }) {
  const colors = useColors();
  return (
    <View style={[styles.closingCard, { backgroundColor: colors.card, borderColor: colors.error + "30" }]}>
      <View style={[styles.closingUrgency, { backgroundColor: colors.error + "15" }]}>
        <Feather name="clock" size={11} color={colors.error} />
        <Text style={[styles.closingTime, { color: colors.error }]}>{place.openUntil}</Text>
      </View>
      <Text style={[styles.closingName, { color: colors.foreground }]} numberOfLines={2}>
        {place.name}
      </Text>
      <Text style={[styles.closingDist, { color: colors.mutedForeground }]}>{place.distance}</Text>
    </View>
  );
}

// ─── Weekend Trip card ────────────────────────────────────────────────────────
function WeekendTripBanner({ itinerary, onPress }: { itinerary: any; onPress: () => void }) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.weekendBanner, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.weekendBannerLeft}>
        <Text style={styles.weekendEmoji}>🚗</Text>
        <View>
          <Text style={[styles.weekendTitle, { color: colors.foreground }]}>Passeio do fim de semana</Text>
          <Text style={[styles.weekendSub, { color: colors.mutedForeground }]}>
            {itinerary.title} · {itinerary.duration}
          </Text>
        </View>
      </View>
      <View style={[styles.weekendArrow, { backgroundColor: colors.primary }]}>
        <Feather name="arrow-right" size={14} color="#fff" />
      </View>
    </TouchableOpacity>
  );
}

// ─── Tomorrow preview strip ───────────────────────────────────────────────────
function TomorrowStrip() {
  const colors = useColors();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayName = tomorrow.toLocaleDateString("pt-BR", { weekday: "long" });

  return (
    <View style={[styles.tomorrowStrip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.tomorrowLeft}>
        <Feather name="calendar" size={14} color={colors.primary} />
        <View>
          <Text style={[styles.tomorrowTitle, { color: colors.foreground }]}>
            O que fazer amanhã?
          </Text>
          <Text style={[styles.tomorrowSub, { color: colors.mutedForeground }]}>
            {dayName.charAt(0).toUpperCase() + dayName.slice(1)} · {mockWeather.temperature}°C previsto
          </Text>
        </View>
      </View>
      <View style={[styles.tomorrowChips, { gap: 6 }]}>
        {["Praia", "Cultura", "Gastronomia"].map((tag) => (
          <View key={tag} style={[styles.tomorrowChip, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.tomorrowChipText, { color: colors.primary }]}>{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user, cityExplorationPct, toggleFavoritePlace, toggleFavoriteItinerary } = useApp();
  const ctx = useSmartContext(user.visitedPlaces);

  const tabBarPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  const quickActionColors = {
    primary:   colors.primary,
    secondary: colors.secondary,
    accent:    colors.accent,
  };

  // Context-filtered places for the primary carousel
  const primaryPlaces = useMemo(() => {
    if (ctx.isBadWeather) return ctx.data.indoorPlaces;
    if (ctx.slot === "night") return mockPlaces.filter((p) => p.openNow);
    return ctx.data.trendingPlaces;
  }, [ctx]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: tabBarPad }]}
      >
        {/* ── Proactive Souvi Card ────────────────────────────────────── */}
        {!ctx.proactiveDismissed && (
          <View style={styles.sectionPad}>
            <ProactiveCard
              emoji={ctx.proactive.emoji}
              text={ctx.proactive.text}
              cta={ctx.proactive.cta}
              ctaTab={ctx.proactive.ctaTab}
              onDismiss={ctx.dismissProactive}
            />
          </View>
        )}

        {/* ── Hero Greeting ───────────────────────────────────────────── */}
        <View style={[styles.heroBlock, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "20" }]}>
          <View style={styles.heroText}>
            <View style={styles.heroTop}>
              <Text style={styles.heroEmoji}>{ctx.greeting.emoji}</Text>
              <Text style={[styles.greeting, { color: colors.foreground }]}>{ctx.greeting.text}</Text>
            </View>
            <Text style={[styles.greetingSub, { color: colors.mutedForeground }]}>{ctx.greeting.sub}</Text>
          </View>
          {cityExplorationPct > 0 && (
            <View style={[styles.explorationBadge, { backgroundColor: colors.primary }]}>
              <Feather name="compass" size={11} color="#fff" />
              <Text style={styles.explorationText}>{cityExplorationPct}% explorado</Text>
            </View>
          )}
        </View>

        {/* ── Context tip strip ───────────────────────────────────────── */}
        <View style={styles.sectionPad}>
          <ContextTip
            text={ctx.weatherTip}
            icon={ctx.isBadWeather ? "cloud-rain" : ctx.slot === "night" ? "moon" : "sun"}
          />
          {ctx.isWeekend && (
            <View style={{ marginTop: 8 }}>
              <ContextTip text="Fim de semana em Natal — feiras e eventos especiais hoje!" icon="star" />
            </View>
          )}
        </View>

        {/* ── Weekend Trip Banner ─────────────────────────────────────── */}
        {ctx.isWeekend && ctx.data.weekendItinerary && (
          <View style={styles.sectionPad}>
            <WeekendTripBanner
              itinerary={ctx.data.weekendItinerary}
              onPress={() => router.push("/(tabs)/itineraries" as any)}
            />
          </View>
        )}

        {/* ── Weather Widget ──────────────────────────────────────────── */}
        <WeatherWidget weather={mockWeather} />

        {/* ── Quick Actions ───────────────────────────────────────────── */}
        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((action) => {
            const col = quickActionColors[action.colorKey as keyof typeof quickActionColors] ?? colors.primary;
            return (
              <TouchableOpacity
                key={action.label}
                style={styles.quickAction}
                onPress={() => {
                  Haptics.selectionAsync();
                  router.push(`/(tabs)/${action.tab}` as any);
                }}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: col + "18" }]}>
                  <Feather name={action.icon as any} size={20} color={col} />
                </View>
                <Text style={[styles.quickActionLabel, { color: colors.foreground }]} numberOfLines={1}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ══════════════════════════════════════════════════════════════
            MORNING (05–11): cafés + short itinerary + low-crowd spots
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot === "morning" && (
          <>
            <SectionHeader
              title="Pontos com menor fila agora"
              subtitle="Aproveite a manhã tranquila"
              badge={`${ctx.data.quietPlaces.length} locais`}
              onSeeAll={() => router.push("/(tabs)/explore" as any)}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {(ctx.data.quietPlaces.length > 0 ? ctx.data.quietPlaces : mockPlaces.slice(0, 4)).map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  isFavorite={user.favoritePlaces.includes(place.id)}
                  onFavorite={() => toggleFavoritePlace(place.id)}
                />
              ))}
            </ScrollView>

            {ctx.data.shortItinerary && (
              <>
                <SectionHeader
                  title="Roteiro curto de manhã"
                  subtitle="Perfeito para 2-3 horas"
                />
                <View style={styles.sectionPad}>
                  <ItineraryCard
                    itinerary={ctx.data.shortItinerary}
                    isFavorite={user.favoriteItineraries.includes(ctx.data.shortItinerary.id)}
                    onFavorite={() => toggleFavoriteItinerary(ctx.data.shortItinerary!.id)}
                  />
                </View>
              </>
            )}
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            LUNCH (12–14): restaurantes abertos + atividades populares
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot === "lunch" && (
          <>
            <SectionHeader
              title="Restaurantes para almoço"
              subtitle="Abertos agora · ordenados por avaliação"
              onSeeAll={() => router.push("/(tabs)/explore" as any)}
            />
            <View style={[styles.sectionPad, { gap: 10 }]}>
              {(ctx.data.openRestaurants.length > 0 ? ctx.data.openRestaurants : mockRestaurants).slice(0, 3).map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </View>

            {ctx.data.closingPlaces.length > 0 && (
              <>
                <SectionHeader
                  title="⏰ Fecham em breve"
                  subtitle="Aproveite antes que feche hoje"
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
                  {ctx.data.closingPlaces.map((p) => (
                    <ClosingSoonCard key={p.id} place={p} />
                  ))}
                </ScrollView>
              </>
            )}
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            AFTERNOON (15–17): atividades + fechar logo + lugares cheiros
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot === "afternoon" && (
          <>
            <SectionHeader
              title="Atividades populares agora"
              subtitle="Com indicador de lotação ao vivo"
              onSeeAll={() => router.push("/(tabs)/explore" as any)}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {mockPlaces.filter((p) => p.openNow).slice(0, 5).map((place) => (
                <View key={place.id} style={{ position: "relative" }}>
                  <PlaceCard
                    place={place}
                    isFavorite={user.favoritePlaces.includes(place.id)}
                    onFavorite={() => toggleFavoritePlace(place.id)}
                  />
                  <View style={styles.crowdOverlay}>
                    <CrowdPill level={place.crowdLevel} colors={colors} />
                  </View>
                </View>
              ))}
            </ScrollView>

            {ctx.data.closingPlaces.length > 0 && (
              <>
                <SectionHeader
                  title="⏰ Fecham hoje cedo"
                  subtitle="Urgente — não deixe para depois"
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
                  {ctx.data.closingPlaces.map((p) => (
                    <ClosingSoonCard key={p.id} place={p} />
                  ))}
                </ScrollView>
              </>
            )}
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            EVENING (18–21): jantar + eventos agora + preview de amanhã
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot === "evening" && (
          <>
            <SectionHeader
              title="Restaurantes para jantar"
              subtitle="Abertos agora · pela culinária"
              onSeeAll={() => {}}
            />
            <View style={[styles.sectionPad, { gap: 10 }]}>
              {mockRestaurants.filter((r) => r.openNow).slice(0, 3).map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </View>

            <SectionHeader
              title="Eventos acontecendo agora"
              subtitle="Não perca esta noite"
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {mockEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </ScrollView>

            <View style={styles.sectionPad}>
              <TomorrowStrip />
            </View>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            NIGHT (22–04): abertos agora + eventos + tomorrow
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot === "night" && (
          <>
            <SectionHeader
              title="Abertos agora"
              subtitle="Locais que ainda estão de portas abertas"
              badge={`${mockPlaces.filter((p) => p.openNow).length} locais`}
              onSeeAll={() => router.push("/(tabs)/explore" as any)}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {mockPlaces.filter((p) => p.openNow).map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  isFavorite={user.favoritePlaces.includes(place.id)}
                  onFavorite={() => toggleFavoritePlace(place.id)}
                />
              ))}
            </ScrollView>

            <View style={styles.sectionPad}>
              <TomorrowStrip />
            </View>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            BAD WEATHER override: indoor spots
        ══════════════════════════════════════════════════════════════ */}
        {ctx.isBadWeather && (
          <>
            <SectionHeader
              title="🌧 Lugares cobertos para hoje"
              subtitle="Museus, teatro, shopping e restaurantes"
              onSeeAll={() => router.push("/(tabs)/explore" as any)}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {ctx.data.indoorPlaces.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  isFavorite={user.favoritePlaces.includes(place.id)}
                  onFavorite={() => toggleFavoritePlace(place.id)}
                />
              ))}
            </ScrollView>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ALWAYS: Trending / Em Alta
        ══════════════════════════════════════════════════════════════ */}
        <SectionHeader
          title={ctx.isBadWeather ? "Favoritos locais" : `Em Alta em ${CURRENT_CITY}`}
          subtitle={ctx.isBadWeather ? "Selecionados para dias nublados" : "Mais visitados esta semana"}
          onSeeAll={() => router.push("/(tabs)/explore" as any)}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
          {primaryPlaces.slice(0, 6).map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isFavorite={user.favoritePlaces.includes(place.id)}
              onFavorite={() => toggleFavoritePlace(place.id)}
            />
          ))}
        </ScrollView>

        {/* ══════════════════════════════════════════════════════════════
            ALWAYS: Events
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot !== "evening" && (
          <>
            <SectionHeader
              title="Eventos Esta Semana"
              subtitle="Não perca"
              onSeeAll={() => {}}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {mockEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </ScrollView>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ALWAYS: Restaurants (except lunch/evening where shown above)
        ══════════════════════════════════════════════════════════════ */}
        {ctx.slot !== "lunch" && ctx.slot !== "evening" && (
          <>
            <SectionHeader
              title="Melhores Restaurantes"
              subtitle="Favoritos locais selecionados"
              onSeeAll={() => {}}
            />
            <View style={[styles.sectionPad, { gap: 10 }]}>
              {mockRestaurants.slice(0, 3).map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </View>
          </>
        )}

        {/* ══════════════════════════════════════════════════════════════
            ALWAYS: Itineraries
        ══════════════════════════════════════════════════════════════ */}
        <SectionHeader
          title={ctx.isWeekend ? "Roteiros de fim de semana" : "Roteiros Sugeridos"}
          subtitle={ctx.isWeekend ? "Passeios de 1 dia em Natal" : "Criados pela Souvi para você"}
          onSeeAll={() => router.push("/(tabs)/itineraries" as any)}
        />
        <View style={[styles.sectionPad, { gap: 10 }]}>
          {ctx.data.featuredItineraries.slice(0, 3).map((it) => (
            <ItineraryCard
              key={it.id}
              itinerary={it}
              isFavorite={user.favoriteItineraries.includes(it.id)}
              onFavorite={() => toggleFavoriteItinerary(it.id)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingTop: 8, gap: 0 },
  sectionPad: { paddingHorizontal: 16 },
  hList: { paddingHorizontal: 16, paddingBottom: 4, gap: 10 },

  // Proactive card
  proactiveCard: {
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    shadowColor: "#1A5FA8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  proactiveDismiss: {
    position: "absolute",
    top: 12,
    right: 12,
    padding: 4,
    zIndex: 1,
  },
  proactiveIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  proactiveBody: { flex: 1, gap: 6 },
  proactiveLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  proactiveText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
    paddingRight: 20,
  },
  proactiveCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginTop: 2,
  },
  proactiveCtaText: { fontSize: 12, fontWeight: "700" },

  // Hero
  heroBlock: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },
  heroText: { flex: 1 },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  heroEmoji: { fontSize: 20 },
  greeting: { fontSize: 19, fontWeight: "800", letterSpacing: -0.3, flex: 1 },
  greetingSub: { fontSize: 13, marginTop: 2 },
  explorationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
    flexShrink: 0,
  },
  explorationText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  // Context tip
  contextTip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  contextTipText: { fontSize: 13, fontWeight: "500", flex: 1 },

  // Quick actions
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
    gap: 10,
  },
  quickAction: { flex: 1, alignItems: "center", gap: 6 },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: { fontSize: 11, fontWeight: "600", textAlign: "center" },

  // Section header
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  sectionBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  sectionBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  sectionSub: { fontSize: 12, marginTop: 2 },
  seeAll: { fontSize: 13, fontWeight: "600" },

  // Crowd overlay on place card
  crowdOverlay: { position: "absolute", top: 8, left: 8, zIndex: 5 },
  crowdPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  crowdDot: { width: 5, height: 5, borderRadius: 3 },
  crowdPillText: { fontSize: 10, fontWeight: "700" },

  // Closing soon card
  closingCard: {
    width: 130,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  closingUrgency: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8, alignSelf: "flex-start" },
  closingTime: { fontSize: 10, fontWeight: "700" },
  closingName: { fontSize: 12, fontWeight: "700", lineHeight: 16 },
  closingDist: { fontSize: 11 },

  // Weekend banner
  weekendBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  weekendBannerLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  weekendEmoji: { fontSize: 26 },
  weekendTitle: { fontSize: 14, fontWeight: "700" },
  weekendSub: { fontSize: 12, marginTop: 2 },
  weekendArrow: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },

  // Tomorrow strip
  tomorrowStrip: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  tomorrowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  tomorrowTitle: { fontSize: 14, fontWeight: "700" },
  tomorrowSub: { fontSize: 12, marginTop: 2 },
  tomorrowChips: { flexDirection: "row" },
  tomorrowChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  tomorrowChipText: { fontSize: 11, fontWeight: "600" },
});
