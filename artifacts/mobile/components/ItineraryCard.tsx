import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Itinerary } from "@/data/mockData";

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu: require("@/assets/images/genipabu.png"),
  forte: require("@/assets/images/forte.png"),
  restaurant: require("@/assets/images/restaurant.png"),
};

const categoryColors: Record<string, string> = {
  Family: "#00BFA5",
  Adventure: "#FF6B35",
  Gastronomy: "#8B5CF6",
};

interface ItineraryCardProps {
  itinerary: Itinerary;
  onPress?: () => void;
  isFavorite?: boolean;
  onFavorite?: () => void;
  horizontal?: boolean;
}

export function ItineraryCard({
  itinerary,
  onPress,
  isFavorite,
  onFavorite,
  horizontal,
}: ItineraryCardProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  const catColor = categoryColors[itinerary.category] || colors.primary;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress?.();
        }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View
          style={[
            styles.card,
            horizontal && styles.horizontalCard,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              width: horizontal ? 260 : "auto",
            },
          ]}
        >
          <View style={[styles.imageWrap, { borderRadius: horizontal ? colors.radius : 0 }]}>
            <Image
              source={imageMap[itinerary.image] || imageMap.ponta_negra}
              style={styles.image}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.65)"]}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                styles.categoryTag,
                { backgroundColor: catColor + "CC" },
              ]}
            >
              <Text style={styles.categoryTagText}>{itinerary.category}</Text>
            </View>
            {onFavorite && (
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onFavorite();
                }}
                style={styles.saveBtn}
              >
                <Feather
                  name={isFavorite ? "bookmark" : "bookmark"}
                  size={16}
                  color={isFavorite ? "#FF6B35" : "#fff"}
                />
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.content}>
            <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
              {itinerary.title}
            </Text>
            <View style={styles.metaRow}>
              <Feather name="clock" size={12} color={colors.mutedForeground} />
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                {itinerary.duration}
              </Text>
              <Feather name="map-pin" size={12} color={colors.mutedForeground} />
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                {itinerary.stops.length} stops
              </Text>
            </View>
            <Text
              style={[styles.description, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {itinerary.description}
            </Text>
            <View style={styles.footer}>
              <View style={styles.savedRow}>
                <Feather name="heart" size={12} color={colors.primary} />
                <Text style={[styles.savedCount, { color: colors.mutedForeground }]}>
                  {itinerary.saved.toLocaleString()}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.startBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onPress?.();
                }}
              >
                <Text style={styles.startBtnText}>Start Route</Text>
                <Feather name="arrow-right" size={13} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    marginBottom: 16,
  },
  horizontalCard: {
    marginRight: 14,
    marginBottom: 4,
  },
  imageWrap: {
    height: 160,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  categoryTag: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryTagText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  saveBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: 7,
    borderRadius: 20,
  },
  content: {
    padding: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    marginRight: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  savedCount: {
    fontSize: 12,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  startBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
});
