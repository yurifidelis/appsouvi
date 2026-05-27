import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Place } from "@/data/mockData";

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu:    require("@/assets/images/genipabu.png"),
  forte:       require("@/assets/images/forte.png"),
  restaurant:  require("@/assets/images/restaurant.png"),
};

interface PlaceCardProps {
  place: Place;
  onPress?: () => void;
  isFavorite?: boolean;
  onFavorite?: () => void;
  compact?: boolean;
}

export function PlaceCard({
  place,
  onPress,
  isFavorite,
  onFavorite,
  compact,
}: PlaceCardProps) {
  const colors = useColors();
  const scale = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const crowdColor =
    place.crowdLevel === "quiet"
      ? colors.success
      : place.crowdLevel === "moderate"
        ? colors.warning
        : colors.error;

  const crowdLabel =
    place.crowdLevel === "quiet"
      ? "Tranquilo"
      : place.crowdLevel === "moderate"
        ? "Moderado"
        : "Movimentado";

  const cardWidth = compact ? 200 : 260;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View
          style={[
            styles.card,
            {
              width: cardWidth,
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.imageContainer, { borderRadius: colors.radius }]}>
            <Image
              source={imageMap[place.image] || imageMap.ponta_negra}
              style={styles.image}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.75)"]}
              style={styles.gradient}
            />

            {/* Category pill */}
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: colors.primary + "CC" },
              ]}
            >
              <Text style={styles.categoryText}>{place.category}</Text>
            </View>

            {/* Favorite button */}
            {onFavorite && (
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onFavorite();
                }}
                style={[
                  styles.heartBtn,
                  {
                    backgroundColor: isFavorite
                      ? colors.accent + "EE"
                      : "rgba(0,0,0,0.35)",
                  },
                ]}
              >
                <Feather
                  name="heart"
                  size={15}
                  color={isFavorite ? colors.accentForeground : "#fff"}
                />
              </TouchableOpacity>
            )}

            {/* Bottom info overlay */}
            <View style={styles.bottomInfo}>
              <Text style={styles.placeName} numberOfLines={1}>
                {place.name}
              </Text>
              <View style={styles.ratingRow}>
                <Feather name="star" size={12} color="#FFD700" />
                <Text style={styles.rating}>{place.rating}</Text>
                <Text style={styles.reviewCount}>({place.reviewCount})</Text>
                <View style={[styles.crowdDot, { backgroundColor: crowdColor }]} />
                <Text style={[styles.crowdText, { color: crowdColor }]}>
                  {crowdLabel}
                </Text>
              </View>
            </View>
          </View>

          {/* Card bottom */}
          <View style={styles.cardBottom}>
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={12} color={colors.mutedForeground} />
              <Text style={[styles.distance, { color: colors.mutedForeground }]}>
                {place.distance}
              </Text>
              <View
                style={[
                  styles.openBadge,
                  {
                    backgroundColor: place.openNow
                      ? colors.badgeOpen.bg
                      : colors.badgeClosed.bg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.openText,
                    {
                      color: place.openNow
                        ? colors.badgeOpen.text
                        : colors.badgeClosed.text,
                    },
                  ]}
                >
                  {place.openNow ? "Aberto" : "Fechado"}
                </Text>
              </View>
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
    marginRight: 12,
    marginBottom: 4,
  },
  imageContainer: {
    height: 160,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70%",
  },
  categoryBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  categoryText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    padding: 6,
    borderRadius: 20,
  },
  bottomInfo: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
  },
  placeName: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    gap: 3,
  },
  rating: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  reviewCount: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
  },
  crowdDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginLeft: 4,
  },
  crowdText: {
    fontSize: 10,
    fontWeight: "600",
  },
  cardBottom: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  distance: {
    fontSize: 12,
    flex: 1,
  },
  openBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  openText: {
    fontSize: 10,
    fontWeight: "700",
  },
});
