export interface Place {
  id: string;
  name: string;
  category: string;
  description: string;
  rating: number;
  reviewCount: number;
  distance: string;
  openNow: boolean;
  openUntil: string;
  priceRange: string;
  address: string;
  latitude: number;
  longitude: number;
  image: string;
  tags: string[];
  crowdLevel: "quiet" | "moderate" | "busy";
  accessible: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewCount: number;
  priceRange: string;
  openNow: boolean;
  openUntil: string;
  distance: string;
  address: string;
  latitude: number;
  longitude: number;
  image: string;
  description: string;
  accessible: boolean;
}

export interface ItineraryStop {
  id: string;
  name: string;
  duration: string;
  openHours: string;
  distance: string;
  description: string;
  latitude: number;
  longitude: number;
  image: string;
}

export interface Itinerary {
  id: string;
  title: string;
  destination: string;
  duration: string;
  category: string;
  description: string;
  stops: ItineraryStop[];
  image: string;
  budget: string;
  saved: number;
}

export interface Event {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  category: string;
  description: string;
  price: string;
  image: string;
}

export const CURRENT_CITY = "Natal";
export const CURRENT_NEIGHBORHOOD = "Ponta Negra";

export const mockPlaces: Place[] = [
  {
    id: "1",
    name: "Ponta Negra Beach",
    category: "Beach",
    description:
      "The most famous beach in Natal, with calm waters, dunes, and the iconic Morro do Careca.",
    rating: 4.9,
    reviewCount: 8420,
    distance: "0.3 km",
    openNow: true,
    openUntil: "Open 24h",
    priceRange: "Free",
    address: "Ponta Negra, Natal - RN",
    latitude: -5.8833,
    longitude: -35.1765,
    image: "ponta_negra",
    tags: ["Beach", "Swimming", "Dunes"],
    crowdLevel: "moderate",
    accessible: true,
  },
  {
    id: "2",
    name: "Forte dos Reis Magos",
    category: "Historic",
    description:
      "Star-shaped 16th century Portuguese fortress at the mouth of the Potengi River. A symbol of Natal.",
    rating: 4.7,
    reviewCount: 3210,
    distance: "8.2 km",
    openNow: true,
    openUntil: "Closes 17:00",
    priceRange: "$",
    address: "Via Costeira, Natal - RN",
    latitude: -5.7575,
    longitude: -35.2049,
    image: "forte",
    tags: ["History", "Colonial", "Views"],
    crowdLevel: "quiet",
    accessible: true,
  },
  {
    id: "3",
    name: "Dunas de Genipabu",
    category: "Nature",
    description:
      "Spectacular sand dunes where you can ride buggies, sandboard, and see where the dunes meet the sea.",
    rating: 4.8,
    reviewCount: 5670,
    distance: "25 km",
    openNow: true,
    openUntil: "Closes 17:30",
    priceRange: "$$",
    address: "Genipabu, Extremoz - RN",
    latitude: -5.6316,
    longitude: -35.1971,
    image: "genipabu",
    tags: ["Dunes", "Adventure", "Buggy"],
    crowdLevel: "busy",
    accessible: false,
  },
  {
    id: "4",
    name: "Centro de Turismo",
    category: "Shopping",
    description:
      "Historic market housed in an old prison, selling local crafts, lace, ceramics, and nordestino art.",
    rating: 4.5,
    reviewCount: 2180,
    distance: "9.1 km",
    openNow: true,
    openUntil: "Closes 18:00",
    priceRange: "$",
    address: "Ribeira, Natal - RN",
    latitude: -5.7935,
    longitude: -35.2062,
    image: "forte",
    tags: ["Crafts", "Shopping", "Culture"],
    crowdLevel: "moderate",
    accessible: true,
  },
  {
    id: "5",
    name: "Parque das Dunas",
    category: "Nature",
    description:
      "The largest urban park in Brazil with Atlantic Forest, wildlife, and ecological trails.",
    rating: 4.6,
    reviewCount: 1890,
    distance: "3.5 km",
    openNow: true,
    openUntil: "Closes 17:00",
    priceRange: "Free",
    address: "Tirol, Natal - RN",
    latitude: -5.8571,
    longitude: -35.1831,
    image: "genipabu",
    tags: ["Nature", "Hiking", "Wildlife"],
    crowdLevel: "quiet",
    accessible: false,
  },
  {
    id: "6",
    name: "Praia de Maracajaú",
    category: "Beach",
    description:
      "Natural pools and coral reefs for snorkeling. Brazil's largest barrier reef system.",
    rating: 4.8,
    reviewCount: 3450,
    distance: "61 km",
    openNow: true,
    openUntil: "Closes 16:00",
    priceRange: "$$",
    address: "Maracajaú, Maxaranguape - RN",
    latitude: -5.4706,
    longitude: -35.1706,
    image: "ponta_negra",
    tags: ["Snorkeling", "Coral", "Boat"],
    crowdLevel: "moderate",
    accessible: false,
  },
  {
    id: "7",
    name: "Morro do Careca",
    category: "Landmark",
    description:
      "Iconic bald dune rising 120m above Ponta Negra beach. A postcard symbol of Natal.",
    rating: 4.7,
    reviewCount: 4120,
    distance: "0.8 km",
    openNow: false,
    openUntil: "Closed (protected)",
    priceRange: "Free",
    address: "Ponta Negra, Natal - RN",
    latitude: -5.8922,
    longitude: -35.1735,
    image: "genipabu",
    tags: ["Dunes", "Landmark", "Photography"],
    crowdLevel: "moderate",
    accessible: false,
  },
  {
    id: "8",
    name: "Museu Câmara Cascudo",
    category: "Museum",
    description:
      "Northeast Brazil's most important anthropological museum, with fossil collections and cultural artifacts.",
    rating: 4.4,
    reviewCount: 876,
    distance: "7.8 km",
    openNow: true,
    openUntil: "Closes 17:00",
    priceRange: "$",
    address: "Tirol, Natal - RN",
    latitude: -5.8131,
    longitude: -35.2087,
    image: "forte",
    tags: ["Museum", "Culture", "History"],
    crowdLevel: "quiet",
    accessible: true,
  },
  {
    id: "9",
    name: "Praia do Cotovelo",
    category: "Beach",
    description:
      "Tranquil beach with natural freshwater pools formed during low tide. Family-friendly and peaceful.",
    rating: 4.6,
    reviewCount: 1230,
    distance: "26 km",
    openNow: true,
    openUntil: "Open 24h",
    priceRange: "Free",
    address: "Cotovelo, Parnamirim - RN",
    latitude: -5.9812,
    longitude: -35.1234,
    image: "ponta_negra",
    tags: ["Beach", "Pools", "Family"],
    crowdLevel: "quiet",
    accessible: true,
  },
  {
    id: "10",
    name: "Teatro Alberto Maranhão",
    category: "Culture",
    description:
      "Belle Époque theater built in 1898, one of the most beautiful in Northeast Brazil.",
    rating: 4.8,
    reviewCount: 654,
    distance: "10.2 km",
    openNow: false,
    openUntil: "Opens 14:00",
    priceRange: "$",
    address: "Ribeira, Natal - RN",
    latitude: -5.7907,
    longitude: -35.2049,
    image: "forte",
    tags: ["Theater", "Architecture", "Culture"],
    crowdLevel: "quiet",
    accessible: true,
  },
];

