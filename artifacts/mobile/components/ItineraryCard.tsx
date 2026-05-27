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
  genipabu:    require("@/assets/images/genipabu.png"),
  forte:       require("@/assets/images/forte.png"),
  restaurant:  require("@/assets/images/restaurant.png"),
};

const categoryColors: Record<string, string> = {
  Família:     "#2D9E5F",
  Aventura:    "#1A5FA8",
  Gastronomia: "#8B5CF6",
  Family:      "#2D9E5F",
  Adventure:   "#1A5FA8",
  Gastronomy:  "#8B5CF6",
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

  const catColor = categoryColors[itinerary.category] ?? colors.primary;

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
              borderColor: colors.border,
              width: horizontal ? 260 : undefined,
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
            <View style={[styles.categoryTag, { backgroundColor: catColor + "CC" }]}>
              <Text style={styles.categoryTagText}>{itinerary.category}</Text>
            </View>
            {onFavorite && (
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onFavorite();
                }}
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: isFavorite
                      ? colors.accent + "EE"
                      : "rgba(0,0,0,0.3)",
                  },
                ]}
              >
                <Feather
                  name="bookmark"
                  size={15}
                  color={isFavorite ? colors.accentForeground : "#fff"}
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
                {itinerary.stops.length} paradas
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
                <Feather name="heart" size={12} color={colors.error} />
                <Text style={[styles.savedCount, { color: colors.mutedForeground }]}>
                  {itinerary.saved.toLocaleString()}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.startBtn, { backgroundColor: colors.accent }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onPress?.();
                }}
              >
                <Text style={[styles.startBtnText, { color: colors.accentForeground }]}>
                  Iniciar
                </Text>
                <Feather name="arrow-right" size={13} color={colors.accentForeground} />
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
    borderWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    marginBottom: 14,
  },
  horizontalCard: {
    marginRight: 14,
    marginBottom: 4,
  },
  imageWrap: {
    height: 160,
    overflow: "hidden",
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  startBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
