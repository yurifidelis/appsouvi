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
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MapContainer } from "@/components/MapContainer";
import { useColors } from "@/hooks/useColors";
import {
  CURRENT_CITY,
  Place,
  mockPlaces,
} from "@/data/mockData";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const FILTERS = ["All", "Beaches", "Sights", "History", "Nature", "Events", "Food"];

const categoryFilter: Record<string, string[]> = {
  All: [],
  Beaches: ["Beach"],
  Sights: ["Landmark"],
  History: ["Historic"],
  Nature: ["Nature"],
  Events: [],
  Food: [],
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
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 : 60;

  const filteredPlaces =
    selectedFilter === "All"
      ? mockPlaces
      : mockPlaces.filter((p) => {
          const cats = categoryFilter[selectedFilter];
          return cats.length === 0 || cats.includes(p.category);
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

  const previewTranslate = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [200, 0],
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

      {/* Filter Pills */}
      <View
        style={[
          styles.filtersWrapper,
          { top: topPad + 12 },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.filterPill,
                {
                  backgroundColor:
                    selectedFilter === f ? colors.primary : colors.card,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.12,
                  shadowRadius: 6,
                  elevation: 3,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedFilter(f);
              }}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: selectedFilter === f ? "#fff" : colors.foreground,
                  },
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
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
              borderRadius: colors.radius,
            },
          ]}
        >
          <TouchableOpacity style={styles.closeBtn} onPress={closePlace}>
            <Feather name="x" size={16} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.previewContent}>
            <Image
              source={imageMap[selectedPlace.image] || imageMap.ponta_negra}
              style={[styles.previewImage, { borderRadius: 12 }]}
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
                  {selectedPlace.openNow ? "Open" : "Closed"} · {selectedPlace.openUntil}
                </Text>
              </View>
              <View style={styles.previewBtns}>
                <TouchableOpacity
                  style={[styles.detailsBtn, { borderColor: colors.border }]}
                >
                  <Text style={[styles.detailsBtnText, { color: colors.foreground }]}>
                    Details
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.navBtn, { backgroundColor: colors.primary }]}
                  onPress={() => openMaps(selectedPlace)}
                >
                  <Feather name="navigation" size={13} color="#fff" />
                  <Text style={styles.navBtnText}>Navigate</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Nearby list */}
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
          <Text style={[styles.nearbyTitle, { color: colors.foreground }]}>
            Nearby Places ({filteredPlaces.length})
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
                  { backgroundColor: colors.muted, borderRadius: 12 },
                ]}
                onPress={() => selectPlace(place)}
              >
                <Image
                  source={imageMap[place.image] || imageMap.ponta_negra}
                  style={styles.nearbyImage}
                  resizeMode="cover"
                />
                <Text
                  style={[styles.nearbyItemName, { color: colors.foreground }]}
                  numberOfLines={2}
                >
                  {place.name}
                </Text>
                <Text style={[styles.nearbyDist, { color: colors.primary }]}>
                  {place.distance}
                </Text>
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
  webMapFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  webMapText: {
    fontSize: 16,
    fontWeight: "600",
  },
  webMapSub: {
    fontSize: 13,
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
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterText: {
    fontSize: 13,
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
  detailsBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  detailsBtnText: {
    fontSize: 13,
    fontWeight: "600",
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
    paddingTop: 8,
    paddingBottom: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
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
    marginBottom: 10,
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
    width: 110,
    overflow: "hidden",
  },
  nearbyImage: {
    width: 110,
    height: 70,
    borderRadius: 10,
    marginBottom: 5,
  },
  nearbyItemName: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 15,
  },
  nearbyDist: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: "600",
  },
});
