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

export interface TideEntry {
  type: "high" | "low";
  time: string;
  heightM: number;
}

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  uvIndex: number;
  windKmh: number;
  city: string;
  beachCondition: "Excellent" | "Good" | "Fair" | "Poor";
  tides: TideEntry[];
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  category: "exploration" | "food" | "culture" | "nature" | "social";
  requirement: {
    type: "visitPlaces" | "visitCategory" | "visitCount" | "favoritesCount" | "routesCompleted";
    target: number;
    categoryFilter?: string;
  };
}

export const CURRENT_CITY = "Natal";
export const CURRENT_CITY_STATE = "Natal, RN";
export const CURRENT_NEIGHBORHOOD = "Ponta Negra";

export const mockWeather: WeatherData = {
  temperature: 29,
  feelsLike: 33,
  condition: "Ensolarado",
  humidity: 76,
  uvIndex: 9,
  windKmh: 18,
  city: "Natal, RN",
  beachCondition: "Excellent",
  tides: [
    { type: "high", time: "06:42", heightM: 2.4 },
    { type: "low", time: "13:15", heightM: 0.3 },
    { type: "high", time: "19:08", heightM: 2.1 },
    { type: "low", time: "01:22", heightM: 0.5 },
  ],
};

export const CITY_BADGES: Badge[] = [
  {
    id: "b_pioneer",
    name: "Pioneiro",
    icon: "map-pin",
    description: "Marcou o primeiro local visitado em Natal",
    category: "exploration",
    requirement: { type: "visitCount", target: 1 },
  },
  {
    id: "b_beach",
    name: "Praeiro",
    icon: "sun",
    description: "Visitou 3 praias em Natal",
    category: "nature",
    requirement: { type: "visitCategory", target: 3, categoryFilter: "Beach" },
  },
  {
    id: "b_nature",
    name: "Trilheiro",
    icon: "wind",
    description: "Explorou 2 áreas naturais",
    category: "nature",
    requirement: { type: "visitCategory", target: 2, categoryFilter: "Nature" },
  },
  {
    id: "b_history",
    name: "Historiador",
    icon: "book",
    description: "Visitou 2 pontos históricos",
    category: "culture",
    requirement: { type: "visitCategory", target: 2, categoryFilter: "Historic" },
  },
  {
    id: "b_culture",
    name: "Alma Potiguar",
    icon: "music",
    description: "Visitou museus e centros culturais",
    category: "culture",
    requirement: { type: "visitCategory", target: 2, categoryFilter: "Culture" },
  },
  {
    id: "b_foodie",
    name: "Gourmet Potiguar",
    icon: "coffee",
    description: "Favoritou 5 restaurantes",
    category: "food",
    requirement: { type: "favoritesCount", target: 5 },
  },
  {
    id: "b_explorer",
    name: "Explorador de Natal",
    icon: "compass",
    description: "Visitou 5 locais em Natal",
    category: "exploration",
    requirement: { type: "visitCount", target: 5 },
  },
  {
    id: "b_routes",
    name: "Roteirista",
    icon: "navigation",
    description: "Completou 2 roteiros em Natal",
    category: "exploration",
    requirement: { type: "routesCompleted", target: 2 },
  },
  {
    id: "b_nativo",
    name: "Quase Nativo",
    icon: "star",
    description: "Visitou 8 locais — você é quase local!",
    category: "exploration",
    requirement: { type: "visitCount", target: 8 },
  },
];

