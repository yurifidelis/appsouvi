import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

import { mockPlaces, mockRestaurants, mockItineraries, mockWeather } from "@/data/mockData";

// ─── Time slot types ──────────────────────────────────────────────────────────
export type TimeSlot = "morning" | "lunch" | "afternoon" | "evening" | "night";

function getTimeSlot(hour: number): TimeSlot {
  if (hour >= 5  && hour < 12) return "morning";
  if (hour >= 12 && hour < 15) return "lunch";
  if (hour >= 15 && hour < 18) return "afternoon";
  if (hour >= 18 && hour < 22) return "evening";
  return "night";
}

// ─── Greeting ─────────────────────────────────────────────────────────────────
export function buildGreeting(name: string, slot: TimeSlot): { text: string; emoji: string; sub: string } {
  switch (slot) {
    case "morning":
      return { text: `Bom dia, ${name}!`, emoji: "☀️", sub: "Que tal começar bem o dia?" };
    case "lunch":
      return { text: `Boa tarde, ${name}!`, emoji: "🌤️", sub: "Hora de explorar?" };
    case "afternoon":
      return { text: `Boa tarde, ${name}!`, emoji: "⛅", sub: "A cidade está esperando por você" };
    case "evening":
      return { text: `Boa noite, ${name}!`, emoji: "🌅", sub: "Noite perfeita para explorar Natal" };
    case "night":
      return { text: `Ainda acordado?`, emoji: "🌙", sub: "Confira o que está aberto agora" };
  }
}

// ─── Proactive message ────────────────────────────────────────────────────────
export interface ProactiveMessage {
  emoji: string;
  text: string;
  cta?: string;
  ctaTab?: string;
}

function buildProactiveMessage(
  slot: TimeSlot,
  isWeekend: boolean,
  isBadWeather: boolean,
  visitedPlaces: string[]
): ProactiveMessage {
  const nextSunset = slot === "afternoon" || slot === "lunch";
  const notVisitedForte = !visitedPlaces.includes("2");
  const notVisitedGenipabu = !visitedPlaces.includes("3");

  if (isBadWeather) {
    return {
      emoji: "🌧️",
      text: "Parece que vai chover hoje. Que tal um roteiro em lugares cobertos?",
      cta: "Ver roteiros indoor",
      ctaTab: "itineraries",
    };
  }
  if (slot === "morning" && mockWeather.windKmh > 10) {
    return {
      emoji: "🌊",
      text: `Vento favorável hoje (${mockWeather.windKmh} km/h) para stand-up em Ponta Negra!`,
      cta: "Ver Ponta Negra",
      ctaTab: "explore",
    };
  }
  if (nextSunset && notVisitedGenipabu) {
    return {
      emoji: "📸",
      text: "Pôr do sol em Genipabu hoje às 17h42. Vale o passeio de buggy!",
      cta: "Ver roteiro",
      ctaTab: "itineraries",
    };
  }
  if (notVisitedForte && (slot === "morning" || slot === "lunch")) {
    return {
      emoji: "💡",
      text: "Você ainda não visitou o Forte dos Reis Magos — um dos mais bonitos do Brasil!",
      cta: "Ver no mapa",
      ctaTab: "explore",
    };
  }
  if (isWeekend) {
    return {
      emoji: "🎉",
      text: "Fim de semana em Natal! O mercado de artesanato está aberto — fica a 9km de você.",
      cta: "Explorar",
      ctaTab: "explore",
    };
  }
  if (slot === "evening") {
    return {
      emoji: "🍤",
      text: "O Camarões Potiguar está aberto até 22h — shrimp moqueca imperdível!",
      cta: "Ver restaurante",
      ctaTab: "explore",
    };
  }
  return {
    emoji: "🗺️",
    text: `${mockWeather.temperature}°C e ${mockWeather.condition.toLowerCase()} em Natal. Dia perfeito para explorar!`,
    cta: "Planejar dia",
    ctaTab: "itineraries",
  };
}

