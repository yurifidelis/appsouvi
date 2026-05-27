import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const LANGUAGES = ["PT", "EN", "ES"];

function BadgeItem({
  badge,
}: {
  badge: {
    id: string;
    name: string;
    icon: string;
    earned: boolean;
    description: string;
  };
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: badge.earned ? colors.primary + "15" : colors.muted,
          borderColor: badge.earned ? colors.primary + "40" : colors.border,
          borderRadius: 14,
          borderWidth: 1,
          opacity: badge.earned ? 1 : 0.5,
        },
      ]}
    >
      <View
        style={[
          styles.badgeIcon,
          {
            backgroundColor: badge.earned ? colors.primary : colors.mutedForeground,
          },
        ]}
      >
        <Feather name={badge.icon as any} size={16} color="#fff" />
      </View>
      <Text
        style={[
          styles.badgeName,
          { color: colors.foreground },
        ]}
        numberOfLines={2}
      >
        {badge.name}
      </Text>
    </View>
  );
}

function StatCard({
  value,
  label,
}: {
  value: number | string;
  label: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
        },
      ]}
    >
      <Text style={[styles.statValue, { color: colors.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  right,
}: {
  icon: string;
  label: string;
  right: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.settingsRow,
        { borderBottomColor: colors.border },
      ]}
    >
      <View style={styles.settingsLeft}>
        <View
          style={[
            styles.settingsIcon,
            { backgroundColor: colors.primary + "15" },
          ]}
        >
          <Feather name={icon as any} size={16} color={colors.primary} />
        </View>
        <Text style={[styles.settingsLabel, { color: colors.foreground }]}>
          {label}
        </Text>
      </View>
      {right}
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    user,
    accessibilityMode,
    darkMode,
    language,
    toggleAccessibility,
    toggleDarkMode,
    setLanguage,
  } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Profile
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarPad }]}
      >
        {/* Avatar + Info */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <View style={[styles.avatarLarge, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.avatarLargeText, { color: colors.primary }]}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.foreground }]}>
              {user.name}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>
              {user.email}
            </Text>
            <View style={styles.levelRow}>
              <View style={[styles.levelBadge, { backgroundColor: colors.secondary + "20" }]}>
                <Text style={[styles.levelText, { color: colors.secondary }]}>
                  {user.level}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Level Progress */}
        <View
          style={[
            styles.progressCard,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <View style={styles.progressHeader}>
            <Text style={[styles.progressLabel, { color: colors.foreground }]}>
              Explorer Level
            </Text>
            <Text style={[styles.progressPct, { color: colors.primary }]}>
              {Math.round(user.levelProgress * 100)}%
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${user.levelProgress * 100}%`,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>
            {Math.round((1 - user.levelProgress) * 100)}% more to reach Local Expert
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard value={user.placesVisited} label="Places" />
          <StatCard value={user.routesCompleted} label="Routes" />
          <StatCard value={user.reviewsPosted} label="Reviews" />
        </View>

        {/* Badges */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Achievements
          </Text>
          <View style={styles.badgesGrid}>
            {user.badges.map((badge) => (
              <BadgeItem key={badge.id} badge={badge} />
            ))}
          </View>
        </View>

        {/* Cities */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Cities Explored
          </Text>
          <View style={styles.citiesRow}>
            {user.citiesExplored.map((city) => (
              <View
                key={city}
                style={[
                  styles.cityTag,
                  { backgroundColor: colors.primary + "15" },
                ]}
              >
                <Feather name="map-pin" size={12} color={colors.primary} />
                <Text style={[styles.cityTagText, { color: colors.primary }]}>
                  {city}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Settings
          </Text>

          <SettingsRow
            icon="wheelchair"
            label="Accessibility Mode"
            right={
              <Switch
                value={accessibilityMode}
                onValueChange={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleAccessibility();
                }}
                trackColor={{ false: colors.border, true: colors.primary + "80" }}
                thumbColor={accessibilityMode ? colors.primary : colors.mutedForeground}
              />
            }
          />

          <SettingsRow
            icon="moon"
            label="Dark Mode"
            right={
              <Switch
                value={darkMode}
                onValueChange={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleDarkMode();
                }}
                trackColor={{ false: colors.border, true: colors.primary + "80" }}
                thumbColor={darkMode ? colors.primary : colors.mutedForeground}
              />
            }
          />

          <SettingsRow
            icon="globe"
            label="Language"
            right={
              <View style={styles.langRow}>
                {LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.langBtn,
                      {
                        backgroundColor:
                          language === lang ? colors.primary : colors.muted,
                      },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setLanguage(lang);
                    }}
                  >
                    <Text
                      style={[
                        styles.langBtnText,
                        { color: language === lang ? "#fff" : colors.mutedForeground },
                      ]}
                    >
                      {lang}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            }
          />

          <SettingsRow
            icon="bell"
            label="Notifications"
            right={
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            }
          />
        </View>

        {/* Sign out */}
        <TouchableOpacity
          style={[
            styles.signOutBtn,
            { borderColor: colors.error, borderRadius: colors.radius },
          ]}
        >
          <Feather name="log-out" size={16} color={colors.error} />
          <Text style={[styles.signOutText, { color: colors.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLargeText: {
    fontSize: 28,
    fontWeight: "800",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
  },
  profileEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  levelRow: {
    marginTop: 6,
  },
  levelBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  levelText: {
    fontSize: 11,
    fontWeight: "700",
  },
  progressCard: {
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  progressPct: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressSub: {
    fontSize: 11,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 14,
  },
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  badge: {
    width: "30%",
    alignItems: "center",
    padding: 10,
    gap: 6,
  },
  badgeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeName: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  citiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  cityTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cityTagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  settingsLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingsIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  langRow: {
    flexDirection: "row",
    gap: 6,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