export const mockPlaces: Place[] = [
  {
    id: "1",
    name: "Ponta Negra Beach",
    category: "Beach",
    description:
      "A praia mais famosa de Natal, com águas calmas, dunas e o icônico Morro do Careca.",
    rating: 4.9,
    reviewCount: 8420,
    distance: "0.3 km",
    openNow: true,
    openUntil: "Aberta 24h",
    priceRange: "Gratuito",
    address: "Ponta Negra, Natal - RN",
    latitude: -5.8833,
    longitude: -35.1765,
    image: "ponta_negra",
    tags: ["Praia", "Banho", "Dunas"],
    crowdLevel: "moderate",
    accessible: true,
  },
  {
    id: "2",
    name: "Forte dos Reis Magos",
    category: "Historic",
    description:
      "Fortaleza portuguesa em forma de estrela do século XVI na foz do Rio Potengi. Símbolo de Natal.",
    rating: 4.7,
    reviewCount: 3210,
    distance: "8.2 km",
    openNow: true,
    openUntil: "Fecha 17:00",
    priceRange: "R$",
    address: "Via Costeira, Natal - RN",
    latitude: -5.7575,
    longitude: -35.2049,
    image: "forte",
    tags: ["História", "Colonial", "Vistas"],
    crowdLevel: "quiet",
    accessible: true,
  },
  {
    id: "3",
    name: "Dunas de Genipabu",
    category: "Nature",
    description:
      "Dunas espetaculares onde se pode andar de buggy, sandboard e ver onde as dunas encontram o mar.",
    rating: 4.8,
    reviewCount: 5670,
    distance: "25 km",
    openNow: true,
    openUntil: "Fecha 17:30",
    priceRange: "R$$",
    address: "Genipabu, Extremoz - RN",
    latitude: -5.6316,
    longitude: -35.1971,
    image: "genipabu",
    tags: ["Dunas", "Aventura", "Buggy"],
    crowdLevel: "busy",
    accessible: false,
  },
  {
    id: "4",
    name: "Centro de Turismo",
    category: "Shopping",
    description:
      "Mercado histórico numa antiga prisão, com artesanato, renda, cerâmica e arte nordestina.",
    rating: 4.5,
    reviewCount: 2180,
    distance: "9.1 km",
    openNow: true,
    openUntil: "Fecha 18:00",
    priceRange: "R$",
    address: "Ribeira, Natal - RN",
    latitude: -5.7935,
    longitude: -35.2062,
    image: "forte",
    tags: ["Artesanato", "Compras", "Cultura"],
    crowdLevel: "moderate",
    accessible: true,
  },
  {
    id: "5",
    name: "Parque das Dunas",
    category: "Nature",
    description:
      "O maior parque urbano do Brasil com Mata Atlântica, fauna e trilhas ecológicas.",
    rating: 4.6,
    reviewCount: 1890,
    distance: "3.5 km",
    openNow: true,
    openUntil: "Fecha 17:00",
    priceRange: "Gratuito",
    address: "Tirol, Natal - RN",
    latitude: -5.8571,
    longitude: -35.1831,
    image: "genipabu",
    tags: ["Natureza", "Trilhas", "Fauna"],
    crowdLevel: "quiet",
    accessible: false,
  },
  {
    id: "6",
    name: "Praia de Maracajaú",
    category: "Beach",
    description:
      "Piscinas naturais e recifes de coral para snorkeling. Maior sistema de recifes de barreira do Brasil.",
    rating: 4.8,
    reviewCount: 3450,
    distance: "61 km",
    openNow: true,
    openUntil: "Fecha 16:00",
    priceRange: "R$$",
    address: "Maracajaú, Maxaranguape - RN",
    latitude: -5.4706,
    longitude: -35.1706,
    image: "ponta_negra",
    tags: ["Snorkeling", "Corais", "Barco"],
    crowdLevel: "moderate",
    accessible: false,
  },
  {
    id: "7",
    name: "Morro do Careca",
    category: "Landmark",
    description:
      "Duna icônica de 120m sobre a praia de Ponta Negra. Cartão-postal de Natal.",
    rating: 4.7,
    reviewCount: 4120,
    distance: "0.8 km",
    openNow: false,
    openUntil: "Fechado (preservado)",
    priceRange: "Gratuito",
    address: "Ponta Negra, Natal - RN",
    latitude: -5.8922,
    longitude: -35.1735,
    image: "genipabu",
    tags: ["Dunas", "Cartão-Postal", "Fotografia"],
    crowdLevel: "moderate",
    accessible: false,
  },
  {
    id: "8",
    name: "Museu Câmara Cascudo",
    category: "Culture",
    description:
      "O mais importante museu antropológico do Nordeste, com fósseis e artefatos culturais.",
    rating: 4.4,
    reviewCount: 876,
    distance: "7.8 km",
    openNow: true,
    openUntil: "Fecha 17:00",
    priceRange: "R$",
    address: "Tirol, Natal - RN",
    latitude: -5.8131,
    longitude: -35.2087,
    image: "forte",
    tags: ["Museu", "Cultura", "História"],
    crowdLevel: "quiet",
    accessible: true,
  },
  {
    id: "9",
    name: "Praia do Cotovelo",
    category: "Beach",
    description:
      "Praia tranquila com piscinas naturais de água doce na maré baixa. Ideal para famílias.",
    rating: 4.6,
    reviewCount: 1230,
    distance: "26 km",
    openNow: true,
    openUntil: "Aberta 24h",
    priceRange: "Gratuito",
    address: "Cotovelo, Parnamirim - RN",
    latitude: -5.9812,
    longitude: -35.1234,
    image: "ponta_negra",
    tags: ["Praia", "Piscinas", "Família"],
    crowdLevel: "quiet",
    accessible: true,
  },
  {
    id: "10",
    name: "Teatro Alberto Maranhão",
    category: "Culture",
    description:
      "Teatro Belle Époque de 1898, um dos mais belos do Nordeste do Brasil.",
    rating: 4.8,
    reviewCount: 654,
    distance: "10.2 km",
    openNow: false,
    openUntil: "Abre 14:00",
    priceRange: "R$",
    address: "Ribeira, Natal - RN",
    latitude: -5.7907,
    longitude: -35.2049,
    image: "forte",
    tags: ["Teatro", "Arquitetura", "Cultura"],
    crowdLevel: "quiet",
    accessible: true,
  },
];