export const mockRestaurants: Restaurant[] = [
  {
    id: "r1",
    name: "Camarões Potiguar",
    cuisine: "Seafood / Regional",
    rating: 4.8,
    reviewCount: 3240,
    priceRange: "$$$",
    openNow: true,
    openUntil: "22:00",
    distance: "1.2 km",
    address: "Av. Engenheiro Roberto Freire, Ponta Negra",
    latitude: -5.8821,
    longitude: -35.1795,
    image: "restaurant",
    description: "Iconic seafood restaurant famous for its shrimp dishes and northeastern Brazilian cuisine.",
    accessible: true,
  },
  {
    id: "r2",
    name: "Mandacaru Cozinha Nordestina",
    cuisine: "Nordestina",
    rating: 4.7,
    reviewCount: 1870,
    priceRange: "$$",
    openNow: true,
    openUntil: "21:00",
    distance: "0.8 km",
    address: "Rua Aristides Porpino, Ponta Negra",
    latitude: -5.881,
    longitude: -35.178,
    image: "restaurant",
    description: "Authentic northeastern food in a rustic, cozy setting. Try the carne de sol with macaxeira.",
    accessible: true,
  },
  {
    id: "r3",
    name: "Barefoot Beach Bar",
    cuisine: "Bar / Burgers",
    rating: 4.5,
    reviewCount: 920,
    priceRange: "$$",
    openNow: true,
    openUntil: "23:00",
    distance: "0.2 km",
    address: "Praia de Ponta Negra, beachfront",
    latitude: -5.884,
    longitude: -35.177,
    image: "restaurant",
    description: "Relaxed beach bar with cold drinks, fresh coconuts, and the best sunset views in Natal.",
    accessible: false,
  },
  {
    id: "r4",
    name: "Coxinha da Fran",
    cuisine: "Street Food",
    rating: 4.6,
    reviewCount: 2100,
    priceRange: "$",
    openNow: true,
    openUntil: "20:00",
    distance: "0.5 km",
    address: "Mercado de Ponta Negra",
    latitude: -5.883,
    longitude: -35.179,
    image: "restaurant",
    description: "Local legend for coxinhas and traditional nordestino snacks. Always a queue — worth it.",
    accessible: true,
  },
  {
    id: "r5",
    name: "Restaurante Mangai",
    cuisine: "Regional / Buffet",
    rating: 4.9,
    reviewCount: 4520,
    priceRange: "$$",
    openNow: false,
    openUntil: "Opens 11:00",
    distance: "4.3 km",
    address: "Av. Amintas Barros, Lagoa Nova",
    latitude: -5.852,
    longitude: -35.207,
    image: "restaurant",
    description: "The most celebrated regional buffet in RN. Over 100 authentic northeastern dishes. A must-visit.",
    accessible: true,
  },
  {
    id: "r6",
    name: "La Vila Culinária",
    cuisine: "French / International",
    rating: 4.6,
    reviewCount: 780,
    priceRange: "$$$",
    openNow: true,
    openUntil: "22:30",
    distance: "1.5 km",
    address: "Rua Dr. Manoel A. B. de Araújo, Ponta Negra",
    latitude: -5.879,
    longitude: -35.176,
    image: "restaurant",
    description: "Sophisticated French-influenced cuisine in a romantic garden setting. Best for special occasions.",
    accessible: true,
  },
  {
    id: "r7",
    name: "Bode Assado do Chico",
    cuisine: "Barbecue / Regional",
    rating: 4.7,
    reviewCount: 1450,
    priceRange: "$$",
    openNow: true,
    openUntil: "21:30",
    distance: "3.1 km",
    address: "Via Costeira, Natal",
    latitude: -5.877,
    longitude: -35.178,
    image: "restaurant",
    description: "Famous for roasted goat (bode), a true nordestino tradition. Outdoor seating and live forró music.",
    accessible: false,
  },
  {
    id: "r8",
    name: "Açaí do Nordeste",
    cuisine: "Açaí / Healthy",
    rating: 4.4,
    reviewCount: 530,
    priceRange: "$",
    openNow: true,
    openUntil: "20:00",
    distance: "0.3 km",
    address: "Galeria Ponta Negra Mall",
    latitude: -5.882,
    longitude: -35.177,
    image: "restaurant",
    description: "Refreshing açaí bowls with tropical toppings — perfect after a morning at the beach.",
    accessible: true,
  },
];

