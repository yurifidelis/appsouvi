import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MapContainer } from "@/components/MapContainer";
import { useApp } from "@/context/AppContext";
import {
  CURRENT_CITY_STATE,
  Place,
  mockPlaces,
  mockWeather,
} from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ─── Config ───────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: "Todos",     icon: "grid",         cats: [] as string[] },
  { label: "Praias",   icon: "sun",          cats: ["Beach"] },
  { label: "Histórico",icon: "book",         cats: ["Historic"] },
  { label: "Natureza", icon: "wind",         cats: ["Nature"] },
  { label: "Museus",   icon: "layers",       cats: ["Museum", "Culture"] },
  { label: "Compras",  icon: "shopping-bag", cats: ["Shopping"] },
  { label: "Pontos",   icon: "flag",         cats: ["Landmark"] },
];

const SORT_OPTIONS = [
  { label: "Distância",    value: "distance" },
  { label: "Avaliação",    value: "rating" },
  { label: "Popularidade", value: "popular" },
];

const pinColors: Record<string, string> = {
  Beach:    "#1A5FA8",
  Historic: "#8B5CF6",
  Nature:   "#2D9E5F",
  Landmark: "#F5C800",
  Shopping: "#EC4899",
  Museum:   "#EC4899",
  Culture:  "#6366F1",
};

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu:    require("@/assets/images/genipabu.png"),
  forte:       require("@/assets/images/forte.png"),
  restaurant:  require("@/assets/images/restaurant.png"),
};

type ViewMode = "map" | "list";
type SortMode = "distance" | "rating" | "popular";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function sortPlaces(places: Place[], sort: SortMode) {
  return [...places].sort((a, b) => {
    if (sort === "rating")   return b.rating - a.rating;
    if (sort === "popular")  return b.reviewCount - a.reviewCount;
    // distance: parse leading number
    const da = parseFloat(a.distance);
    const db = parseFloat(b.distance);
    return da - db;
  });
}