export const mockRestaurants: Restaurant[] = [
  {
    id: "r1",
    name: "Camarões Potiguar",
    cuisine: "Frutos do Mar / Regional",
    rating: 4.8,
    reviewCount: 3240,
    priceRange: "$$$",
    openNow: true,
    openUntil: "22:00",
    distance: "1.2 km",
    address: "Av. Eng. Roberto Freire, Ponta Negra",
    latitude: -5.8821,
    longitude: -35.1795,
    image: "restaurant",
    description: "Restaurante icônico famoso pelos camarões e pela culinária nordestina.",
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
    description: "Comida nordestina autêntica. Experimente a carne de sol com macaxeira.",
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
    address: "Praia de Ponta Negra, orla",
    latitude: -5.884,
    longitude: -35.177,
    image: "restaurant",
    description: "Bar descontraído com drinks gelados, coco fresco e o melhor pôr do sol de Natal.",
    accessible: false,
  },
  {
    id: "r4",
    name: "Coxinha da Fran",
    cuisine: "Comida de Rua",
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
    description: "Lenda local pelas coxinhas e petiscos nordestinos. Sempre há fila — vale a pena.",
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
    openUntil: "Abre 11:00",
    distance: "4.3 km",
    address: "Av. Amintas Barros, Lagoa Nova",
    latitude: -5.852,
    longitude: -35.207,
    image: "restaurant",
    description: "O buffet regional mais celebrado do RN. Mais de 100 pratos nordestinos autênticos.",
    accessible: true,
  },
  {
    id: "r6",
    name: "La Vila Culinária",
    cuisine: "Francesa / Internacional",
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
    description: "Cozinha sofisticada franco-brasileira em jardim romântico. Ideal para ocasiões especiais.",
    accessible: true,
  },
  {
    id: "r7",
    name: "Bode Assado do Chico",
    cuisine: "Churrasco / Regional",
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
    description: "Famoso pelo bode assado, tradição nordestina. Forró ao vivo e área externa.",
    accessible: false,
  },
  {
    id: "r8",
    name: "Açaí do Nordeste",
    cuisine: "Açaí / Saudável",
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
    description: "Tigelas de açaí com frutas tropicais — perfeito após manhã na praia.",
    accessible: true,
  },
];

