import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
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

import { ItineraryCard } from "@/components/ItineraryCard";
import { useApp } from "@/context/AppContext";
import { Itinerary, ItineraryStop, mockItineraries } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

const imageMap: Record<string, any> = {
  ponta_negra: require("@/assets/images/ponta_negra.png"),
  genipabu:    require("@/assets/images/genipabu.png"),
  forte:       require("@/assets/images/forte.png"),
  restaurant:  require("@/assets/images/restaurant.png"),
};

const TABS = ["Para Você", "Populares", "Minhas Viagens"];

// ─── Mock custom trip data ────────────────────────────────────────────────────
interface DayPlan {
  day: number;
  date: string;
  stops: (ItineraryStop & { time?: string; checked?: boolean })[];
}

interface CustomTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  days: DayPlan[];
  collaborators: { name: string; avatar: string }[];
  budget: string;
  notes: string;
  cover: string;
  status: "planning" | "active" | "completed";
}

const MOCK_CUSTOM_TRIPS: CustomTrip[] = [
  {
    id: "ct1",
    title: "Férias em Natal 🌊",
    destination: "Natal, RN",
    startDate: "10 Jun",
    endDate: "14 Jun",
    cover: "ponta_negra",
    budget: "R$ 2.400",
    notes: "Lembrar do protetor solar!",
    status: "planning",
    collaborators: [
      { name: "Ana", avatar: "A" },
      { name: "Carlos", avatar: "C" },
    ],
    days: [
      {
        day: 1,
        date: "10 Jun · Seg",
        stops: [
          {
            id: "s1", name: "Ponta Negra Beach", time: "08:00",
            duration: "3h", openHours: "24h", distance: "0.3 km",
            description: "Curtir a praia cedo, antes do sol forte.",
            latitude: -5.8833, longitude: -35.1765, image: "ponta_negra",
            checked: true,
          },
          {
            id: "s2", name: "Morro do Careca", time: "11:30",
            duration: "1h", openHours: "24h", distance: "0.8 km",
            description: "Foto obrigatória no cartão-postal de Natal.",
            latitude: -5.8912, longitude: -35.1789, image: "ponta_negra",
            checked: false,
          },
          {
            id: "s3", name: "Camarões Potiguar", time: "13:00",
            duration: "1.5h", openHours: "11:00–22:00", distance: "1.2 km",
            description: "Melhor restaurante de camarão da cidade.",
            latitude: -5.8820, longitude: -35.1730, image: "restaurant",
            checked: false,
          },
        ],
      },
      {
        day: 2,
        date: "11 Jun · Ter",
        stops: [
          {
            id: "s4", name: "Genipabu Dunes", time: "07:30",
            duration: "4h", openHours: "06:00–18:00", distance: "32 km",
            description: "Buggy nas dunas — a maior aventura do RN.",
            latitude: -5.6583, longitude: -35.1618, image: "genipabu",
            checked: false,
          },
          {
            id: "s5", name: "Forte dos Reis Magos", time: "14:00",
            duration: "2h", openHours: "08:00–17:00", distance: "18 km",
            description: "Fortaleza histórica do século XVI.",
            latitude: -5.7553, longitude: -35.2035, image: "forte",
            checked: false,
          },
        ],
      },
    ],
  },
];