// ─── PlaceDetailModal ─────────────────────────────────────────────────────────
function PlaceDetailModal({
  place,
  onClose,
  onVisit,
}: {
  place: Place;
  onClose: () => void;
  onVisit: (p: Place) => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const crowdColor =
    place.crowdLevel === "quiet"   ? colors.success :
    place.crowdLevel === "moderate"? colors.warning  : colors.error;
  const crowdLabel =
    place.crowdLevel === "quiet"   ? "Tranquilo"  :
    place.crowdLevel === "moderate"? "Moderado"   : "Movimentado";

  return (
    <Modal animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.detailModal, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.detailHeader, { backgroundColor: colors.headerBg, paddingTop: topPad + 8 }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          >
            <Feather name="x" size={18} color="#fff" />
          </TouchableOpacity>
          <Text style={[styles.detailHeaderTitle, { color: "#fff" }]} numberOfLines={1}>
            {place.name}
          </Text>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Feather name="share-2" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Cover image */}
          <View style={styles.detailCoverWrap}>
            <Image
              source={imageMap[place.image] || imageMap.ponta_negra}
              style={styles.detailCover}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.65)"]}
              style={StyleSheet.absoluteFill}
            />
            {/* Badges overlay */}
            <View style={styles.detailCoverBadges}>
              <View style={[styles.detailBadge, { backgroundColor: colors.primary + "DD" }]}>
                <Text style={styles.detailBadgeText}>{place.category}</Text>
              </View>
              {place.accessible && (
                <View style={[styles.detailBadge, { backgroundColor: colors.secondary + "DD" }]}>
                  <Feather name="shield" size={10} color="#fff" />
                  <Text style={styles.detailBadgeText}>Acessível</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.detailBody}>
            {/* Rating + status row */}
            <View style={styles.detailTopRow}>
              <View style={styles.ratingRow}>
                <Feather name="star" size={15} color="#FFD700" />
                <Text style={[styles.ratingVal, { color: colors.foreground }]}>{place.rating}</Text>
                <Text style={[styles.ratingCount, { color: colors.mutedForeground }]}>
                  ({place.reviewCount.toLocaleString()} avaliações)
                </Text>
              </View>
              <View style={[
                styles.openBadge,
                { backgroundColor: place.openNow ? colors.badgeOpen.bg : colors.badgeClosed.bg },
              ]}>
                <View style={[styles.openDot, { backgroundColor: place.openNow ? colors.badgeOpen.text : colors.badgeClosed.text }]} />
                <Text style={[styles.openBadgeText, { color: place.openNow ? colors.badgeOpen.text : colors.badgeClosed.text }]}>
                  {place.openNow ? `Aberto · ${place.openUntil}` : `Fechado · ${place.openUntil}`}
                </Text>
              </View>
            </View>

            {/* Description */}
            <Text style={[styles.detailDesc, { color: colors.mutedForeground }]}>
              {place.description}
            </Text>

            {/* Stats grid */}
            <View style={[styles.statsGrid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.statItem}>
                <Feather name="map-pin" size={14} color={colors.primary} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>{place.distance}</Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>distância</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Feather name="dollar-sign" size={14} color={colors.primary} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>{place.priceRange}</Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>preço</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <View style={[styles.crowdDot, { backgroundColor: crowdColor }]} />
                <Text style={[styles.statVal, { color: crowdColor }]}>{crowdLabel}</Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>lotação</Text>
              </View>
            </View>

            {/* Address */}
            <View style={[styles.addressRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Feather name="map-pin" size={14} color={colors.primary} />
              <Text style={[styles.addressText, { color: colors.foreground }]}>{place.address}</Text>
            </View>

            {/* Tags */}
            <View style={styles.tagsRow}>
              {place.tags.map((tag) => (
                <View key={tag} style={[styles.tag, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "30" }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                </View>
              ))}
            </View>

            {/* Action buttons */}
            <View style={styles.detailActions}>
              <TouchableOpacity
                style={[styles.actionBtnSecondary, { backgroundColor: colors.secondary + "15", borderColor: colors.secondary + "40" }]}
                onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onVisit(place); onClose(); }}
              >
                <Feather name="check-circle" size={16} color={colors.secondary} />
                <Text style={[styles.actionBtnSecondaryText, { color: colors.secondary }]}>Marcar visitado</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtnPrimary, { backgroundColor: colors.accent }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Linking.openURL(`https://maps.google.com/?q=${place.latitude},${place.longitude}`);
                }}
              >
                <Feather name="navigation" size={16} color={colors.accentForeground} />
                <Text style={[styles.actionBtnPrimaryText, { color: colors.accentForeground }]}>Navegar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── ListPlaceRow ─────────────────────────────────────────────────────────────
function ListPlaceRow({ place, onPress }: { place: Place; onPress: () => void }) {
  const colors = useColors();
  const crowdColor =
    place.crowdLevel === "quiet"   ? colors.success :
    place.crowdLevel === "moderate"? colors.warning  : colors.error;

  return (
    <TouchableOpacity
      style={[styles.listRow, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      activeOpacity={0.85}
    >
      <Image
        source={imageMap[place.image] || imageMap.ponta_negra}
        style={styles.listRowImage}
        resizeMode="cover"
      />
      <View style={styles.listRowInfo}>
        <View style={styles.listRowTop}>
          <Text style={[styles.listRowName, { color: colors.foreground }]} numberOfLines={1}>
            {place.name}
          </Text>
          <View style={[styles.listRowCat, { backgroundColor: pinColors[place.category] + "20" }]}>
            <Text style={[styles.listRowCatText, { color: pinColors[place.category] || colors.primary }]}>
              {place.category}
            </Text>
          </View>
        </View>
        <View style={styles.listRowMeta}>
          <Feather name="star" size={11} color="#FFD700" />
          <Text style={[styles.listRowRating, { color: colors.foreground }]}>{place.rating}</Text>
          <View style={[styles.metaDot, { backgroundColor: colors.border }]} />
          <Feather name="map-pin" size={10} color={colors.mutedForeground} />
          <Text style={[styles.listRowDist, { color: colors.mutedForeground }]}>{place.distance}</Text>
          <View style={[styles.metaDot, { backgroundColor: colors.border }]} />
          <View style={[styles.crowdIndicator, { backgroundColor: crowdColor }]} />
          <Text style={[styles.listRowCrowd, { color: crowdColor }]}>
            {place.crowdLevel === "quiet" ? "Tranquilo" : place.crowdLevel === "moderate" ? "Moderado" : "Movimentado"}
          </Text>
        </View>
        <View style={styles.listRowBottom}>
          <View style={[styles.openPill, {
            backgroundColor: place.openNow ? colors.badgeOpen.bg : colors.badgeClosed.bg,
          }]}>
            <Text style={[styles.openPillText, {
              color: place.openNow ? colors.badgeOpen.text : colors.badgeClosed.text,
            }]}>
              {place.openNow ? "Aberto" : "Fechado"}
            </Text>
          </View>
          {place.accessible && (
            <View style={[styles.accessPill, { backgroundColor: colors.secondary + "15" }]}>
              <Feather name="shield" size={9} color={colors.secondary} />
              <Text style={[styles.accessPillText, { color: colors.secondary }]}>Acessível</Text>
            </View>
          )}
          <Text style={[styles.listRowPrice, { color: colors.primary }]}>{place.priceRange}</Text>
        </View>
      </View>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ alignSelf: "center" }} />
    </TouchableOpacity>
  );
}

// ─── FilterSheet modal ────────────────────────────────────────────────────────
function FilterSheet({
  visible,
  onClose,
  sortMode,
  onSortChange,
  filterOpen,
  onToggleOpen,
  filterAccessible,
  onToggleAccessible,
  filterFree,
  onToggleFree,
}: {
  visible: boolean;
  onClose: () => void;
  sortMode: SortMode;
  onSortChange: (s: SortMode) => void;
  filterOpen: boolean;
  onToggleOpen: () => void;
  filterAccessible: boolean;
  onToggleAccessible: () => void;
  filterFree: boolean;
  onToggleFree: () => void;
}) {
  const colors = useColors();
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <TouchableOpacity style={styles.filterOverlay} activeOpacity={1} onPress={onClose} />
      <View style={[styles.filterSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.filterSheetHandle, { backgroundColor: colors.border }]} />
        <Text style={[styles.filterSheetTitle, { color: colors.foreground }]}>Filtros e ordenação</Text>

        {/* Sort */}
        <Text style={[styles.filterSectionLabel, { color: colors.mutedForeground }]}>ORDENAR POR</Text>
        <View style={styles.sortRow}>
          {SORT_OPTIONS.map((opt) => {
            const active = sortMode === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.sortBtn,
                  {
                    backgroundColor: active ? colors.primary : colors.muted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => { Haptics.selectionAsync(); onSortChange(opt.value as SortMode); }}
              >
                <Text style={[styles.sortBtnText, { color: active ? "#fff" : colors.mutedForeground }]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quick filters */}
        <Text style={[styles.filterSectionLabel, { color: colors.mutedForeground }]}>FILTROS RÁPIDOS</Text>
        {[
          { label: "Aberto agora", icon: "clock", active: filterOpen, onPress: onToggleOpen },
          { label: "Acessível",    icon: "shield", active: filterAccessible, onPress: onToggleAccessible },
          { label: "Grátis",       icon: "tag",   active: filterFree, onPress: onToggleFree },
        ].map(({ label, icon, active, onPress }) => (
          <TouchableOpacity
            key={label}
            style={[styles.filterToggleRow, { borderBottomColor: colors.border }]}
            onPress={() => { Haptics.selectionAsync(); onPress(); }}
          >
            <View style={styles.filterToggleLeft}>
              <View style={[styles.filterToggleIcon, { backgroundColor: colors.primary + "15" }]}>
                <Feather name={icon as any} size={15} color={colors.primary} />
              </View>
              <Text style={[styles.filterToggleLabel, { color: colors.foreground }]}>{label}</Text>
            </View>
            <View style={[
              styles.toggle,
              { backgroundColor: active ? colors.primary : colors.border },
            ]}>
              <View style={[
                styles.toggleThumb,
                { backgroundColor: "#fff", transform: [{ translateX: active ? 16 : 0 }] },
              ]} />
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.filterApplyBtn, { backgroundColor: colors.accent }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onClose(); }}
        >
          <Text style={[styles.filterApplyText, { color: colors.accentForeground }]}>Aplicar filtros</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { visitPlace } = useApp();

  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selectedFilter, setSelectedFilter] = useState("Todos");
  const [sortMode, setSortMode] = useState<SortMode>("distance");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterAccessible, setFilterAccessible] = useState(false);
  const [filterFree, setFilterFree] = useState(false);
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 : 60;

  // ── Filtering ───────────────────────────────────────────────────────────────
  const catConfig = CATEGORIES.find((c) => c.label === selectedFilter) ?? CATEGORIES[0];

  const filteredPlaces = sortPlaces(
    mockPlaces.filter((p) => {
      const matchesCat  = catConfig.cats.length === 0 || catConfig.cats.includes(p.category);
      const matchSearch = searchQuery.trim() === "" ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchOpen   = !filterOpen || p.openNow;
      const matchAccess = !filterAccessible || p.accessible;
      const matchFree   = !filterFree || p.priceRange === "Gratuito";
      return matchesCat && matchSearch && matchOpen && matchAccess && matchFree;
    }),
    sortMode
  );

  const activeFilterCount =
    (filterOpen ? 1 : 0) + (filterAccessible ? 1 : 0) + (filterFree ? 1 : 0);

  // ── Place selection ─────────────────────────────────────────────────────────
  const selectPlace = (place: Place) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedPlace(place);
    if (viewMode === "map") {
      Animated.spring(sheetAnim, { toValue: 1, useNativeDriver: true }).start();
    } else {
      setShowDetail(true);
    }
  };

  const closePreview = () => {
    Animated.timing(sheetAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() =>
      setSelectedPlace(null)
    );
  };

  const previewTranslate = sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [260, 0] });

  return (
    <View style={styles.container}>
      {/* ── Map view ─────────────────────────────────────────────────────── */}
      {viewMode === "map" && (
        <MapContainer
          markers={filteredPlaces.map((place) => ({
            id: place.id,
            latitude: place.latitude,
            longitude: place.longitude,
            category: place.category,
            pinColor: pinColors[place.category] || colors.primary,
            onPress: () => selectPlace(place),
          }))}
        />
      )}

      {/* ── List view ────────────────────────────────────────────────────── */}
      {viewMode === "list" && (
        <ScrollView
          style={{ flex: 1, backgroundColor: colors.background }}
          contentContainerStyle={{
            paddingTop: topPad + 120,
            paddingHorizontal: 16,
            paddingBottom: tabBarPad + 16,
            gap: 10,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Results header */}
          <View style={styles.resultsHeader}>
            <Text style={[styles.resultsCount, { color: colors.foreground }]}>
              {filteredPlaces.length} lugares encontrados
            </Text>
            <TouchableOpacity
              style={styles.sortLabel}
              onPress={() => { Haptics.selectionAsync(); setShowFilterSheet(true); }}
            >
              <Feather name="sliders" size={12} color={colors.primary} />
              <Text style={[styles.sortLabelText, { color: colors.primary }]}>
                {SORT_OPTIONS.find((s) => s.value === sortMode)?.label}
              </Text>
            </TouchableOpacity>
          </View>

          {filteredPlaces.map((place) => (
            <ListPlaceRow key={place.id} place={place} onPress={() => selectPlace(place)} />
          ))}

          {filteredPlaces.length === 0 && (
            <View style={styles.emptyState}>
              <Feather name="search" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nenhum lugar encontrado</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Tente remover alguns filtros
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* ── Search bar overlay ───────────────────────────────────────────── */}
      <View
        style={[
          styles.searchBar,
          { top: topPad + 10, backgroundColor: colors.card, shadowColor: "#000" },
        ]}
      >
        <Feather name="map-pin" size={13} color={colors.primary} />
        <Text style={[styles.cityLabel, { color: colors.mutedForeground }]}>{CURRENT_CITY_STATE}</Text>
        <View style={[styles.searchDivider, { backgroundColor: colors.border }]} />
        <Feather name="search" size={13} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Buscar lugares..."
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Feather name="x" size={13} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}

        {/* Map/List toggle */}
        <View style={[styles.viewToggle, { backgroundColor: colors.muted }]}>
          <TouchableOpacity
            style={[
              styles.viewToggleBtn,
              viewMode === "map" && { backgroundColor: colors.primary },
            ]}
            onPress={() => { Haptics.selectionAsync(); setViewMode("map"); }}
          >
            <Feather name="map" size={13} color={viewMode === "map" ? "#fff" : colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.viewToggleBtn,
              viewMode === "list" && { backgroundColor: colors.primary },
            ]}
            onPress={() => { Haptics.selectionAsync(); setViewMode("list"); }}
          >
            <Feather name="list" size={13} color={viewMode === "list" ? "#fff" : colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Category pills ───────────────────────────────────────────────── */}
      <View style={[styles.filtersWrapper, { top: topPad + 62 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContent}>
          {CATEGORIES.map((f) => {
            const active = selectedFilter === f.label;
            const count = f.cats.length === 0
              ? mockPlaces.length
              : mockPlaces.filter((p) => f.cats.includes(p.category)).length;
            return (
              <TouchableOpacity
                key={f.label}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 6,
                    elevation: 3,
                  },
                ]}
                onPress={() => { Haptics.selectionAsync(); setSelectedFilter(f.label); }}
              >
                <Feather name={f.icon as any} size={11} color={active ? "#fff" : colors.mutedForeground} />
                <Text style={[styles.filterText, { color: active ? "#fff" : colors.foreground }]}>
                  {f.label}
                </Text>
                {active && count > 0 && (
                  <View style={[styles.filterCount, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
                    <Text style={styles.filterCountText}>{count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── FABs (filter + layer) ─────────────────────────────────────────── */}
      <View style={[styles.fabGroup, { bottom: tabBarPad + 16 }]}>
        <TouchableOpacity
          style={[
            styles.fab,
            { backgroundColor: activeFilterCount > 0 ? colors.accent : colors.card, shadowColor: "#000" },
          ]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowFilterSheet(true); }}
        >
          <Feather name="sliders" size={16} color={activeFilterCount > 0 ? colors.accentForeground : colors.foreground} />
          {activeFilterCount > 0 && (
            <View style={[styles.fabBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.fabBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Map preview card ─────────────────────────────────────────────── */}
      {viewMode === "map" && selectedPlace && (
        <Animated.View
          style={[
            styles.previewCard,
            {
              backgroundColor: colors.card,
              bottom: tabBarPad + 12,
              transform: [{ translateY: previewTranslate }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
              elevation: 8,
              borderRadius: 20,
              borderColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity style={styles.closeBtn} onPress={closePreview}>
            <Feather name="x" size={15} color={colors.foreground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.previewContent}
            onPress={() => setShowDetail(true)}
            activeOpacity={0.85}
          >
            <Image
              source={imageMap[selectedPlace.image] || imageMap.ponta_negra}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <View style={styles.previewInfo}>
              <Text style={[styles.previewName, { color: colors.foreground }]} numberOfLines={1}>
                {selectedPlace.name}
              </Text>
              <View style={styles.previewMeta}>
                <Feather name="star" size={11} color="#FFD700" />
                <Text style={[styles.previewMetaText, { color: colors.mutedForeground }]}>
                  {selectedPlace.rating} · {selectedPlace.reviewCount.toLocaleString()} av.
                </Text>
              </View>
              <View style={styles.previewMeta}>
                <Feather name="map-pin" size={11} color={colors.mutedForeground} />
                <Text style={[styles.previewMetaText, { color: colors.mutedForeground }]}>
                  {selectedPlace.distance}
                </Text>
                <View style={[styles.metaDot, { backgroundColor: colors.border }]} />
                <View style={[styles.openPill, {
                  backgroundColor: selectedPlace.openNow ? colors.badgeOpen.bg : colors.badgeClosed.bg,
                }]}>
                  <Text style={[styles.openPillText, {
                    color: selectedPlace.openNow ? colors.badgeOpen.text : colors.badgeClosed.text,
                  }]}>
                    {selectedPlace.openNow ? "Aberto" : "Fechado"}
                  </Text>
                </View>
              </View>
              <View style={styles.previewBtns}>
                <TouchableOpacity
                  style={[styles.previewBtnSecondary, { backgroundColor: colors.secondary + "15", borderColor: colors.secondary + "40" }]}
                  onPress={() => { visitPlace(selectedPlace.id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); closePreview(); }}
                >
                  <Feather name="check" size={12} color={colors.secondary} />
                  <Text style={[styles.previewBtnSecondaryText, { color: colors.secondary }]}>Visitei</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.previewBtnPrimary, { backgroundColor: colors.accent }]}
                  onPress={() => Linking.openURL(`https://maps.google.com/?q=${selectedPlace.latitude},${selectedPlace.longitude}`)}
                >
                  <Feather name="navigation" size={12} color={colors.accentForeground} />
                  <Text style={[styles.previewBtnPrimaryText, { color: colors.accentForeground }]}>Navegar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.previewBtnOutline, { borderColor: colors.border }]}
                  onPress={() => setShowDetail(true)}
                >
                  <Text style={[styles.previewBtnOutlineText, { color: colors.foreground }]}>Ver mais</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* ── Bottom nearby sheet (map, no selection) ──────────────────────── */}
      {viewMode === "map" && !selectedPlace && (
        <View
          style={[
            styles.nearbySheet,
            { bottom: tabBarPad, backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />

          {/* Conditions */}
          <View style={[styles.condStrip, { borderBottomColor: colors.border }]}>
            {[
              { icon: "sun",      val: `${mockWeather.temperature}°C`,                label: "Temperatura" },
              { icon: "wind",     val: `${mockWeather.windKmh} km/h`,                 label: "Vento" },
              { icon: "activity", val: `${mockWeather.tides.find((t) => t.type === "high")?.time ?? "—"} ↑`, label: "Maré alta" },
              { icon: "umbrella", val: "Excelente",                                   label: "Praia" },
            ].map(({ icon, val, label }, i) => (
              <React.Fragment key={label}>
                {i > 0 && <View style={[styles.condSep, { backgroundColor: colors.border }]} />}
                <View style={styles.condItem}>
                  <Feather name={icon as any} size={11} color={colors.primary} />
                  <Text style={[styles.condVal, { color: colors.foreground }]}>{val}</Text>
                  <Text style={[styles.condLabel, { color: colors.mutedForeground }]}>{label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Nearby list */}
          <Text style={[styles.nearbyTitle, { color: colors.foreground }]}>
            Próximos ({filteredPlaces.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.nearbyList}
          >
            {filteredPlaces.map((place) => (
              <TouchableOpacity
                key={place.id}
                style={[styles.nearbyItem, { backgroundColor: colors.muted, borderRadius: 14 }]}
                onPress={() => selectPlace(place)}
              >
                <Image
                  source={imageMap[place.image] || imageMap.ponta_negra}
                  style={styles.nearbyImage}
                  resizeMode="cover"
                />
                <View style={styles.nearbyInfo}>
                  <Text style={[styles.nearbyName, { color: colors.foreground }]} numberOfLines={2}>
                    {place.name}
                  </Text>
                  <View style={styles.nearbyMeta}>
                    <Feather name="star" size={10} color="#FFD700" />
                    <Text style={[styles.nearbyRating, { color: colors.mutedForeground }]}>{place.rating}</Text>
                    <Text style={[styles.nearbyDist, { color: colors.primary }]}>· {place.distance}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── Detail modal ─────────────────────────────────────────────────── */}
      {showDetail && selectedPlace && (
        <PlaceDetailModal
          place={selectedPlace}
          onClose={() => { setShowDetail(false); if (viewMode === "list") setSelectedPlace(null); }}
          onVisit={(p) => visitPlace(p.id)}
        />
      )}

      {/* ── Filter sheet ─────────────────────────────────────────────────── */}
      <FilterSheet
        visible={showFilterSheet}
        onClose={() => setShowFilterSheet(false)}
        sortMode={sortMode}
        onSortChange={setSortMode}
        filterOpen={filterOpen}
        onToggleOpen={() => setFilterOpen((v) => !v)}
        filterAccessible={filterAccessible}
        onToggleAccessible={() => setFilterAccessible((v) => !v)}
        filterFree={filterFree}
        onToggleFree={() => setFilterFree((v) => !v)}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Search bar
  searchBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 8,
    borderRadius: 16,
    zIndex: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cityLabel: { fontSize: 11, fontWeight: "600" },
  searchDivider: { width: 1, height: 14 },
  searchInput: { flex: 1, fontSize: 13, padding: 0 },

  // View toggle
  viewToggle: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  viewToggleBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  // Filters
  filtersWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 10,
  },
  filtersContent: { paddingHorizontal: 16, gap: 8 },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterText: { fontSize: 12, fontWeight: "600" },
  filterCount: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 8 },
  filterCountText: { color: "#fff", fontSize: 10, fontWeight: "700" },

  // FABs
  fabGroup: {
    position: "absolute",
    right: 16,
    gap: 10,
    zIndex: 15,
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  fabBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  fabBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },

  // Preview card
  previewCard: {
    position: "absolute",
    left: 16,
    right: 16,
    padding: 14,
    borderWidth: 0.5,
  },
  closeBtn: { position: "absolute", top: 10, right: 10, zIndex: 1, padding: 4 },
  previewContent: { flexDirection: "row", gap: 12 },
  previewImage: { width: 88, height: 110, borderRadius: 12 },
  previewInfo: { flex: 1 },
  previewName: { fontSize: 14, fontWeight: "700", marginBottom: 4, paddingRight: 22 },
  previewMeta: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 3 },
  previewMetaText: { fontSize: 11 },
  previewBtns: { flexDirection: "row", gap: 6, marginTop: 8 },
  previewBtnSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  previewBtnSecondaryText: { fontSize: 11, fontWeight: "700" },
  previewBtnPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 7,
    borderRadius: 10,
  },
  previewBtnPrimaryText: { fontSize: 11, fontWeight: "700" },
  previewBtnOutline: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  previewBtnOutlineText: { fontSize: 11, fontWeight: "600" },

  // Nearby bottom sheet
  nearbySheet: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingBottom: 12,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginTop: 8, marginBottom: 10 },
  condStrip: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  condItem: { flex: 1, alignItems: "center", gap: 2 },
  condVal: { fontSize: 11, fontWeight: "700" },
  condLabel: { fontSize: 9 },
  condSep: { width: 1, marginHorizontal: 4, alignSelf: "stretch" },
  nearbyTitle: { fontSize: 13, fontWeight: "700", paddingHorizontal: 16, marginBottom: 8 },
  nearbyList: { paddingHorizontal: 16, gap: 10 },
  nearbyItem: { width: 110, overflow: "hidden" },
  nearbyImage: { width: 110, height: 72, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  nearbyInfo: { padding: 6 },
  nearbyName: { fontSize: 10, fontWeight: "600", lineHeight: 13, marginBottom: 3 },
  nearbyMeta: { flexDirection: "row", alignItems: "center", gap: 3 },
  nearbyRating: { fontSize: 10, fontWeight: "600" },
  nearbyDist: { fontSize: 10, fontWeight: "600" },

  // List view
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  resultsCount: { fontSize: 13, fontWeight: "600" },
  sortLabel: { flexDirection: "row", alignItems: "center", gap: 4 },
  sortLabelText: { fontSize: 12, fontWeight: "600" },
  listRow: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 0.5,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  listRowImage: { width: 90, height: 90 },
  listRowInfo: { flex: 1, padding: 10, justifyContent: "space-between" },
  listRowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  listRowName: { fontSize: 13, fontWeight: "700", flex: 1 },
  listRowCat: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  listRowCatText: { fontSize: 9, fontWeight: "700" },
  listRowMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  listRowRating: { fontSize: 11, fontWeight: "600" },
  listRowDist: { fontSize: 11 },
  listRowCrowd: { fontSize: 10, fontWeight: "600" },
  crowdIndicator: { width: 5, height: 5, borderRadius: 3 },
  listRowBottom: { flexDirection: "row", alignItems: "center", gap: 6 },
  listRowPrice: { fontSize: 12, fontWeight: "700", marginLeft: "auto" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptyText: { fontSize: 13, color: "gray" },

  // Shared pills
  openPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  openPillText: { fontSize: 9, fontWeight: "700" },
  accessPill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  accessPillText: { fontSize: 9, fontWeight: "700" },
  metaDot: { width: 3, height: 3, borderRadius: 2 },
  openDot: { width: 5, height: 5, borderRadius: 3 },

  // Detail modal
  detailModal: { flex: 1 },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  detailHeaderTitle: { flex: 1, fontSize: 16, fontWeight: "700" },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  detailCoverWrap: { height: 210, position: "relative" },
  detailCover: { width: "100%", height: "100%" },
  detailCoverBadges: { position: "absolute", bottom: 12, left: 12, flexDirection: "row", gap: 6 },
  detailBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  detailBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  detailBody: { padding: 16, gap: 14 },
  detailTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingVal: { fontSize: 15, fontWeight: "700" },
  ratingCount: { fontSize: 12 },
  openBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  openBadgeText: { fontSize: 11, fontWeight: "700" },
  detailDesc: { fontSize: 14, lineHeight: 21 },
  statsGrid: { flexDirection: "row", padding: 14, borderRadius: 14, borderWidth: 0.5 },
  statItem: { flex: 1, alignItems: "center", gap: 3 },
  statVal: { fontSize: 13, fontWeight: "700" },
  statLbl: { fontSize: 10 },
  statDivider: { width: 1, marginHorizontal: 4 },
  crowdDot: { width: 8, height: 8, borderRadius: 4 },
  addressRow: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 12, borderWidth: 0.5 },
  addressText: { fontSize: 13, flex: 1 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  tagText: { fontSize: 12, fontWeight: "600" },
  detailActions: { flexDirection: "row", gap: 10 },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionBtnSecondaryText: { fontSize: 13, fontWeight: "700" },
  actionBtnPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 14,
  },
  actionBtnPrimaryText: { fontSize: 13, fontWeight: "700" },

  // Filter sheet
  filterOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  filterSheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 0.5,
    padding: 20,
    paddingBottom: 36,
    gap: 14,
  },
  filterSheetHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  filterSheetTitle: { fontSize: 17, fontWeight: "700" },
  filterSectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  sortRow: { flexDirection: "row", gap: 8 },
  sortBtn: { flex: 1, paddingVertical: 9, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  sortBtnText: { fontSize: 13, fontWeight: "600" },
  filterToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  filterToggleLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  filterToggleIcon: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  filterToggleLabel: { fontSize: 14, fontWeight: "500" },
  toggle: { width: 42, height: 26, borderRadius: 13, padding: 3 },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 },
  filterApplyBtn: { paddingVertical: 14, borderRadius: 14, alignItems: "center" },
  filterApplyText: { fontSize: 15, fontWeight: "700" },
});
