import { Feather } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Event } from "@/data/mockData";

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  forte: require("@/assets/images/forte.png"),
  restaurant: require("@/assets/images/restaurant.png"),
  genipabu: require("@/assets/images/genipabu.png"),
};

const categoryColor: Record<string, string> = {
  Music: "#8B5CF6",
  Market: "#00BFA5",
  Tour: "#FF6B35",
  Festival: "#F59E0B",
  Sports: "#22C55E",
};

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const colors = useColors();
  const catColor = categoryColor[event.category] || colors.primary;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderRadius: colors.radius, width: 200 },
      ]}
    >
      <View style={styles.imageWrap}>
        <Image
          source={imageMap[event.image] || imageMap.ponta_negra}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={[styles.catBadge, { backgroundColor: catColor }]}>
          <Text style={styles.catText}>{event.category}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {event.name}
        </Text>
        <View style={styles.row}>
          <Feather name="calendar" size={11} color={colors.primary} />
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {event.date} · {event.time}
          </Text>
        </View>
        <View style={styles.row}>
          <Feather name="map-pin" size={11} color={colors.mutedForeground} />
          <Text
            style={[styles.meta, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {event.location}
          </Text>
        </View>
        <Text style={[styles.price, { color: colors.primary }]}>{event.price}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageWrap: {
    height: 110,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  catBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  catText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  content: {
    padding: 10,
    gap: 4,
  },
  name: {
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 17,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  meta: {
    fontSize: 11,
    flex: 1,
  },
  price: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },
});