export const mockItineraries: Itinerary[] = [
  {
    id: "it1",
    title: "Family Beach Day",
    destination: "Natal, RN",
    duration: "Full day · 8h",
    category: "Family",
    description: "A perfect day with the family exploring Natal's best beaches and attractions.",
    budget: "~R$ 150 per person",
    saved: 2840,
    image: "ponta_negra",
    stops: [
      {
        id: "s1",
        name: "Ponta Negra Beach",
        duration: "2h",
        openHours: "Open 24h",
        distance: "Start",
        description: "Morning swim and beach games. Rent chairs and parasols from local vendors.",
        latitude: -5.8833,
        longitude: -35.1765,
        image: "ponta_negra",
      },
      {
        id: "s2",
        name: "Morro do Careca Viewpoint",
        duration: "30min",
        openHours: "Open 24h",
        distance: "0.5 km",
        description: "Walk to the base of the iconic dune for the best photos. Don't climb — it's protected.",
        latitude: -5.8922,
        longitude: -35.1735,
        image: "genipabu",
      },
      {
        id: "s3",
        name: "Restaurante Mangai",
        duration: "1.5h",
        openHours: "11:00–15:00",
        distance: "4 km",
        description: "Lunch at Natal's most beloved regional buffet. Kids will love the variety.",
        latitude: -5.852,
        longitude: -35.207,
        image: "restaurant",
      },
      {
        id: "s4",
        name: "Parque das Dunas",
        duration: "2h",
        openHours: "08:00–17:00",
        distance: "3 km",
        description: "Afternoon nature walk through urban Atlantic Forest trails. Watch for monkeys.",
        latitude: -5.8571,
        longitude: -35.1831,
        image: "genipabu",
      },
      {
        id: "s5",
        name: "Sunset at Ponta Negra",
        duration: "1h",
        openHours: "Open 24h",
        distance: "3 km",
        description: "Return to the beach for golden hour. Grab fresh coconut water from vendors.",
        latitude: -5.8833,
        longitude: -35.1765,
        image: "ponta_negra",
      },
    ],
  },
  {
    id: "it2",
    title: "Beach & Sun Adventure",
    destination: "Natal, RN",
    duration: "Half day · 4h",
    category: "Adventure",
    description: "Buggy rides through Genipabu dunes and snorkeling at Maracajaú reef pools.",
    budget: "~R$ 280 per person",
    saved: 1920,
    image: "genipabu",
    stops: [
      {
        id: "s6",
        name: "Dunas de Genipabu",
        duration: "2h",
        openHours: "07:00–17:30",
        distance: "Start",
        description: "Buggy ride through the massive dunes. Choose 'Emoção' for the thrilling track.",
        latitude: -5.6316,
        longitude: -35.1971,
        image: "genipabu",
      },
      {
        id: "s7",
        name: "Lagoa de Genipabu",
        duration: "45min",
        openHours: "Open 24h",
        distance: "1 km",
        description: "Take a buggy or walk to this stunning lagoon between the dunes. Swim and relax.",
        latitude: -5.629,
        longitude: -35.195,
        image: "ponta_negra",
      },
      {
        id: "s8",
        name: "Praia de Maracajaú",
        duration: "3h",
        openHours: "06:00–16:00",
        distance: "35 km",
        description: "Snorkeling in Brazil's largest barrier reef. Natural pools with incredible marine life.",
        latitude: -5.4706,
        longitude: -35.1706,
        image: "ponta_negra",
      },
    ],
  },
  {
    id: "it3",
    title: "Gastronomic Tour",
    destination: "Natal, RN",
    duration: "Full day · 7h",
    category: "Gastronomy",
    description: "A delicious journey through Natal's best flavors, from street food to fine dining.",
    budget: "~R$ 200 per person",
    saved: 1340,
    image: "restaurant",
    stops: [
      {
        id: "s9",
        name: "Coxinha da Fran",
        duration: "30min",
        openHours: "07:00–20:00",
        distance: "Start",
        description: "Start with the legendary coxinha for breakfast. Order the special shrimp version.",
        latitude: -5.883,
        longitude: -35.179,
        image: "restaurant",
      },
      {
        id: "s10",
        name: "Mercado de Artesanato (Açaí)",
        duration: "30min",
        openHours: "08:00–18:00",
        distance: "0.3 km",
        description: "Açaí bowl with fresh tropical fruits from the local market vendors.",
        latitude: -5.882,
        longitude: -35.177,
        image: "restaurant",
      },
      {
        id: "s11",
        name: "Restaurante Mangai",
        duration: "1.5h",
        openHours: "11:00–15:30",
        distance: "4 km",
        description: "The unmissable regional buffet. Sample carne de sol, moqueca, and baião de dois.",
        latitude: -5.852,
        longitude: -35.207,
        image: "restaurant",
      },
      {
        id: "s12",
        name: "Centro de Turismo",
        duration: "1h",
        openHours: "09:00–18:00",
        distance: "4 km",
        description: "Afternoon at the craft market. Try regional sweets: cocada, rapadura, and tapioca.",
        latitude: -5.7935,
        longitude: -35.2062,
        image: "forte",
      },
      {
        id: "s13",
        name: "Bode Assado do Chico",
        duration: "2h",
        openHours: "18:00–23:00",
        distance: "6 km",
        description: "End with a classic bode assado dinner. Live forró music and cold beer included.",
        latitude: -5.877,
        longitude: -35.178,
        image: "restaurant",
      },
    ],
  },
];