export const mockItineraries: Itinerary[] = [
  {
    id: "it1",
    title: "Dia de Praia em Família",
    destination: "Natal, RN",
    duration: "Dia inteiro · 8h",
    category: "Família",
    description: "Um dia perfeito com a família explorando as melhores praias e atrações de Natal.",
    budget: "~R$ 150 por pessoa",
    saved: 2840,
    image: "ponta_negra",
    stops: [
      {
        id: "s1",
        name: "Ponta Negra Beach",
        duration: "2h",
        openHours: "Aberta 24h",
        distance: "Início",
        description: "Banho matinal e jogos na praia. Alugue cadeiras e guarda-sóis com vendedores locais.",
        latitude: -5.8833,
        longitude: -35.1765,
        image: "ponta_negra",
      },
      {
        id: "s2",
        name: "Morro do Careca",
        duration: "30min",
        openHours: "Aberta 24h",
        distance: "0.5 km",
        description: "Vá até a base da duna icônica para as melhores fotos. Não suba — é preservada.",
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
        description: "Almoço no buffet regional mais amado de Natal. As crianças adoram a variedade.",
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
        description: "Trilha pela Mata Atlântica urbana. Observe macacos e aves.",
        latitude: -5.8571,
        longitude: -35.1831,
        image: "genipabu",
      },
      {
        id: "s5",
        name: "Pôr do Sol em Ponta Negra",
        duration: "1h",
        openHours: "Aberta 24h",
        distance: "3 km",
        description: "Volte à praia para a hora dourada. Tome uma água de coco gelada.",
        latitude: -5.8833,
        longitude: -35.1765,
        image: "ponta_negra",
      },
    ],
  },
  {
    id: "it2",
    title: "Aventura nas Dunas",
    destination: "Natal, RN",
    duration: "Meio dia · 4h",
    category: "Aventura",
    description: "Buggy pelas dunas de Genipabu e snorkeling nas piscinas naturais de Maracajaú.",
    budget: "~R$ 280 por pessoa",
    saved: 1920,
    image: "genipabu",
    stops: [
      {
        id: "s6",
        name: "Dunas de Genipabu",
        duration: "2h",
        openHours: "07:00–17:30",
        distance: "Início",
        description: "Passeio de buggy pelas dunas gigantes. Escolha o percurso 'Com Emoção'.",
        latitude: -5.6316,
        longitude: -35.1971,
        image: "genipabu",
      },
      {
        id: "s7",
        name: "Lagoa de Genipabu",
        duration: "45min",
        openHours: "Aberta 24h",
        distance: "1 km",
        description: "Lagoa deslumbrante entre as dunas. Nadar e relaxar.",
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
        description: "Snorkeling no maior recife de barreira do Brasil. Piscinas naturais com vida marinha.",
        latitude: -5.4706,
        longitude: -35.1706,
        image: "ponta_negra",
      },
    ],
  },
  {
    id: "it3",
    title: "Tour Gastronômico",
    destination: "Natal, RN",
    duration: "Dia inteiro · 7h",
    category: "Gastronomia",
    description: "Uma deliciosa jornada pelos melhores sabores de Natal, do street food ao jantar.",
    budget: "~R$ 200 por pessoa",
    saved: 1340,
    image: "restaurant",
    stops: [
      {
        id: "s9",
        name: "Coxinha da Fran",
        duration: "30min",
        openHours: "07:00–20:00",
        distance: "Início",
        description: "Comece com a lendária coxinha no café da manhã. Peça a versão de camarão.",
        latitude: -5.883,
        longitude: -35.179,
        image: "restaurant",
      },
      {
        id: "s10",
        name: "Açaí do Nordeste",
        duration: "30min",
        openHours: "08:00–20:00",
        distance: "0.3 km",
        description: "Tigela de açaí com frutas tropicais do mercado local.",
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
        description: "O imperdível buffet regional. Prove carne de sol, moqueca e baião de dois.",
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
        description: "À tarde no mercado de artesanato. Prove doces regionais: cocada, rapadura e tapioca.",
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
        description: "Encerre com bode assado e forró ao vivo.",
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
    date: "Sex, 6 Jun",
    time: "19:00",
    location: "Palco Ponta Negra",
    category: "Música",
    description: "Show de forró tradicional na praia. Entrada gratuita. Traga seus sapatos de dança!",
    price: "Gratuito",
    image: "ponta_negra",
  },
  {
    id: "ev2",
    name: "Feira de Artesanato Potiguar",
    date: "Sáb–Dom",
    time: "09:00–18:00",
    location: "Praça das Dunas",
    category: "Feira",
    description: "Artesãos regionais com rendas, cerâmicas, esculturas em madeira e comida local.",
    price: "Gratuito",
    image: "forte",
  },
  {
    id: "ev3",
    name: "Passeio de Escuna – Maracajaú",
    date: "Diariamente",
    time: "08:00",
    location: "Pier Ponta Negra",
    category: "Passeio",
    description: "Escuna até piscinas naturais e jardins de corais. Snorkeling incluso.",
    price: "R$ 75/pessoa",
    image: "ponta_negra",
  },
  {
    id: "ev4",
    name: "Festival de Inverno Potiguar",
    date: "21–24 Jun",
    time: "16:00",
    location: "Centro de Convenções",
    category: "Festival",
    description: "Celebração de São João com forró, quadrilha e barraquinhas de comida.",
    price: "R$ 30",
    image: "restaurant",
  },
  {
    id: "ev5",
    name: "Surf Open Ponta Negra",
    date: "28–29 Jun",
    time: "07:00",
    location: "Praia de Ponta Negra",
    category: "Esportes",
    description: "Campeonato anual de surf em Ponta Negra. Veja os profissionais nas ondas do Atlântico.",
    price: "Gratuito (espectadores)",
    image: "ponta_negra",
  },
];

export const mockUser = {
  name: "João",
  email: "joao@example.com",
  avatar: null,
  level: "Explorador",
  levelProgress: 0.65,
  placesVisited: 3,
  routesCompleted: 1,
  reviewsPosted: 12,
  visitedPlaces: ["1", "2", "7"] as string[],
  favoritePlaces: ["1", "2", "3"] as string[],
  favoriteRestaurants: [] as string[],
  favoriteItineraries: ["it1"] as string[],
  citiesExplored: ["Natal", "Fortaleza"],
  currentCity: "Natal",
};
