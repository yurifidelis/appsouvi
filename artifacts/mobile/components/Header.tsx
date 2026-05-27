import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { CURRENT_CITY, CURRENT_NEIGHBORHOOD } from "@/data/mockData";

const placeholders = [
  "Buscar lugares...",
  "Encontrar restaurantes...",
  "Planejar um roteiro...",
  "Descobrir joias escondidas...",
];

export function Header() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [searchText, setSearchText] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isFocused && searchText === "") {
        Animated.sequence([
          Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]).start();
        setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [isFocused, searchText]);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.headerBg,
          paddingTop: topPad + 10,
        },
      ]}
    >
      {/* Top row */}
      <View style={styles.topRow}>
        <View style={styles.leftSection}>
          <View style={[styles.avatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={[styles.avatarText, { color: colors.headerText }]}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={[styles.userName, { color: colors.headerText }]}>
              {user.name}
            </Text>
            <View style={styles.levelRow}>
              <View style={[styles.levelBadge, { backgroundColor: colors.accent + "30" }]}>
                <Text style={[styles.levelText, { color: colors.accent }]}>
                  {user.level}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.rightSection}>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={11} color={colors.accent} />
            <Text style={[styles.location, { color: "rgba(255,255,255,0.85)" }]} numberOfLines={1}>
              {CURRENT_NEIGHBORHOOD}, {CURRENT_CITY}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.notifBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Feather name="bell" size={18} color={colors.headerText} />
            <View style={[styles.badge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.badgeText, { color: colors.accentForeground }]}>3</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search bar */}
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: "rgba(255,255,255,0.15)",
            borderRadius: 14,
            borderColor: isFocused ? colors.accent : "transparent",
            borderWidth: 1.5,
          },
        ]}
      >
        <Feather name="search" size={16} color="rgba(255,255,255,0.7)" />
        <Animated.Text
          style={[
            styles.placeholder,
            { color: "rgba(255,255,255,0.6)", opacity: searchText === "" ? fadeAnim : 0 },
          ]}
          pointerEvents="none"
        >
          {placeholders[placeholderIndex]}
        </Animated.Text>
        <TextInput
          style={[styles.searchInput, { color: colors.headerText }]}
          value={searchText}
          onChangeText={setSearchText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
          placeholderTextColor="rgba(255,255,255,0.5)"
        />
        {searchText !== "" && (
          <TouchableOpacity onPress={() => setSearchText("")}>
            <Feather name="x" size={14} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    zIndex: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
  },
  userName: {
    fontSize: 15,
    fontWeight: "700",
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  levelBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelText: {
    fontSize: 10,
    fontWeight: "700",
  },
  rightSection: {
    alignItems: "flex-end",
    gap: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  location: {
    fontSize: 11,
    maxWidth: 130,
  },
  notifBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "700",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    gap: 8,
  },
  placeholder: {
    position: "absolute",
    left: 38,
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
});
