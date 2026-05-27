import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface MarkerData {
  id: string;
  latitude: number;
  longitude: number;
  category: string;
  pinColor: string;
  onPress: () => void;
}

interface MapContainerProps {
  markers: MarkerData[];
}

export function MapContainer({ markers }: MapContainerProps) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      <Feather name="map" size={48} color={colors.mutedForeground} />
      <Text style={[styles.text, { color: colors.mutedForeground }]}>
        Interactive map available on iOS & Android
      </Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        {markers.length} places nearby
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  sub: {
    fontSize: 13,
  },
});
