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
import { useTheme, type ThemeMode } from "@/context/ThemeContext";
import { CURRENT_CITY, mockPlaces } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

const LANGUAGES = ["PT", "EN", "ES"];

const THEME_MODES: { value: ThemeMode; label: string; icon: string }[] = [
  { value: "light",  label: "Claro",   icon: "sun" },
  { value: "system", label: "Auto",    icon: "smartphone" },
  { value: "dark",   label: "Escuro",  icon: "moon" },
];

const CATEGORY_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  Beach:    { label: "Praias",           icon: "sun",          color: "#1A5FA8" },
  Historic: { label: "Histórico",        icon: "book",         color: "#8B5CF6" },
  Nature:   { label: "Natureza",         icon: "wind",         color: "#2D9E5F" },
  Culture:  { label: "Cultura",          icon: "music",        color: "#F5C800" },
  Museum:   { label: "Museus",           icon: "layers",       color: "#EC4899" },
  Landmark: { label: "Pontos Turísticos",icon: "flag",         color: "#1A5FA8" },
  Shopping: { label: "Compras",          icon: "shopping-bag", color: "#6366F1" },
};

function BadgeItem({
  badge,
}: {
  badge: {
    id: string;
    name: string;
    icon: string;
    earned: boolean;
    progress: number;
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
        },
      ]}
    >
      <View
        style={[
          styles.badgeIcon,
          { backgroundColor: badge.earned ? colors.primary : colors.mutedForeground + "50" },
        ]}
      >
        <Feather name={badge.icon as any} size={16} color="#fff" />
      </View>
      <Text
        style={[
          styles.badgeName,
          { color: badge.earned ? colors.foreground : colors.mutedForeground },
        ]}
        numberOfLines={2}
      >
        {badge.name}
      </Text>
      {!badge.earned && badge.progress > 0 && (
        <View style={[styles.badgeProgressBar, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.badgeProgressFill,
              { backgroundColor: colors.primary, width: `${badge.progress * 100}%` as any },
            ]}
          />
        </View>
      )}
      {badge.earned && <Feather name="check" size={10} color={colors.accent} />}
    </View>
  );
}

