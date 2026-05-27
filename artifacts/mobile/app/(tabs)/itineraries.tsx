import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ItineraryCard } from "@/components/ItineraryCard";
import { useApp } from "@/context/AppContext";
import { Itinerary, ItineraryStop, mockItineraries } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu: require("@/assets/images/genipabu.png"),
  forte: require("@/assets/images/forte.png"),
  restaurant: require("@/assets/images/restaurant.png"),
};

const TABS = ["For You", "Popular", "My Trips"];

function StopItem({ stop, index }: { stop: ItineraryStop; index: number }) {
  const colors = useColors();
  const openMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`https://maps.google.com/?q=${stop.latitude},${stop.longitude}`);
  };
  return (
    <View style={styles.stopItem}>
      <View style={styles.stopLeft}>
        <View style={[styles.stopNumber, { backgroundColor: colors.primary }]}>
          <Text style={styles.stopNumberText}>{index + 1}</Text>
        </View>
        {true && <View style={[styles.stopLine, { backgroundColor: colors.border }]} />}
      </View>
      <View style={[styles.stopContent, { backgroundColor: colors.card, borderRadius: 14 }]}>
        <Image
          source={imageMap[stop.image] || imageMap.ponta_negra}
          style={styles.stopImage}
          resizeMode="cover"
        />
        <View style={styles.stopInfo}>
          <Text style={[styles.stopName, { color: colors.foreground }]}>{stop.name}</Text>
          <View style={styles.stopMeta}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.stopMetaText, { color: colors.mutedForeground }]}>
              {stop.duration}
            </Text>
            <Feather name="sun" size={11} color={colors.mutedForeground} />
            <Text style={[styles.stopMetaText, { color: colors.mutedForeground }]}>
              {stop.openHours}
            </Text>
          </View>
          <Text style={[styles.stopDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
            {stop.description}
          </Text>
          <TouchableOpacity
            style={[styles.stopNavBtn, { backgroundColor: colors.primary + "20" }]}
            onPress={openMaps}
          >
            <Feather name="navigation" size={12} color={colors.primary} />
            <Text style={[styles.stopNavText, { color: colors.primary }]}>Get Directions</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function ItineraryDetail({
  itinerary,
  onClose,
}: {
  itinerary: Itinerary;
  onClose: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <Modal animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.detailContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.detailHeader, { paddingTop: topPad + 10, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.backBtn, { backgroundColor: colors.muted }]}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.detailTitle, { color: colors.foreground }]} numberOfLines={1}>
            {itinerary.title}
          </Text>
          <TouchableOpacity style={[styles.shareBtn, { backgroundColor: colors.muted }]}>
            <Feather name="share-2" size={18} color={colors.foreground} />
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Image
            source={imageMap[itinerary.image] || imageMap.ponta_negra}
            style={styles.detailCover}
            resizeMode="cover"
          />
          <View style={styles.detailBody}>
            <View style={styles.detailMeta}>
              <View style={styles.detailMetaItem}>
                <Feather name="clock" size={14} color={colors.primary} />
                <Text style={[styles.detailMetaText, { color: colors.foreground }]}>
                  {itinerary.duration}
                </Text>
              </View>
              <View style={styles.detailMetaItem}>
                <Feather name="map-pin" size={14} color={colors.primary} />
                <Text style={[styles.detailMetaText, { color: colors.foreground }]}>
                  {itinerary.stops.length} stops
                </Text>
              </View>
              <View style={styles.detailMetaItem}>
                <Feather name="dollar-sign" size={14} color={colors.primary} />
                <Text style={[styles.detailMetaText, { color: colors.foreground }]}>
                  {itinerary.budget}
                </Text>
              </View>
            </View>
            <Text style={[styles.detailDesc, { color: colors.mutedForeground }]}>
              {itinerary.description}
            </Text>
            <Text style={[styles.stopsHeader, { color: colors.foreground }]}>Route</Text>
            <View style={styles.stopsContainer}>
              {itinerary.stops.map((stop, i) => (
                <StopItem key={stop.id} stop={stop} index={i} />
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function ItinerariesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, toggleFavoriteItinerary } = useApp();
  const [activeTab, setActiveTab] = useState("For You");
  const [selectedItinerary, setSelectedItinerary] = useState<Itinerary | null>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  const displayedItineraries =
    activeTab === "My Trips"
      ? mockItineraries.filter((it) => user.favoriteItineraries.includes(it.id))
      : mockItineraries;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Itineraries
        </Text>
        <View style={styles.tabsRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                {
                  borderBottomColor:
                    activeTab === tab ? colors.primary : "transparent",
                  borderBottomWidth: 2,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                setActiveTab(tab);
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      activeTab === tab
                        ? colors.primary
                        : colors.mutedForeground,
                    fontWeight: activeTab === tab ? "700" : "500",
                  },
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.list, { paddingBottom: tabBarPad }]}
      >
        {displayedItineraries.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="bookmark" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No saved trips
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Save itineraries to access them here
            </Text>
          </View>
        ) : (
          displayedItineraries.map((it) => (
            <ItineraryCard
              key={it.id}
              itinerary={it}
              onPress={() => setSelectedItinerary(it)}
              isFavorite={user.favoriteItineraries.includes(it.id)}
              onFavorite={() => toggleFavoriteItinerary(it.id)}
            />
          ))
        )}
      </ScrollView>

      {selectedItinerary && (
        <ItineraryDetail
          itinerary={selectedItinerary}
          onClose={() => setSelectedItinerary(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 0,
    borderBottomWidth: 1,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  tabsRow: {
    flexDirection: "row",
    gap: 4,
  },
  tab: {
    paddingHorizontal: 4,
    paddingBottom: 10,
    marginRight: 16,
  },
  tabText: {
    fontSize: 14,
  },
  list: {
    padding: 16,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
  // Detail modal
  detailContainer: { flex: 1 },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  detailTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
  },
  shareBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  detailCover: {
    width: "100%",
    height: 220,
  },
  detailBody: {
    padding: 16,
  },
  detailMeta: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 12,
  },
  detailMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  detailMetaText: {
    fontSize: 13,
    fontWeight: "600",
  },
  detailDesc: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  stopsHeader: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  stopsContainer: {},
  stopItem: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  stopLeft: {
    alignItems: "center",
    width: 28,
  },
  stopNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  stopNumberText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  stopLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  stopContent: {
    flex: 1,
    overflow: "hidden",
    marginBottom: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  stopImage: {
    width: "100%",
    height: 100,
  },
  stopInfo: {
    padding: 10,
  },
  stopName: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  stopMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 5,
  },
  stopMetaText: {
    fontSize: 11,
    marginRight: 6,
  },
  stopDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  stopNavBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  stopNavText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
