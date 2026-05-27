import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { WeatherData } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

interface WeatherWidgetProps {
  weather: WeatherData;
}

function getWeatherIcon(cond: string) {
  const c = cond.toLowerCase();
  if (c.includes("sol") || c.includes("sun") || c.includes("clear")) return "sun";
  if (c.includes("nuv") || c.includes("cloud")) return "cloud";
  if (c.includes("chuv") || c.includes("rain")) return "cloud-rain";
  if (c.includes("trovoada") || c.includes("thunder")) return "cloud-lightning";
  return "sun";
}

function getUvColor(uv: number) {
  if (uv <= 2) return "#22C55E";
  if (uv <= 5) return "#F59E0B";
  if (uv <= 7) return "#F97316";
  return "#EF4444";
}

function getUvLabel(uv: number) {
  if (uv <= 2) return "Baixo";
  if (uv <= 5) return "Moderado";
  if (uv <= 7) return "Alto";
  if (uv <= 10) return "Muito Alto";
  return "Extremo";
}

function getBeachColor(cond: string) {
  if (cond === "Excellent") return "#00BFA5";
  if (cond === "Good") return "#22C55E";
  if (cond === "Fair") return "#F59E0B";
  return "#EF4444";
}

function getBeachLabel(cond: string) {
  if (cond === "Excellent") return "Excelente";
  if (cond === "Good") return "Boa";
  if (cond === "Fair") return "Regular";
  return "Ruim";
}

function nextTides(tides: WeatherData["tides"]) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const withMin = tides.map((t) => {
    const [h, m] = t.time.split(":").map(Number);
    return { ...t, totalMin: h * 60 + m };
  });

  const upcoming = withMin.filter((t) => t.totalMin > nowMin);
  const sorted = upcoming.length > 0 ? upcoming : withMin;
  return sorted.slice(0, 2);
}

export function WeatherWidget({ weather }: WeatherWidgetProps) {
  const colors = useColors();
  const tides = nextTides(weather.tides);
  const uvColor = getUvColor(weather.uvIndex);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderRadius: 20 },
      ]}
    >
      {/* Top row: temp + condition */}
      <View style={styles.topRow}>
        <View style={styles.tempBlock}>
          <Feather
            name={getWeatherIcon(weather.condition) as any}
            size={28}
            color={colors.primary}
          />
          <View style={styles.tempInfo}>
            <Text style={[styles.temp, { color: colors.foreground }]}>
              {weather.temperature}°C
            </Text>
            <Text style={[styles.condition, { color: colors.mutedForeground }]}>
              {weather.condition} · Sente {weather.feelsLike}°C
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.beachBadge,
            { backgroundColor: getBeachColor(weather.beachCondition) + "20" },
          ]}
        >
          <View
            style={[
              styles.beachDot,
              { backgroundColor: getBeachColor(weather.beachCondition) },
            ]}
          />
          <Text
            style={[
              styles.beachLabel,
              { color: getBeachColor(weather.beachCondition) },
            ]}
          >
            Praia {getBeachLabel(weather.beachCondition)}
          </Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
        <View style={styles.statItem}>
          <Feather name="droplet" size={13} color={colors.mutedForeground} />
          <Text style={[styles.statVal, { color: colors.foreground }]}>
            {weather.humidity}%
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Umidade
          </Text>
        </View>

        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

        <View style={styles.statItem}>
          <Feather name="wind" size={13} color={colors.mutedForeground} />
          <Text style={[styles.statVal, { color: colors.foreground }]}>
            {weather.windKmh} km/h
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Vento
          </Text>
        </View>

        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

        <View style={styles.statItem}>
          <Feather name="sun" size={13} color={uvColor} />
          <Text style={[styles.statVal, { color: colors.foreground }]}>
            UV {weather.uvIndex}
          </Text>
          <Text style={[styles.statLabel, { color: uvColor }]}>
            {getUvLabel(weather.uvIndex)}
          </Text>
        </View>
      </View>

      {/* Tide row */}
      <View style={[styles.tideRow, { borderTopColor: colors.border }]}>
        <Feather name="activity" size={13} color={colors.secondary} />
        <Text style={[styles.tideTitle, { color: colors.mutedForeground }]}>
          Marés:
        </Text>
        {tides.map((tide) => (
          <View key={tide.time} style={styles.tideItem}>
            <Feather
              name={tide.type === "high" ? "arrow-up" : "arrow-down"}
              size={11}
              color={tide.type === "high" ? colors.primary : colors.secondary}
            />
            <Text style={[styles.tideTime, { color: colors.foreground }]}>
              {tide.time}
            </Text>
            <Text style={[styles.tideHeight, { color: colors.mutedForeground }]}>
              {tide.heightM.toFixed(1)}m
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  tempBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tempInfo: {
    gap: 2,
  },
  temp: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  condition: {
    fontSize: 12,
  },
  beachBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  beachDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  beachLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 8,
  },
  statVal: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
  },
  statLabel: {
    fontSize: 10,
  },
  tideRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tideTitle: {
    fontSize: 11,
    fontWeight: "600",
    marginRight: 2,
  },
  tideItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "transparent",
    marginRight: 10,
  },
  tideTime: {
    fontSize: 12,
    fontWeight: "700",
  },
  tideHeight: {
    fontSize: 11,
  },
});