export const mockEvents: Event[] = [
  {
    id: "ev1",
    name: "Forró na Praia",
    date: "Fri, Jun 6",
    time: "19:00",
    location: "Ponta Negra Beach Stage",
    category: "Music",
    description: "Weekly traditional forró concert on the beach. Free entry. Bring your dance shoes!",
    price: "Free",
    image: "ponta_negra",
  },
  {
    id: "ev2",
    name: "Feira de Artesanato Potiguar",
    date: "Sat–Sun",
    time: "09:00–18:00",
    location: "Praça das Dunas",
    category: "Market",
    description: "Regional artisans selling handmade lace, ceramics, wood carvings, and local food.",
    price: "Free",
    image: "forte",
  },
  {
    id: "ev3",
    name: "Passeio de Escuna – Ilha de Maracajá",
    date: "Daily",
    time: "08:00",
    location: "Ponte Negra Pier",
    category: "Tour",
    description: "Schooner boat tour to the natural pools and coral gardens. Snorkeling included.",
    price: "R$ 75/person",
    image: "ponta_negra",
  },
  {
    id: "ev4",
    name: "Festival de Inverno Potiguar",
    date: "Jun 21-24",
    time: "16:00",
    location: "Centro de Convenções",
    category: "Festival",
    description: "Celebrating the São João festivity with forró, quadrilha dancing, and local food stalls.",
    price: "R$ 30",
    image: "restaurant",
  },
  {
    id: "ev5",
    name: "Surf Open Ponta Negra",
    date: "Jun 28-29",
    time: "07:00",
    location: "Ponta Negra Beach",
    category: "Sports",
    description: "Annual surf competition at Ponta Negra. Watch pros ride the Atlantic waves.",
    price: "Free to watch",
    image: "ponta_negra",
  },
];

export const mockUser = {
  name: "João",
  email: "joao@example.com",
  avatar: null,
  level: "Explorer",
  levelProgress: 0.65,
  placesVisited: 23,
  routesCompleted: 5,
  reviewsPosted: 12,
  badges: [
    { id: "b1", name: "First Steps", icon: "map-pin", earned: true, description: "Visited your first place" },
    { id: "b2", name: "Foodie Explorer", icon: "coffee", earned: true, description: "Tried 5 local restaurants" },
    { id: "b3", name: "Beach Lover", icon: "sun", earned: true, description: "Visited 3 beaches" },
    { id: "b4", name: "Night Owl", icon: "moon", earned: false, description: "Out past midnight 3 times" },
    { id: "b5", name: "Cultural Seeker", icon: "book", earned: false, description: "Visited 5 museums" },
    { id: "b6", name: "Trail Blazer", icon: "compass", earned: true, description: "Completed a full itinerary" },
  ],
  favoritePlaces: ["1", "2", "3"],
  favoriteItineraries: ["it1"],
  citiesExplored: ["Natal", "Fortaleza"],
};
