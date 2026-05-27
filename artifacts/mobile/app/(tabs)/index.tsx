import { Feather } from "@expo/vector-icons";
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
  mockEvents,
  mockItineraries,
  mockPlaces,
  mockRestaurants,
} from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

function getGreeting(name: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${name}!`;
  if (hour < 18) return `Good afternoon, ${name}!`;
  return `Good evening, ${name}!`;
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
          <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const { user, toggleFavoritePlace, toggleFavoriteItinerary } = useApp();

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
        {/* Greeting + Weather */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.foreground }]}>
              {greeting}
            </Text>
            <Text style={[styles.greetingSub, { color: colors.mutedForeground }]}>
              Ready to explore Natal?
            </Text>
          </View>
        </View>

        <WeatherWidget temperature={29} condition="Sunny" city="Natal, RN" />

        {/* Trending */}
        <SectionHeader
          title="Trending in Natal"
          subtitle="Most visited this week"
          onSeeAll={() => {}}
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

        {/* Best Restaurants */}
        <SectionHeader
          title="Best Restaurants Nearby"
          subtitle="Curated local favorites"
          onSeeAll={() => {}}
        />
        <View style={styles.restaurantList}>
          {mockRestaurants.slice(0, 4).map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </View>

        {/* Tourist Spots Grid */}
        <SectionHeader title="Top Tourist Spots" onSeeAll={() => {}} />
        <View style={styles.spotsGrid}>
          {mockPlaces.slice(0, 4).map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              compact
              isFavorite={user.favoritePlaces.includes(place.id)}
              onFavorite={() => toggleFavoritePlace(place.id)}
            />
          ))}
        </View>

        {/* Events */}
        <SectionHeader
          title="Events This Week"
          subtitle="Don't miss out"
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

        {/* Suggested Itineraries */}
        <SectionHeader
          title="Suggested Itineraries"
          subtitle="AI-curated routes for you"
          onSeeAll={() => {}}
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
    paddingTop: 16,
  },
  greetingRow: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  greetingSub: {
    fontSize: 14,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    marginTop: 20,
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
  },
  restaurantList: {
    paddingHorizontal: 16,
  },
  spotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 0,
  },
  itineraryList: {
    paddingHorizontal: 16,
  },
});