// ─── Context derivations ──────────────────────────────────────────────────────
function buildContextData(slot: TimeSlot, isBadWeather: boolean, isWeekend: boolean) {
  const openPlaces  = mockPlaces.filter((p) => p.openNow);
  const openRestaurants = mockRestaurants.filter((r) => r.openNow);

  const indoorCategories = ["Museum", "Culture", "Shopping", "Historic"];
  const outdoorCategories = ["Beach", "Nature", "Landmark"];

  const indoorPlaces  = mockPlaces.filter((p) => indoorCategories.includes(p.category) && p.openNow);
  const outdoorPlaces = mockPlaces.filter((p) => outdoorCategories.includes(p.category) && p.openNow);
  const quietPlaces   = mockPlaces.filter((p) => p.crowdLevel === "quiet" && p.openNow);
  const busyPlaces    = mockPlaces.filter((p) => p.crowdLevel === "busy" || p.crowdLevel === "moderate");
  const closingPlaces = mockPlaces.filter((p) => p.openNow && (p.openUntil.includes("17") || p.openUntil.includes("16")));

  const weatherPlaces = isBadWeather ? indoorPlaces : outdoorPlaces;
  const trendingPlaces = isBadWeather ? indoorPlaces : mockPlaces.slice(0, 6);

  const shortItinerary = mockItineraries.find((it) => it.duration.includes("Meio dia") || it.duration.includes("4h"));
  const weekendItinerary = mockItineraries.find((it) => it.category === "Aventura" || it.category === "Família");
  const featuredItineraries = isWeekend
    ? mockItineraries.filter((it) => it.category === "Aventura" || it.category === "Família")
    : mockItineraries;

  return {
    trendingPlaces,
    openRestaurants,
    quietPlaces,
    busyPlaces,
    closingPlaces,
    weatherPlaces,
    shortItinerary,
    weekendItinerary,
    featuredItineraries,
    indoorPlaces,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export interface SmartContext {
  slot: TimeSlot;
  isWeekend: boolean;
  isBadWeather: boolean;
  greeting: ReturnType<typeof buildGreeting>;
  proactive: ProactiveMessage;
  proactiveDismissed: boolean;
  dismissProactive: () => void;
  data: ReturnType<typeof buildContextData>;
  weatherTip: string;
}

export function useSmartContext(visitedPlaces: string[]): SmartContext {
  const now      = new Date();
  const hour     = now.getHours();
  const dow      = now.getDay();
  const slot     = getTimeSlot(hour);
  const isWeekend = dow === 0 || dow === 6;
  const badWeatherKeywords = ["chuva", "nublado", "tempestade", "frio"];
  const isBadWeather = badWeatherKeywords.some((kw) =>
    mockWeather.condition.toLowerCase().includes(kw)
  );

  const TODAY_KEY = `proactiveDismissed_${now.toISOString().slice(0, 10)}`;
  const [proactiveDismissed, setProactiveDismissed] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(TODAY_KEY).then((val) => {
      if (val === "true") setProactiveDismissed(true);
    });
  }, []);

  const dismissProactive = () => {
    setProactiveDismissed(true);
    AsyncStorage.setItem(TODAY_KEY, "true");
  };

  const greeting  = buildGreeting("João", slot);
  const proactive = buildProactiveMessage(slot, isWeekend, isBadWeather, visitedPlaces);
  const data      = buildContextData(slot, isBadWeather, isWeekend);

  const weatherTipMap: Record<TimeSlot, string> = {
    morning:   isBadWeather ? "Dia nublado — fique em locais cobertos" : `${mockWeather.temperature}°C e ${mockWeather.condition.toLowerCase()} — ótimo para praia!`,
    lunch:     `${mockWeather.temperature}°C · UV ${mockWeather.uvIndex} — use protetor solar`,
    afternoon: isBadWeather ? "Fique em locais cobertos" : `Vento ${mockWeather.windKmh} km/h — mar agitado à tarde`,
    evening:   `${mockWeather.feelsLike}°C sensação — noite agradável`,
    night:     `${mockWeather.temperature}°C · ${mockWeather.condition}`,
  };

  return {
    slot,
    isWeekend,
    isBadWeather,
    greeting,
    proactive,
    proactiveDismissed,
    dismissProactive,
    data,
    weatherTip: weatherTipMap[slot],
  };
}
