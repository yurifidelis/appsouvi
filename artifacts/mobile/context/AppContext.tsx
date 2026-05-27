import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { mockUser } from "@/data/mockData";

interface UserState {
  name: string;
  email: string;
  avatar: string | null;
  level: string;
  levelProgress: number;
  placesVisited: number;
  routesCompleted: number;
  reviewsPosted: number;
  badges: Array<{
    id: string;
    name: string;
    icon: string;
    earned: boolean;
    description: string;
  }>;
  favoritePlaces: string[];
  favoriteItineraries: string[];
  citiesExplored: string[];
}

interface AppContextType {
  user: UserState;
  isOffline: boolean;
  accessibilityMode: boolean;
  darkMode: boolean;
  language: string;
  toggleFavoritePlace: (placeId: string) => void;
  toggleFavoriteItinerary: (itineraryId: string) => void;
  toggleAccessibility: () => void;
  toggleDarkMode: () => void;
  setLanguage: (lang: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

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
      const [favPlaces, favItineraries, accessibility, dark, lang] =
        await Promise.all([
          AsyncStorage.getItem("favoritePlaces"),
          AsyncStorage.getItem("favoriteItineraries"),
          AsyncStorage.getItem("accessibilityMode"),
          AsyncStorage.getItem("darkMode"),
          AsyncStorage.getItem("language"),
        ]);

      if (favPlaces) {
        setUser((prev) => ({
          ...prev,
          favoritePlaces: JSON.parse(favPlaces),
        }));
      }
      if (favItineraries) {
        setUser((prev) => ({
          ...prev,
          favoriteItineraries: JSON.parse(favItineraries),
        }));
      }
      if (accessibility) setAccessibilityMode(JSON.parse(accessibility));
      if (dark) setDarkMode(JSON.parse(dark));
      if (lang) setLanguageState(lang);
    } catch {}
  };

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

  return (
    <AppContext.Provider
      value={{
        user,
        isOffline,
        accessibilityMode,
        darkMode,
        language,
        toggleFavoritePlace,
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
