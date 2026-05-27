import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface WeatherWidgetProps {
  temperature?: number;
  condition?: string;
  city?: string;
}

export function WeatherWidget({
  temperature = 29,
  condition = "Sunny",
  city = "Natal",
}: WeatherWidgetProps) {
  const colors = useColors();

  const getWeatherIcon = (cond: string) => {
    const c = cond.toLowerCase();
    if (c.includes("sun") || c.includes("clear")) return "sun";
    if (c.includes("cloud")) return "cloud";
    if (c.includes("rain")) return "cloud-rain";
    if (c.includes("thunder")) return "cloud-lightning";
    return "sun";
  };

  return (
    <View
      style={[
        styles.widget,
        { backgroundColor: colors.primary + "18", borderRadius: colors.radius },
      ]}
    >
      <Feather name={getWeatherIcon(condition) as any} size={22} color={colors.primary} />
      <Text style={[styles.temp, { color: colors.foreground }]}>{temperature}°C</Text>
      <Text style={[styles.condition, { color: colors.mutedForeground }]}>{condition}</Text>
      <Text style={[styles.city, { color: colors.mutedForeground }]}>{city}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  widget: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  temp: {
    fontSize: 16,
    fontWeight: "700",
  },
  condition: {
    fontSize: 13,
    flex: 1,
  },
  city: {
    fontSize: 12,
  },
});
