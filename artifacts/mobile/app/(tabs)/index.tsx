import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useColors } from "@/hooks/useColors";

function getGreeting(name: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Bom dia, ${name}!`;
  if (hour < 18) return `Boa tarde, ${name}!`;
  return `Boa noite, ${name}!`;
}

function SectionHeader({
  title,
  subtitle,
  onSeeAll,
}: {
  title: string;
  subtitle?: string;
  onSeeAll?: () => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>Ver todos</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const QUICK_ACTIONS = [
  { icon: "map", label: "Explorar", color: "#00BFA5", tab: "explore" },
  { icon: "coffee", label: "Restaurantes", color: "#FF6B35", tab: "explore" },
  { icon: "navigation", label: "Roteiros", color: "#8B5CF6", tab: "itineraries" },
  { icon: "message-circle", label: "Souvi AI", color: "#F59E0B", tab: "chat" },
] as const;

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const {
    user,
    cityExplorationPct,
    toggleFavoritePlace,
    toggleFavoriteItinerary,
  } = useApp();

  const greeting = useMemo(() => getGreeting(user.name), [user.name]);
  const tabBarPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarPad },
        ]}
      >
        {/* Hero Greeting */}
        <View
          style={[
            styles.heroBlock,
            { backgroundColor: colors.primary + "12" },
          ]}
        >
          <View style={styles.heroText}>
            <Text style={[styles.greeting, { color: colors.foreground }]}>
              {greeting}
            </Text>
            <Text style={[styles.greetingSub, { color: colors.mutedForeground }]}>
              Pronto para descobrir {CURRENT_CITY}?
            </Text>
          </View>
          {cityExplorationPct > 0 && (
            <View
              style={[
                styles.explorationBadge,
                { backgroundColor: colors.primary },
              ]}
            >
              <Feather name="compass" size={12} color="#fff" />
              <Text style={styles.explorationText}>
                {cityExplorationPct}% explorado
              </Text>
            </View>
          )}
        </View>

        {/* Weather + Tide Card */}
        <WeatherWidget weather={mockWeather} />

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={styles.quickAction}
              onPress={() => {
                Haptics.selectionAsync();
                router.push(`/(tabs)/${action.tab}` as any);
              }}
            >
              <View
                style={[
                  styles.quickActionIcon,
                  { backgroundColor: action.color + "18" },
                ]}
              >
                <Feather name={action.icon as any} size={20} color={action.color} />
              </View>
              <Text
                style={[styles.quickActionLabel, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Trending Places */}
        <SectionHeader
          title={`Em Alta em ${CURRENT_CITY}`}
          subtitle="Mais visitados esta semana"
          onSeeAll={() => router.push("/(tabs)/explore" as any)}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalPad}
        >
          {mockPlaces.slice(0, 6).map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isFavorite={user.favoritePlaces.includes(place.id)}
              onFavorite={() => toggleFavoritePlace(place.id)}
            />
          ))}
        </ScrollView>

        {/* Events */}
        <SectionHeader
          title="Eventos Esta Semana"
          subtitle="Não perca"
          onSeeAll={() => {}}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalPad}
        >
          {mockEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </ScrollView>

        {/* Best Restaurants */}
        <SectionHeader
          title="Melhores Restaurantes"
          subtitle="Favoritos locais selecionados"
          onSeeAll={() => {}}
        />
        <View style={styles.restaurantList}>
          {mockRestaurants.slice(0, 3).map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </View>

        {/* Suggested Itineraries */}
        <SectionHeader
          title="Roteiros Sugeridos"
          subtitle="Rotas criadas pela IA para você"
          onSeeAll={() => router.push("/(tabs)/itineraries" as any)}
        />
        <View style={styles.itineraryList}>
          {mockItineraries.map((it) => (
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
    gap: 0,
  },
  heroBlock: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroText: {
    flex: 1,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  greetingSub: {
    fontSize: 13,
    marginTop: 2,
  },
  explorationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },
  explorationText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
    gap: 10,
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 1,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "600",
  },
  horizontalPad: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    gap: 10,
  },
  restaurantList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  itineraryList: {
    paddingHorizontal: 16,
    gap: 10,
  },
});