function StatCard({ value, label, icon }: { value: number | string; label: string; icon: string }) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <View style={[styles.statIconWrap, { backgroundColor: colors.primary + "15" }]}>
        <Feather name={icon as any} size={16} color={colors.primary} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function SettingsRow({ icon, label, right }: { icon: string; label: string; right: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.settingsRow, { borderBottomColor: colors.border }]}>
      <View style={styles.settingsLeft}>
        <View style={[styles.settingsIcon, { backgroundColor: colors.primary + "15" }]}>
          <Feather name={icon as any} size={16} color={colors.primary} />
        </View>
        <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{label}</Text>
      </View>
      {right}
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mode: themeMode, setMode: setThemeMode } = useTheme();
  const {
    user,
    earnedBadges,
    cityExplorationPct,
    categoryProgress,
    accessibilityMode,
    language,
    toggleAccessibility,
    setLanguage,
  } = useApp();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  const totalPlaces = mockPlaces.length;
  const earnedCount = earnedBadges.filter((b) => b.earned).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            backgroundColor: colors.headerBg,
          },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.headerText }]}>Perfil</Text>
        <Text style={[styles.screenSubtitle, { color: "rgba(255,255,255,0.75)" }]}>
          {user.name}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarPad }]}
      >
        {/* Profile card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={[styles.avatarLarge, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.avatarLargeText, { color: colors.primary }]}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.foreground }]}>{user.name}</Text>
            <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user.email}</Text>
            <View style={styles.levelRow}>
              <View style={[styles.levelBadge, { backgroundColor: colors.accent + "25" }]}>
                <Feather name="award" size={11} color={colors.accent} />
                <Text style={[styles.levelText, { color: colors.accent }]}>{user.level}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={[styles.editBtn, { backgroundColor: colors.primary + "15" }]}>
            <Feather name="edit-2" size={14} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard value={user.placesVisited} label="Visitados" icon="map-pin" />
          <StatCard value={user.routesCompleted} label="Roteiros" icon="navigation" />
          <StatCard value={earnedCount} label="Conquistas" icon="award" />
        </View>

        {/* City Exploration */}
        <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={styles.explorationHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Exploração em {CURRENT_CITY}
              </Text>
              <Text style={[styles.explorationSub, { color: colors.mutedForeground }]}>
                {user.visitedPlaces.length} de {totalPlaces} locais visitados
              </Text>
            </View>
            <Text style={[styles.explorationPct, { color: colors.primary }]}>
              {cityExplorationPct}%
            </Text>
          </View>

          <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary, width: `${cityExplorationPct}%` as any },
              ]}
            />
          </View>

          <View style={styles.categoryGrid}>
            {Object.entries(categoryProgress).map(([cat, prog]) => {
              const meta = CATEGORY_LABELS[cat];
              if (!meta) return null;
              const pct = Math.round((prog.visited / prog.total) * 100);
              return (
                <View
                  key={cat}
                  style={[styles.categoryItem, { backgroundColor: meta.color + "14", borderRadius: 12 }]}
                >
                  <Feather name={meta.icon as any} size={14} color={meta.color} />
                  <Text style={[styles.categoryLabel, { color: colors.foreground }]}>{meta.label}</Text>
                  <Text style={[styles.categoryCount, { color: meta.color }]}>
                    {prog.visited}/{prog.total}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Badges */}
        <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={styles.badgeHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Conquistas</Text>
            <View style={[styles.badgeCountPill, { backgroundColor: colors.accent + "25" }]}>
              <Text style={[styles.badgeCount, { color: colors.accent }]}>
                {earnedCount}/{earnedBadges.length}
              </Text>
            </View>
          </View>
          <View style={styles.badgesGrid}>
            {earnedBadges.map((badge) => (
              <BadgeItem key={badge.id} badge={badge} />
            ))}
          </View>
        </View>

        {/* Cities */}
        <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Cidades Exploradas</Text>
          <View style={styles.citiesRow}>
            {user.citiesExplored.map((city) => (
              <View
                key={city}
                style={[
                  styles.cityTag,
                  {
                    backgroundColor:
                      city === user.currentCity ? colors.primary + "15" : colors.muted,
                    borderColor:
                      city === user.currentCity ? colors.primary + "40" : "transparent",
                    borderWidth: 1,
                  },
                ]}
              >
                <Feather
                  name="map-pin"
                  size={12}
                  color={city === user.currentCity ? colors.primary : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.cityTagText,
                    { color: city === user.currentCity ? colors.primary : colors.mutedForeground },
                  ]}
                >
                  {city}
                </Text>
                {city === user.currentCity && (
                  <View style={[styles.currentCityDot, { backgroundColor: colors.primary }]} />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Configurações</Text>

          {/* Theme mode selector */}
          <SettingsRow
            icon="sun"
            label="Tema"
            right={
              <View style={styles.themeRow}>
                {THEME_MODES.map(({ value, label, icon }) => {
                  const isActive = themeMode === value;
                  return (
                    <TouchableOpacity
                      key={value}
                      style={[
                        styles.themeBtn,
                        {
                          backgroundColor: isActive ? colors.primary : colors.muted,
                          borderColor: isActive ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setThemeMode(value);
                      }}
                    >
                      <Feather
                        name={icon as any}
                        size={11}
                        color={isActive ? "#fff" : colors.mutedForeground}
                      />
                      <Text style={[styles.themeBtnText, { color: isActive ? "#fff" : colors.mutedForeground }]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            }
          />

          <SettingsRow
            icon="eye"
            label="Acessibilidade"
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
            icon="globe"
            label="Idioma"
            right={
              <View style={styles.langRow}>
                {LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.langBtn,
                      { backgroundColor: language === lang ? colors.accent : colors.muted },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setLanguage(lang);
                    }}
                  >
                    <Text
                      style={[
                        styles.langBtnText,
                        { color: language === lang ? colors.accentForeground : colors.mutedForeground },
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
            label="Notificações"
            right={<Feather name="chevron-right" size={18} color={colors.mutedForeground} />}
          />
        </View>

        {/* Sign out */}
        <TouchableOpacity
          style={[styles.signOutBtn, { borderColor: colors.error, borderRadius: colors.radius }]}
        >
          <Feather name="log-out" size={16} color={colors.error} />
          <Text style={[styles.signOutText, { color: colors.error }]}>Sair</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    fontSize: 13,
    marginTop: 2,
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
    borderWidth: 0.5,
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
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: "700" },
  profileEmail: { fontSize: 13, marginTop: 2 },
  levelRow: { marginTop: 6 },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  levelText: { fontSize: 11, fontWeight: "700" },
  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 11 },
  section: {
    padding: 16,
    borderWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  explorationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  explorationSub: { fontSize: 12, marginTop: 2 },
  explorationPct: { fontSize: 28, fontWeight: "800", letterSpacing: -1 },
  progressBar: { height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 14 },
  progressFill: { height: "100%", borderRadius: 4 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  categoryLabel: { fontSize: 11, fontWeight: "600" },
  categoryCount: { fontSize: 11, fontWeight: "800" },
  badgeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  badgeCountPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeCount: { fontSize: 13, fontWeight: "700" },
  badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badge: { width: "30%", alignItems: "center", padding: 10, gap: 5 },
  badgeIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  badgeName: { fontSize: 10, fontWeight: "600", textAlign: "center", lineHeight: 13 },
  badgeProgressBar: { width: "100%", height: 3, borderRadius: 2, overflow: "hidden", marginTop: 2 },
  badgeProgressFill: { height: "100%", borderRadius: 2 },
  citiesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cityTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cityTagText: { fontSize: 13, fontWeight: "600" },
  currentCityDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 2 },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  settingsLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingsIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  settingsLabel: { fontSize: 14, fontWeight: "500" },
  themeRow: { flexDirection: "row", gap: 5 },
  themeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  themeBtnText: { fontSize: 11, fontWeight: "700" },
  langRow: { flexDirection: "row", gap: 6 },
  langBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  langBtnText: { fontSize: 12, fontWeight: "700" },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  signOutText: { fontSize: 14, fontWeight: "700" },
});
