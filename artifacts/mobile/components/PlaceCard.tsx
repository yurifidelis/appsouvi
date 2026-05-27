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
  genipabu: require("@/assets/images/genipabu.png"),
  forte: require("@/assets/images/forte.png"),
  restaurant: require("@/assets/images/restaurant.png"),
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

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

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

  const cardWidth = compact ? 200 : 260;

  return (
    <Animated.View style={[{ transform: [{ scale }] }]}>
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
              colors={["transparent", "rgba(0,0,0,0.7)"]}
              style={styles.gradient}
            />
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{place.category}</Text>
            </View>
            {onFavorite && (
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onFavorite();
                }}
                style={styles.heartBtn}
              >
                <Feather
                  name={isFavorite ? "heart" : "heart"}
                  size={16}
                  color={isFavorite ? "#FF6B35" : "#fff"}
                />
              </TouchableOpacity>
            )}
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
                  {place.crowdLevel === "quiet" ? "Quiet" : place.crowdLevel === "moderate" ? "Moderate" : "Busy"}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.cardBottom}>
            <View style={styles.metaRow}>
              <Feather name="map-pin" size={12} color={colors.mutedForeground} />
              <Text style={[styles.distance, { color: colors.mutedForeground }]}>
                {place.distance}
              </Text>
              <View
                style={[
                  styles.openBadge,
                  { backgroundColor: place.openNow ? "#E8F5E9" : "#FFEBEE" },
                ]}
              >
                <Text
                  style={[
                    styles.openText,
                    { color: place.openNow ? colors.success : colors.error },
                  ]}
                >
                  {place.openNow ? "Open" : "Closed"}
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    marginRight: 12,
    marginBottom: 4,
  },
  imageContainer: {
    height: 160,
    overflow: "hidden",
    position: "relative",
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
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  categoryText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
  },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.3)",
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
    fontWeight: "500",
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
    fontWeight: "600",
  },
});
