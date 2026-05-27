import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Badge, CITY_BADGES, mockUser, mockPlaces } from "@/data/mockData";

interface UserState {
  name: string;
  email: string;
  avatar: string | null;
  level: string;
  levelProgress: number;
  placesVisited: number;
  routesCompleted: number;
  reviewsPosted: number;
  visitedPlaces: string[];
  favoritePlaces: string[];
  favoriteRestaurants: string[];
  favoriteItineraries: string[];
  citiesExplored: string[];
  currentCity: string;
}

interface EarnedBadge extends Badge {
  earned: boolean;
  progress: number;
}

interface AppContextType {
  user: UserState;
  earnedBadges: EarnedBadge[];
  cityExplorationPct: number;
  categoryProgress: Record<string, { visited: number; total: number }>;
  isOffline: boolean;
  accessibilityMode: boolean;
  darkMode: boolean;
  language: string;
  visitPlace: (placeId: string) => void;
  toggleFavoritePlace: (placeId: string) => void;
  toggleFavoriteRestaurant: (restaurantId: string) => void;
  toggleFavoriteItinerary: (itineraryId: string) => void;
  toggleAccessibility: () => void;
  toggleDarkMode: () => void;
  setLanguage: (lang: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function computeBadges(user: UserState): EarnedBadge[] {
  const cityPlaces = mockPlaces;
  const visitedSet = new Set(user.visitedPlaces);

  const getCategoryCount = (category: string) =>
    cityPlaces.filter(
      (p) => p.category === category && visitedSet.has(p.id)
    ).length;

  return CITY_BADGES.map((badge) => {
    let progress = 0;
    const req = badge.requirement;

    switch (req.type) {
      case "visitCount":
        progress = Math.min(user.visitedPlaces.length / req.target, 1);
        break;
      case "visitCategory":
        progress = Math.min(
          getCategoryCount(req.categoryFilter ?? "") / req.target,
          1
        );
        break;
      case "favoritesCount":
        progress = Math.min(user.favoritePlaces.length / req.target, 1);
        break;
      case "routesCompleted":
        progress = Math.min(user.routesCompleted / req.target, 1);
        break;
      default:
        progress = 0;
    }

    return { ...badge, earned: progress >= 1, progress };
  });
}

function computeCategoryProgress(user: UserState) {
  const categories = ["Beach", "Historic", "Nature", "Culture", "Landmark", "Shopping", "Museum"];
  const visitedSet = new Set(user.visitedPlaces);
  const result: Record<string, { visited: number; total: number }> = {};

  for (const cat of categories) {
    const total = mockPlaces.filter((p) => p.category === cat).length;
    const visited = mockPlaces.filter(
      (p) => p.category === cat && visitedSet.has(p.id)
    ).length;
    if (total > 0) result[cat] = { visited, total };
  }

  return result;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserState>(mockUser);
  const [isOffline, setIsOffline] = useState(false);
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguageState] = useState("PT");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [favPlaces, favRestaurants, favItineraries, visited, accessibility, dark, lang] =
        await Promise.all([
          AsyncStorage.getItem("favoritePlaces"),
          AsyncStorage.getItem("favoriteRestaurants"),
          AsyncStorage.getItem("favoriteItineraries"),
          AsyncStorage.getItem("visitedPlaces"),
          AsyncStorage.getItem("accessibilityMode"),
          AsyncStorage.getItem("darkMode"),
          AsyncStorage.getItem("language"),
        ]);

      setUser((prev) => ({
        ...prev,
        ...(favPlaces ? { favoritePlaces: JSON.parse(favPlaces) } : {}),
        ...(favRestaurants ? { favoriteRestaurants: JSON.parse(favRestaurants) } : {}),
        ...(favItineraries ? { favoriteItineraries: JSON.parse(favItineraries) } : {}),
        ...(visited
          ? {
              visitedPlaces: JSON.parse(visited),
              placesVisited: JSON.parse(visited).length,
            }
          : {}),
      }));

      if (accessibility) setAccessibilityMode(JSON.parse(accessibility));
      if (dark) setDarkMode(JSON.parse(dark));
      if (lang) setLanguageState(lang);
    } catch {}
  };

  const visitPlace = useCallback((placeId: string) => {
    setUser((prev) => {
      if (prev.visitedPlaces.includes(placeId)) return prev;
      const newVisited = [...prev.visitedPlaces, placeId];
      const newLevel = newVisited.length >= 8
        ? "Especialista Local"
        : newVisited.length >= 5
        ? "Explorador Avançado"
        : newVisited.length >= 2
        ? "Explorador"
        : "Iniciante";
      const progress = Math.min(newVisited.length / 10, 1);
      AsyncStorage.setItem("visitedPlaces", JSON.stringify(newVisited));
      return {
        ...prev,
        visitedPlaces: newVisited,
        placesVisited: newVisited.length,
        level: newLevel,
        levelProgress: progress,
      };
    });
  }, []);

  const toggleFavoritePlace = useCallback((placeId: string) => {
    setUser((prev) => {
      const isFav = prev.favoritePlaces.includes(placeId);
      const newFavs = isFav
        ? prev.favoritePlaces.filter((id) => id !== placeId)
        : [...prev.favoritePlaces, placeId];
      AsyncStorage.setItem("favoritePlaces", JSON.stringify(newFavs));
      return { ...prev, favoritePlaces: newFavs };
    });
  }, []);

  const toggleFavoriteRestaurant = useCallback((restaurantId: string) => {
    setUser((prev) => {
      const isFav = prev.favoriteRestaurants.includes(restaurantId);
      const newFavs = isFav
        ? prev.favoriteRestaurants.filter((id) => id !== restaurantId)
        : [...prev.favoriteRestaurants, restaurantId];
      AsyncStorage.setItem("favoriteRestaurants", JSON.stringify(newFavs));
      return { ...prev, favoriteRestaurants: newFavs };
    });
  }, []);

  const toggleFavoriteItinerary = useCallback((itineraryId: string) => {
    setUser((prev) => {
      const isFav = prev.favoriteItineraries.includes(itineraryId);
      const newFavs = isFav
        ? prev.favoriteItineraries.filter((id) => id !== itineraryId)
        : [...prev.favoriteItineraries, itineraryId];
      AsyncStorage.setItem("favoriteItineraries", JSON.stringify(newFavs));
      return { ...prev, favoriteItineraries: newFavs };
    });
  }, []);

  const toggleAccessibility = useCallback(() => {
    setAccessibilityMode((prev) => {
      AsyncStorage.setItem("accessibilityMode", JSON.stringify(!prev));
      return !prev;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      AsyncStorage.setItem("darkMode", JSON.stringify(!prev));
      return !prev;
    });
  }, []);

  const setLanguage = useCallback((lang: string) => {
    setLanguageState(lang);
    AsyncStorage.setItem("language", lang);
  }, []);

  const earnedBadges = useMemo(() => computeBadges(user), [user]);
  const cityExplorationPct = useMemo(
    () => Math.round((user.visitedPlaces.length / mockPlaces.length) * 100),
    [user.visitedPlaces]
  );
  const categoryProgress = useMemo(() => computeCategoryProgress(user), [user.visitedPlaces]);

  return (
    <AppContext.Provider
      value={{
        user,
        earnedBadges,
        cityExplorationPct,
        categoryProgress,
        isOffline,
        accessibilityMode,
        darkMode,
        language,
        visitPlace,
        toggleFavoritePlace,
        toggleFavoriteRestaurant,
        toggleFavoriteItinerary,
        toggleAccessibility,
        toggleDarkMode,
        setLanguage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
