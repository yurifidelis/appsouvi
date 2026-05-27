import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Restaurant } from "@/data/mockData";

const imageMap: Record<string, any> = {
  restaurant: require("@/assets/images/restaurant.png"),
  ponta_negra: require("@/assets/images/ponta_negra.png"),
};

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress?: () => void;
}

export function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  const openMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const url = `https://maps.google.com/?q=${restaurant.latitude},${restaurant.longitude}`;
    Linking.openURL(url);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <Image
            source={imageMap[restaurant.image] || imageMap.restaurant}
            style={[styles.image, { borderRadius: colors.radius - 4 }]}
            resizeMode="cover"
          />
          <View style={styles.content}>
            <View style={styles.topRow}>
              <Text
                style={[styles.name, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {restaurant.name}
              </Text>
              <View
                style={[
                  styles.openBadge,
                  {
                    backgroundColor: restaurant.openNow
                      ? colors.badgeOpen.bg
                      : colors.badgeClosed.bg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.openText,
                    {
                      color: restaurant.openNow
                        ? colors.badgeOpen.text
                        : colors.badgeClosed.text,
                    },
                  ]}
                >
                  {restaurant.openNow
                    ? `Aberto · ${restaurant.openUntil}`
                    : "Fechado"}
                </Text>
              </View>
            </View>
            <Text style={[styles.cuisine, { color: colors.mutedForeground }]}>
              {restaurant.cuisine}
            </Text>
            <Text
              style={[styles.description, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {restaurant.description}
            </Text>
            <View style={styles.bottomRow}>
              <View style={styles.ratingRow}>
                <Feather name="star" size={13} color="#FFD700" />
                <Text style={[styles.rating, { color: colors.foreground }]}>
                  {restaurant.rating}
                </Text>
                <Text
                  style={[
                    styles.reviewCount,
                    { color: colors.mutedForeground },
                  ]}
                >
                  ({restaurant.reviewCount})
                </Text>
              </View>
              <Text style={[styles.price, { color: colors.primary }]}>
                {restaurant.priceRange}
              </Text>
              <View style={styles.distanceRow}>
                <Feather
                  name="map-pin"
                  size={11}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.distance,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {restaurant.distance}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.directionsBtn, { backgroundColor: colors.primary }]}
                onPress={openMaps}
              >
                <Feather name="navigation" size={12} color="#fff" />
                <Text style={styles.directionsBtnText}>Go</Text>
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
    flexDirection: "row",
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  image: {
    width: 88,
    height: 88,
  },
  content: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },
  openBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  openText: {
    fontSize: 10,
    fontWeight: "600",
  },
  cuisine: {
    fontSize: 12,
    marginTop: 1,
  },
  description: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  rating: {
    fontSize: 12,
    fontWeight: "600",
  },
  reviewCount: {
    fontSize: 10,
  },
  price: {
    fontSize: 12,
    fontWeight: "700",
  },
  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    flex: 1,
  },
  distance: {
    fontSize: 11,
  },
  directionsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  directionsBtnText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
});
