import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MapContainer } from "@/components/MapContainer";
import { useApp } from "@/context/AppContext";
import {
  CURRENT_CITY_STATE,
  Place,
  mockPlaces,
  mockWeather,
} from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const FILTERS = [
  { label: "Todos", icon: "grid" },
  { label: "Praias", icon: "sun" },
  { label: "Histórico", icon: "book" },
  { label: "Natureza", icon: "wind" },
  { label: "Museus", icon: "layers" },
  { label: "Compras", icon: "shopping-bag" },
];

const categoryFilter: Record<string, string[]> = {
  Todos: [],
  Praias: ["Beach"],
  Histórico: ["Historic"],
  Natureza: ["Nature"],
  Museus: ["Museum", "Culture"],
  Compras: ["Shopping"],
};

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu: require("@/assets/images/genipabu.png"),
  forte: require("@/assets/images/forte.png"),
  restaurant: require("@/assets/images/restaurant.png"),
};

const pinColors: Record<string, string> = {
  Beach: "#00BFA5",
  Historic: "#8B5CF6",
  Nature: "#22C55E",
  Landmark: "#FF6B35",
  Shopping: "#F59E0B",
  Museum: "#EC4899",
  Culture: "#6366F1",
};

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { visitPlace } = useApp();
  const [selectedFilter, setSelectedFilter] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 : 60;

  const filteredPlaces = mockPlaces.filter((p) => {
    const cats = categoryFilter[selectedFilter] ?? [];
    const matchesCat = cats.length === 0 || cats.includes(p.category);
    const matchesSearch =
      searchQuery.trim() === "" ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const selectPlace = (place: Place) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedPlace(place);
    Animated.spring(sheetAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const closePlace = () => {
    Animated.timing(sheetAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setSelectedPlace(null));
  };

  const openMaps = (place: Place) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const url = `https://maps.google.com/?q=${place.latitude},${place.longitude}`;
    Linking.openURL(url);
  };

  const handleVisit = (place: Place) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    visitPlace(place.id);
  };

  const previewTranslate = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [240, 0],
  });

  return (
    <View style={styles.container}>
      <MapContainer
        markers={filteredPlaces.map((place) => ({
          id: place.id,
          latitude: place.latitude,
          longitude: place.longitude,
          category: place.category,
          pinColor: pinColors[place.category] || colors.primary,
          onPress: () => selectPlace(place),
        }))}
      />

      {/* Search bar overlay */}
      <View
        style={[
          styles.searchBar,
          {
            top: topPad + 10,
            backgroundColor: colors.card,
            shadowColor: "#000",
          },
        ]}
      >
        <Feather name="map-pin" size={14} color={colors.primary} />
        <Text style={[styles.cityLabel, { color: colors.mutedForeground }]}>
          {CURRENT_CITY_STATE}
        </Text>
        <View style={[styles.searchDivider, { backgroundColor: colors.border }]} />
        <Feather name="search" size={14} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Buscar lugares..."
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Feather name="x" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Pills */}
      <View style={[styles.filtersWrapper, { top: topPad + 62 }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((f) => {
            const active = selectedFilter === f.label;
            return (
              <TouchableOpacity
                key={f.label}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.12,
                    shadowRadius: 6,
                    elevation: 3,
                  },
                ]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedFilter(f.label);
                }}
              >
                <Feather
                  name={f.icon as any}
                  size={12}
                  color={active ? "#fff" : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? "#fff" : colors.foreground },
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Place Preview Card */}
      {selectedPlace && (
        <Animated.View
          style={[
            styles.previewCard,
            {
              backgroundColor: colors.card,
              bottom: tabBarPad + 12,
              transform: [{ translateY: previewTranslate }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
              elevation: 8,
              borderRadius: 20,
            },
          ]}
        >
          <TouchableOpacity style={styles.closeBtn} onPress={closePlace}>
            <Feather name="x" size={16} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.previewContent}>
            <Image
              source={imageMap[selectedPlace.image] || imageMap.ponta_negra}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <View style={styles.previewInfo}>
              <Text
                style={[styles.previewName, { color: colors.foreground }]}
                numberOfLines={2}
              >
                {selectedPlace.name}
              </Text>
              <View style={styles.previewMeta}>
                <Feather name="star" size={12} color="#FFD700" />
                <Text style={[styles.previewMetaText, { color: colors.mutedForeground }]}>
                  {selectedPlace.rating} · {selectedPlace.category}
                </Text>
              </View>
              <View style={styles.previewMeta}>
                <View
                  style={[
                    styles.openDot,
                    {
                      backgroundColor: selectedPlace.openNow
                        ? colors.success
                        : colors.error,
                    },
                  ]}
                />
                <Text style={[styles.previewMetaText, { color: colors.mutedForeground }]}>
                  {selectedPlace.openNow ? "Aberto" : "Fechado"} · {selectedPlace.openUntil}
                </Text>
              </View>
              <View style={styles.previewBtns}>
                <TouchableOpacity
                  style={[styles.visitBtn, { borderColor: colors.secondary + "50", backgroundColor: colors.secondary + "12" }]}
                  onPress={() => handleVisit(selectedPlace)}
                >
                  <Feather name="check-circle" size={13} color={colors.secondary} />
                  <Text style={[styles.visitBtnText, { color: colors.secondary }]}>Visitei</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.navBtn, { backgroundColor: colors.primary }]}
                  onPress={() => openMaps(selectedPlace)}
                >
                  <Feather name="navigation" size={13} color="#fff" />
                  <Text style={styles.navBtnText}>Navegar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Nearby sheet */}
      {!selectedPlace && (
        <View
          style={[
            styles.nearbySheet,
            {
              bottom: tabBarPad,
              backgroundColor: colors.card,
            },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />

          {/* Conditions strip */}
          <View style={[styles.conditionsStrip, { borderBottomColor: colors.border }]}>
            <View style={styles.conditionItem}>
              <Feather name="sun" size={12} color={colors.primary} />
              <Text style={[styles.conditionText, { color: colors.foreground }]}>
                {mockWeather.temperature}°C
              </Text>
            </View>
            <View style={[styles.condSep, { backgroundColor: colors.border }]} />
            <View style={styles.conditionItem}>
              <Feather name="wind" size={12} color={colors.mutedForeground} />
              <Text style={[styles.conditionText, { color: colors.foreground }]}>
                {mockWeather.windKmh} km/h
              </Text>
            </View>
            <View style={[styles.condSep, { backgroundColor: colors.border }]} />
            <View style={styles.conditionItem}>
              <Feather name="activity" size={12} color={colors.secondary} />
              <Text style={[styles.conditionText, { color: colors.foreground }]}>
                {mockWeather.tides.find((t) => t.type === "high")?.time ?? "—"} ↑
              </Text>
              <Text style={[styles.conditionSub, { color: colors.mutedForeground }]}>
                Maré alta
              </Text>
            </View>
            <View style={[styles.condSep, { backgroundColor: colors.border }]} />
            <View style={styles.conditionItem}>
              <Feather name="umbrella" size={12} color={colors.mutedForeground} />
              <Text style={[styles.conditionText, { color: "#00BFA5" }]}>
                Praia Excelente
              </Text>
            </View>
          </View>

          <Text style={[styles.nearbyTitle, { color: colors.foreground }]}>
            Locais próximos ({filteredPlaces.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.nearbyList}
          >
            {filteredPlaces.map((place) => (
              <TouchableOpacity
                key={place.id}
                style={[
                  styles.nearbyItem,
                  { backgroundColor: colors.muted, borderRadius: 14 },
                ]}
                onPress={() => selectPlace(place)}
              >
                <Image
                  source={imageMap[place.image] || imageMap.ponta_negra}
                  style={styles.nearbyImage}
                  resizeMode="cover"
                />
                <View style={styles.nearbyInfo}>
                  <Text
                    style={[styles.nearbyItemName, { color: colors.foreground }]}
                    numberOfLines={2}
                  >
                    {place.name}
                  </Text>
                  <View style={styles.nearbyMeta}>
                    <Feather name="star" size={10} color="#FFD700" />
                    <Text style={[styles.nearbyRating, { color: colors.mutedForeground }]}>
                      {place.rating}
                    </Text>
                    <Text style={[styles.nearbyDist, { color: colors.primary }]}>
                      · {place.distance}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    zIndex: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cityLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  searchDivider: {
    width: 1,
    height: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    padding: 0,
  },
  filtersWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 10,
  },
  filters: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
  },
  previewCard: {
    position: "absolute",
    left: 16,
    right: 16,
    padding: 14,
  },
  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 1,
    padding: 4,
  },
  previewContent: {
    flexDirection: "row",
    gap: 12,
  },
  previewImage: {
    width: 90,
    height: 110,
    borderRadius: 12,
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4,
    paddingRight: 20,
  },
  previewMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 3,
  },
  previewMetaText: {
    fontSize: 12,
  },
  openDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  previewBtns: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  visitBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  visitBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 7,
    borderRadius: 10,
  },
  navBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  nearbySheet: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingBottom: 12,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 10,
  },
  conditionsStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    marginBottom: 10,
    gap: 0,
  },
  conditionItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  conditionText: {
    fontSize: 11,
    fontWeight: "700",
  },
  conditionSub: {
    fontSize: 10,
  },
  condSep: {
    width: 1,
    height: 18,
    marginHorizontal: 8,
  },
  nearbyTitle: {
    fontSize: 14,
    fontWeight: "700",
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  nearbyList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  nearbyItem: {
    width: 120,
    overflow: "hidden",
  },
  nearbyImage: {
    width: 120,
    height: 78,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  nearbyInfo: {
    padding: 6,
  },
  nearbyItemName: {
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 14,
    marginBottom: 3,
  },
  nearbyMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  nearbyRating: {
    fontSize: 10,
    fontWeight: "600",
  },
  nearbyDist: {
    fontSize: 10,
    fontWeight: "600",
  },
});