// ─── StopItem (timeline) ─────────────────────────────────────────────────────
function StopItem({
  stop,
  index,
  total,
  interactive,
  onToggle,
}: {
  stop: ItineraryStop & { time?: string; checked?: boolean };
  index: number;
  total: number;
  interactive?: boolean;
  onToggle?: () => void;
}) {
  const colors = useColors();
  const openMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`https://maps.google.com/?q=${stop.latitude},${stop.longitude}`);
  };

  const isLast = index === total - 1;
  const checked = stop.checked ?? false;

  return (
    <View style={styles.stopRow}>
      {/* Timeline spine */}
      <View style={styles.timelineCol}>
        {stop.time ? (
          <Text style={[styles.stopTime, { color: colors.mutedForeground }]}>{stop.time}</Text>
        ) : (
          <View style={styles.stopTimeEmpty} />
        )}
        <TouchableOpacity
          onPress={() => { if (interactive) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onToggle?.(); } }}
          style={[
            styles.stopBullet,
            {
              backgroundColor: checked ? colors.accent : colors.card,
              borderColor: checked ? colors.accent : colors.primary,
            },
          ]}
        >
          {checked && <Feather name="check" size={10} color={colors.accentForeground} />}
        </TouchableOpacity>
        {!isLast && <View style={[styles.stopSpine, { backgroundColor: colors.border }]} />}
      </View>

      {/* Card */}
      <View
        style={[
          styles.stopCard,
          {
            backgroundColor: colors.card,
            borderColor: checked ? colors.accent + "40" : colors.border,
            opacity: checked ? 0.7 : 1,
          },
        ]}
      >
        <Image
          source={imageMap[stop.image] || imageMap.ponta_negra}
          style={styles.stopImage}
          resizeMode="cover"
        />
        <View style={styles.stopInfo}>
          <Text
            style={[
              styles.stopName,
              {
                color: colors.foreground,
                textDecorationLine: checked ? "line-through" : "none",
              },
            ]}
            numberOfLines={1}
          >
            {stop.name}
          </Text>
          <View style={styles.stopMeta}>
            <Feather name="clock" size={10} color={colors.mutedForeground} />
            <Text style={[styles.stopMetaTxt, { color: colors.mutedForeground }]}>
              {stop.duration}
            </Text>
            <View style={[styles.metaDot, { backgroundColor: colors.border }]} />
            <Feather name="sun" size={10} color={colors.mutedForeground} />
            <Text style={[styles.stopMetaTxt, { color: colors.mutedForeground }]}>
              {stop.openHours}
            </Text>
          </View>
          <Text style={[styles.stopDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
            {stop.description}
          </Text>
          <TouchableOpacity
            style={[styles.navBtn, { backgroundColor: colors.primary + "15" }]}
            onPress={openMaps}
          >
            <Feather name="navigation" size={11} color={colors.primary} />
            <Text style={[styles.navBtnTxt, { color: colors.primary }]}>Direções</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ─── ItineraryDetail modal ────────────────────────────────────────────────────
function ItineraryDetail({ itinerary, onClose }: { itinerary: Itinerary; onClose: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  return (
    <Modal animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.modalHeader, { paddingTop: topPad + 10, backgroundColor: colors.headerBg }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          >
            <Feather name="x" size={18} color="#fff" />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: "#fff" }]} numberOfLines={1}>
            {itinerary.title}
          </Text>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Feather name="share-2" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Cover */}
          <View style={styles.detailCoverWrap}>
            <Image
              source={imageMap[itinerary.image] || imageMap.ponta_negra}
              style={styles.detailCover}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.6)"]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.coverBadgeRow}>
              <View style={[styles.coverBadge, { backgroundColor: colors.primary + "DD" }]}>
                <Feather name="clock" size={12} color="#fff" />
                <Text style={styles.coverBadgeText}>{itinerary.duration}</Text>
              </View>
              <View style={[styles.coverBadge, { backgroundColor: colors.accent + "DD" }]}>
                <Feather name="map-pin" size={12} color={colors.accentForeground} />
                <Text style={[styles.coverBadgeText, { color: colors.accentForeground }]}>
                  {itinerary.stops.length} paradas
                </Text>
              </View>
              <View style={[styles.coverBadge, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
                <Feather name="dollar-sign" size={12} color="#fff" />
                <Text style={styles.coverBadgeText}>{itinerary.budget}</Text>
              </View>
            </View>
          </View>

          <View style={styles.detailBody}>
            {/* Description */}
            <Text style={[styles.detailDesc, { color: colors.mutedForeground }]}>
              {itinerary.description}
            </Text>

            {/* Stats row */}
            <View style={[styles.statsRow, { backgroundColor: colors.surface, borderRadius: 14, borderColor: colors.border }]}>
              <View style={styles.statItem}>
                <Feather name="heart" size={14} color={colors.error} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>
                  {itinerary.saved.toLocaleString()}
                </Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>salvos</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Feather name="tag" size={14} color={colors.primary} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>{itinerary.category}</Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>categoria</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Feather name="navigation" size={14} color={colors.secondary} />
                <Text style={[styles.statVal, { color: colors.foreground }]}>GPS</Text>
                <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>por parada</Text>
              </View>
            </View>

            {/* Timeline */}
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Roteiro</Text>
            {itinerary.stops.map((stop, i) => (
              <StopItem
                key={stop.id}
                stop={stop}
                index={i}
                total={itinerary.stops.length}
                interactive={false}
              />
            ))}

            {/* Start CTA */}
            <TouchableOpacity
              style={[styles.startCta, { backgroundColor: colors.accent }]}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
            >
              <Feather name="play" size={18} color={colors.accentForeground} />
              <Text style={[styles.startCtaTxt, { color: colors.accentForeground }]}>
                Iniciar Roteiro
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── CustomTripDetail modal ────────────────────────────────────────────────────
function CustomTripDetail({ trip, onClose }: { trip: CustomTrip; onClose: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const [days, setDays] = useState(trip.days);
  const [activeDay, setActiveDay] = useState(0);

  const toggleStop = (dayIdx: number, stopIdx: number) => {
    setDays((prev) => {
      const next = [...prev];
      const d = { ...next[dayIdx] };
      const stops = [...d.stops];
      stops[stopIdx] = { ...stops[stopIdx], checked: !stops[stopIdx].checked };
      d.stops = stops;
      next[dayIdx] = d;
      return next;
    });
  };

  const completedInDay = days[activeDay]?.stops.filter((s) => s.checked).length ?? 0;
  const totalInDay = days[activeDay]?.stops.length ?? 0;

  return (
    <Modal animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.modalHeader, { paddingTop: topPad + 10, backgroundColor: colors.headerBg }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          >
            <Feather name="x" size={18} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Text style={[styles.modalTitle, { color: "#fff" }]} numberOfLines={1}>
              {trip.title}
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 1 }}>
              {trip.startDate} → {trip.endDate} · {trip.destination}
            </Text>
          </View>
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Feather name="user-plus" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Collaborators strip */}
        <View style={[styles.collabStrip, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.collabLeft}>
            {trip.collaborators.map((c, i) => (
              <View
                key={i}
                style={[
                  styles.collabAvatar,
                  { backgroundColor: colors.primary, marginLeft: i === 0 ? 0 : -8 },
                ]}
              >
                <Text style={styles.collabAvatarText}>{c.avatar}</Text>
              </View>
            ))}
            <Text style={[styles.collabLabel, { color: colors.mutedForeground }]}>
              {trip.collaborators.map((c) => c.name).join(", ")}
            </Text>
          </View>
          <View style={[styles.budgetPill, { backgroundColor: colors.accent + "20" }]}>
            <Feather name="dollar-sign" size={11} color={colors.accent} />
            <Text style={[styles.budgetText, { color: colors.accent }]}>{trip.budget}</Text>
          </View>
        </View>

        {/* Day tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.dayTabsScroll, { borderBottomColor: colors.border }]}
          contentContainerStyle={styles.dayTabsContent}
        >
          {days.map((d, i) => {
            const done = d.stops.filter((s) => s.checked).length;
            const isActive = activeDay === i;
            return (
              <TouchableOpacity
                key={i}
                style={[
                  styles.dayTab,
                  {
                    backgroundColor: isActive ? colors.primary : colors.muted,
                    borderRadius: 12,
                  },
                ]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setActiveDay(i);
                }}
              >
                <Text style={[styles.dayTabLabel, { color: isActive ? "#fff" : colors.mutedForeground }]}>
                  Dia {d.day}
                </Text>
                <Text style={[styles.dayTabDate, { color: isActive ? "rgba(255,255,255,0.75)" : colors.mutedForeground }]}>
                  {d.date.split("·")[0].trim()}
                </Text>
                {done > 0 && (
                  <View style={[styles.dayDonePill, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.dayDoneTxt, { color: colors.accentForeground }]}>{done}/{d.stops.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[styles.dayTab, styles.addDayTab, { backgroundColor: colors.muted, borderColor: colors.border }]}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Feather name="plus" size={16} color={colors.mutedForeground} />
            <Text style={[styles.dayTabLabel, { color: colors.mutedForeground }]}>Novo dia</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Day content */}
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {/* Day header */}
          <View style={styles.dayHeader}>
            <View>
              <Text style={[styles.dayHeaderTitle, { color: colors.foreground }]}>
                {days[activeDay]?.date}
              </Text>
              <Text style={[styles.dayHeaderSub, { color: colors.mutedForeground }]}>
                {completedInDay} de {totalInDay} paradas concluídas
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.addStopBtn, { backgroundColor: colors.primary }]}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.addStopTxt}>Parada</Text>
            </TouchableOpacity>
          </View>

          {/* Progress bar */}
          <View style={[styles.dayProgress, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.dayProgressFill,
                {
                  backgroundColor: colors.primary,
                  width: totalInDay > 0 ? `${(completedInDay / totalInDay) * 100}%` as any : "0%",
                },
              ]}
            />
          </View>

          {/* Stops timeline */}
          {days[activeDay]?.stops.map((stop, i) => (
            <StopItem
              key={stop.id}
              stop={stop}
              index={i}
              total={days[activeDay].stops.length}
              interactive
              onToggle={() => toggleStop(activeDay, i)}
            />
          ))}

          {/* Notes */}
          {trip.notes ? (
            <View style={[styles.notesCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.notesHeader}>
                <Feather name="file-text" size={13} color={colors.primary} />
                <Text style={[styles.notesTitle, { color: colors.foreground }]}>Notas da viagem</Text>
              </View>
              <Text style={[styles.notesText, { color: colors.mutedForeground }]}>{trip.notes}</Text>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── NewTripModal ─────────────────────────────────────────────────────────────
function NewTripModal({ onClose }: { onClose: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("Natal, RN");
  const [dates, setDates] = useState("");

  return (
    <Modal animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { paddingTop: topPad + 10, backgroundColor: colors.headerBg }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          >
            <Feather name="x" size={18} color="#fff" />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: "#fff" }]}>Nova Viagem</Text>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.accent }]}
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              onClose();
            }}
          >
            <Feather name="check" size={18} color={colors.accentForeground} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <Text style={[styles.formLabel, { color: colors.foreground }]}>Nome da viagem</Text>
          <View style={[styles.formInput, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              style={{ flex: 1, color: colors.foreground, fontSize: 15 }}
              placeholder="Ex: Férias em Natal 🌊"
              placeholderTextColor={colors.mutedForeground}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <Text style={[styles.formLabel, { color: colors.foreground }]}>Destino</Text>
          <View style={[styles.formInput, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Feather name="map-pin" size={15} color={colors.primary} />
            <TextInput
              style={{ flex: 1, color: colors.foreground, fontSize: 15, marginLeft: 8 }}
              placeholder="Cidade, Estado"
              placeholderTextColor={colors.mutedForeground}
              value={destination}
              onChangeText={setDestination}
            />
          </View>

          <Text style={[styles.formLabel, { color: colors.foreground }]}>Período</Text>
          <View style={[styles.formInput, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Feather name="calendar" size={15} color={colors.primary} />
            <TextInput
              style={{ flex: 1, color: colors.foreground, fontSize: 15, marginLeft: 8 }}
              placeholder="Ex: 10 Jun → 14 Jun"
              placeholderTextColor={colors.mutedForeground}
              value={dates}
              onChangeText={setDates}
            />
          </View>

          <Text style={[styles.formLabel, { color: colors.foreground }]}>Estilo de viagem</Text>
          <View style={styles.styleGrid}>
            {[
              { icon: "user", label: "Solo" },
              { icon: "heart", label: "Casal" },
              { icon: "users", label: "Família" },
              { icon: "briefcase", label: "Negócios" },
            ].map(({ icon, label }) => (
              <TouchableOpacity
                key={label}
                style={[styles.styleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => Haptics.selectionAsync()}
              >
                <Feather name={icon as any} size={18} color={colors.primary} />
                <Text style={[styles.styleBtnTxt, { color: colors.foreground }]}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.formLabel, { color: colors.foreground }]}>Colaboradores</Text>
          <TouchableOpacity
            style={[styles.collabAdd, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Feather name="user-plus" size={16} color={colors.primary} />
            <Text style={[styles.collabAddTxt, { color: colors.mutedForeground }]}>
              Convidar amigos para planejar juntos...
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: colors.accent }]}
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              onClose();
            }}
          >
            <Feather name="map" size={16} color={colors.accentForeground} />
            <Text style={[styles.createBtnTxt, { color: colors.accentForeground }]}>
              Criar Viagem
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Custom Trip Card ─────────────────────────────────────────────────────────
function CustomTripCard({ trip, onPress }: { trip: CustomTrip; onPress: () => void }) {
  const colors = useColors();
  const totalStops = trip.days.reduce((acc, d) => acc + d.stops.length, 0);
  const doneStops = trip.days.reduce((acc, d) => acc + d.stops.filter((s) => s.checked).length, 0);
  const pct = totalStops > 0 ? Math.round((doneStops / totalStops) * 100) : 0;

  const statusColor = {
    planning: colors.primary,
    active:   colors.secondary,
    completed: colors.accent,
  }[trip.status];

  const statusLabel = {
    planning:  "Planejando",
    active:    "Em andamento",
    completed: "Concluída",
  }[trip.status];

  return (
    <TouchableOpacity
      style={[styles.customCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      activeOpacity={0.85}
    >
      {/* Cover */}
      <View style={styles.customCoverWrap}>
        <Image
          source={imageMap[trip.cover] || imageMap.ponta_negra}
          style={styles.customCover}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.55)"]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.statusPill, { backgroundColor: statusColor + "EE" }]}>
          <Text style={[styles.statusTxt, { color: trip.status === "completed" ? colors.accentForeground : "#fff" }]}>
            {statusLabel}
          </Text>
        </View>
        <View style={styles.coverBottom}>
          <Text style={styles.customCardTitle}>{trip.title}</Text>
          <Text style={styles.customCardDates}>{trip.startDate} → {trip.endDate}</Text>
        </View>
      </View>

      {/* Body */}
      <View style={styles.customBody}>
        {/* Meta */}
        <View style={styles.customMeta}>
          <View style={styles.customMetaItem}>
            <Feather name="calendar" size={12} color={colors.primary} />
            <Text style={[styles.customMetaTxt, { color: colors.mutedForeground }]}>
              {trip.days.length} dias
            </Text>
          </View>
          <View style={styles.customMetaItem}>
            <Feather name="map-pin" size={12} color={colors.primary} />
            <Text style={[styles.customMetaTxt, { color: colors.mutedForeground }]}>
              {totalStops} paradas
            </Text>
          </View>
          <View style={styles.customMetaItem}>
            <Feather name="dollar-sign" size={12} color={colors.primary} />
            <Text style={[styles.customMetaTxt, { color: colors.mutedForeground }]}>
              {trip.budget}
            </Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressRow}>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${pct}%` as any }]} />
          </View>
          <Text style={[styles.progressPct, { color: colors.primary }]}>{pct}%</Text>
        </View>

        {/* Collaborators */}
        <View style={styles.collabRow}>
          {trip.collaborators.map((c, i) => (
            <View
              key={i}
              style={[
                styles.collabChip,
                { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30", marginLeft: i === 0 ? 0 : -6 },
              ]}
            >
              <Text style={[styles.collabChipTxt, { color: colors.primary }]}>{c.avatar}</Text>
            </View>
          ))}
          <Text style={[styles.collabNames, { color: colors.mutedForeground }]}>
            {trip.collaborators.map((c) => c.name).join(" & ")}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ItinerariesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, toggleFavoriteItinerary } = useApp();
  const [activeTab, setActiveTab] = useState("Para Você");
  const [selectedItinerary, setSelectedItinerary] = useState<Itinerary | null>(null);
  const [selectedCustomTrip, setSelectedCustomTrip] = useState<CustomTrip | null>(null);
  const [showNewTrip, setShowNewTrip] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const tabBarPad = Platform.OS === "web" ? 84 + 16 : 60 + 16;

  const displayedItineraries =
    activeTab === "Minhas Viagens"
      ? mockItineraries.filter((it) => user.favoriteItineraries.includes(it.id))
      : mockItineraries;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.screenHeader, { paddingTop: topPad + 10, backgroundColor: colors.headerBg }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.screenTitle, { color: "#fff" }]}>Trips</Text>
            <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 1 }}>
              Roteiros e planejamento de viagem
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.newTripBtn, { backgroundColor: colors.accent }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowNewTrip(true);
            }}
          >
            <Feather name="plus" size={15} color={colors.accentForeground} />
            <Text style={[styles.newTripTxt, { color: colors.accentForeground }]}>Nova viagem</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          <View style={styles.tabsRow}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tab,
                    {
                      backgroundColor: isActive ? "rgba(255,255,255,0.2)" : "transparent",
                      borderBottomWidth: isActive ? 2 : 0,
                      borderBottomColor: colors.accent,
                    },
                  ]}
                  onPress={() => { Haptics.selectionAsync(); setActiveTab(tab); }}
                >
                  <Text style={[styles.tabText, { color: isActive ? "#fff" : "rgba(255,255,255,0.6)", fontWeight: isActive ? "700" : "500" }]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.list, { paddingBottom: tabBarPad }]}
      >
        {/* My Trips tab — show custom trips */}
        {activeTab === "Minhas Viagens" && (
          <>
            {MOCK_CUSTOM_TRIPS.map((trip) => (
              <CustomTripCard
                key={trip.id}
                trip={trip}
                onPress={() => setSelectedCustomTrip(trip)}
              />
            ))}
            {/* Empty saved itineraries nudge */}
            {displayedItineraries.length === 0 && (
              <View style={[styles.savedNudge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Feather name="bookmark" size={20} color={colors.primary} />
                <Text style={[styles.savedNudgeText, { color: colors.mutedForeground }]}>
                  Salve roteiros da aba "Para Você" para acessar aqui
                </Text>
              </View>
            )}
          </>
        )}

        {/* For You / Popular tabs */}
        {activeTab !== "Minhas Viagens" && (
          displayedItineraries.map((it) => (
            <ItineraryCard
              key={it.id}
              itinerary={it}
              onPress={() => setSelectedItinerary(it)}
              isFavorite={user.favoriteItineraries.includes(it.id)}
              onFavorite={() => toggleFavoriteItinerary(it.id)}
            />
          ))
        )}

        {/* Empty state */}
        {activeTab === "Minhas Viagens" && displayedItineraries.length === 0 && MOCK_CUSTOM_TRIPS.length === 0 && (
          <View style={styles.empty}>
            <Feather name="map" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nenhuma viagem ainda</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Toque em "Nova viagem" para começar a planejar
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Modals */}
      {selectedItinerary && (
        <ItineraryDetail itinerary={selectedItinerary} onClose={() => setSelectedItinerary(null)} />
      )}
      {selectedCustomTrip && (
        <CustomTripDetail trip={selectedCustomTrip} onClose={() => setSelectedCustomTrip(null)} />
      )}
      {showNewTrip && <NewTripModal onClose={() => setShowNewTrip(false)} />}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Screen header
  screenHeader: {
    paddingHorizontal: 16,
    paddingBottom: 0,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  newTripBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  newTripTxt: { fontSize: 13, fontWeight: "700" },
  tabsRow: { flexDirection: "row", paddingBottom: 2 },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 4,
  },
  tabText: { fontSize: 13 },

  list: { padding: 16, gap: 0 },

  // Custom trip card
  customCard: {
    borderRadius: 16,
    borderWidth: 0.5,
    overflow: "hidden",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  customCoverWrap: { height: 140, position: "relative" },
  customCover: { width: "100%", height: "100%" },
  statusPill: {
    position: "absolute",
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusTxt: { fontSize: 11, fontWeight: "700" },
  coverBottom: { position: "absolute", bottom: 10, left: 12, right: 12 },
  customCardTitle: { color: "#fff", fontSize: 17, fontWeight: "800" },
  customCardDates: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 },
  customBody: { padding: 14, gap: 10 },
  customMeta: { flexDirection: "row", gap: 16 },
  customMetaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  customMetaTxt: { fontSize: 12 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  progressBarBg: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  progressPct: { fontSize: 12, fontWeight: "700", width: 32, textAlign: "right" },
  collabRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  collabChip: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  collabChipTxt: { fontSize: 11, fontWeight: "700" },
  collabNames: { fontSize: 12, marginLeft: 6 },

  // Saved nudge
  savedNudge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  savedNudgeText: { fontSize: 13, flex: 1, lineHeight: 18 },

  // Empty
  empty: { alignItems: "center", justifyContent: "center", paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 17, fontWeight: "700" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },

  // Modal shared
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: { flex: 1, fontSize: 16, fontWeight: "700" },

  // Detail cover
  detailCoverWrap: { height: 220, position: "relative" },
  detailCover: { width: "100%", height: "100%" },
  coverBadgeRow: {
    position: "absolute",
    bottom: 12,
    left: 12,
    flexDirection: "row",
    gap: 6,
  },
  coverBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  coverBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  detailBody: { padding: 16 },
  detailDesc: { fontSize: 14, lineHeight: 21, marginBottom: 16 },

  statsRow: {
    flexDirection: "row",
    padding: 14,
    marginBottom: 20,
    borderWidth: 0.5,
  },
  statItem: { flex: 1, alignItems: "center", gap: 3 },
  statVal: { fontSize: 14, fontWeight: "700" },
  statLbl: { fontSize: 10 },
  statDivider: { width: 1, marginHorizontal: 4 },

  sectionLabel: { fontSize: 17, fontWeight: "700", marginBottom: 14 },

  startCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  startCtaTxt: { fontSize: 16, fontWeight: "700" },

  // Collab strip
  collabStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  collabLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  collabAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  collabAvatarText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  collabLabel: { fontSize: 12, marginLeft: 4 },
  budgetPill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  budgetText: { fontSize: 12, fontWeight: "700" },

  // Day tabs
  dayTabsScroll: { borderBottomWidth: 1, maxHeight: 72 },
  dayTabsContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8, flexDirection: "row" },
  dayTab: {
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 76,
    position: "relative",
  },
  addDayTab: { borderWidth: 1, borderStyle: "dashed" },
  dayTabLabel: { fontSize: 12, fontWeight: "700" },
  dayTabDate: { fontSize: 10, marginTop: 1 },
  dayDonePill: {
    position: "absolute",
    top: -4,
    right: -4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  dayDoneTxt: { fontSize: 9, fontWeight: "800" },

  // Day header
  dayHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  dayHeaderTitle: { fontSize: 15, fontWeight: "700" },
  dayHeaderSub: { fontSize: 12, marginTop: 2 },
  addStopBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  addStopTxt: { color: "#fff", fontSize: 12, fontWeight: "700" },
  dayProgress: { height: 4, borderRadius: 2, overflow: "hidden", marginBottom: 16 },
  dayProgressFill: { height: "100%", borderRadius: 2 },

  // Stop timeline
  stopRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  timelineCol: { width: 40, alignItems: "center" },
  stopTime: { fontSize: 10, fontWeight: "600", marginBottom: 4 },
  stopTimeEmpty: { height: 14 },
  stopBullet: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  stopSpine: { width: 2, flex: 1, marginTop: 4, borderRadius: 1 },
  stopCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 0.5,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 4,
  },
  stopImage: { width: "100%", height: 90 },
  stopInfo: { padding: 10 },
  stopName: { fontSize: 13, fontWeight: "700", marginBottom: 4 },
  stopMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 },
  stopMetaTxt: { fontSize: 10 },
  metaDot: { width: 3, height: 3, borderRadius: 2 },
  stopDesc: { fontSize: 11, lineHeight: 16, marginBottom: 8 },
  navBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, alignSelf: "flex-start" },
  navBtnTxt: { fontSize: 11, fontWeight: "600" },

  // Notes
  notesCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginTop: 10 },
  notesHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  notesTitle: { fontSize: 13, fontWeight: "700" },
  notesText: { fontSize: 13, lineHeight: 19 },

  // New trip form
  formLabel: { fontSize: 13, fontWeight: "700", marginBottom: -8 },
  formInput: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  styleGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  styleBtn: {
    width: "47%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  styleBtnTxt: { fontSize: 14, fontWeight: "600" },
  collabAdd: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  collabAddTxt: { fontSize: 14 },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  createBtnTxt: { fontSize: 15, fontWeight: "700" },
});
