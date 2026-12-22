import { brandAsset } from "./brand";

export interface HeroSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  heroBgHex: string;
  accentHex: string;
  voltHex: string;
  pageGradient: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ShowcaseProduct {
  id: string;
  variantId?: string;
  sku?: string;
  slug: string;
  name: string;
  line: "Citrus Spark" | "Botanical Cola";
  category: "citrus" | "cola" | "packs";
  variantLabel: string;
  sizeMl: number;
  packQty: number;
  mrpPaise: number;
  pricePaise: number;
  badge: string;
  tagline: string;
  description: string;
  ingredients: string;
  nutritionPer100ml: {
    energy: string;
    carbs: string;
    sugars: string;
    sodium: string;
  };
  themeBg: string;
  themeAccent: string;
  themeInk: string;
  image: string;
  inStock: boolean;
  stockCount: number;
}

export interface NewsItem {
  id: string;
  slug: string;
  category: string;
  sourceLabel: string;
  cardVariant: "portrait" | "press" | "wide";
  date: string;
  readTime: string;
  title: string;
  summary: string;
  expandedBody: string;
  accentHex: string;
  image: string;
}

export interface VideoCardItem {
  id: string;
  pillar: string;
  title: string;
  caption: string;
  duration: string;
  accentHex: string;
  posterImage: string;
  videoType: "citrus-pour" | "botanical-craft" | "circular-can";
}

export interface CareerTile {
  id: string;
  department: string;
  title: string;
  location: string;
  openRoles: number;
  accentHex: string;
  description: string;
}

export const heroSlides: HeroSlide[] = [
  {
    id: "slide-citrus",
    tag: "LAUNCH #01 · CITRUS SPARK",
    title: "Sun-Ripened Nagpur Mandarin Meets Crisp Yuzu Fizz",
    subtitle:
      "Cold-pressed Indian mandarin peel oil and micro-fine carbonation over crystal ice.",
    heroBgHex: "#073F2A",
    accentHex: "#FF5A1F",
    voltHex: "#C7F059",
    pageGradient:
      "radial-gradient(circle at 16% 74%, rgba(255, 86, 36, 0.92) 0%, rgba(255, 126, 70, 0.56) 34%, transparent 66%), radial-gradient(circle at 86% 16%, rgba(255, 228, 200, 0.96) 0%, rgba(255, 182, 134, 0.45) 42%, transparent 72%), linear-gradient(125deg, #ff6333 0%, #ff9362 40%, #ffc8a8 74%, #fdecd9 100%)",
    image: brandAsset("hero-citrus-shoot.jpg"),
    ctaLabel: "Taste Citrus Spark",
    ctaHref: "#products",
  },
  {
    id: "slide-cola",
    tag: "LAUNCH #02 · BOTANICAL COLA",
    title: "Slow-Steeped Cardamom, Star Anise & Deep Cola Nut",
    subtitle:
      "Toasted caramel warmth balanced with bright tamarind tang and crisp glass-pour effervescence.",
    heroBgHex: "#2A060E",
    accentHex: "#E61E2A",
    voltHex: "#FFD166",
    pageGradient:
      "radial-gradient(circle at 18% 72%, rgba(214, 40, 68, 0.88) 0%, rgba(235, 92, 114, 0.52) 35%, transparent 66%), radial-gradient(circle at 86% 14%, rgba(253, 224, 212, 0.95) 0%, rgba(244, 158, 168, 0.44) 44%, transparent 74%), linear-gradient(125deg, #dc3854 0%, #ed7c8e 40%, #f8bec6 74%, #fdebed 100%)",
    image: brandAsset("hero-cola-shoot.jpg"),
    ctaLabel: "Explore Botanical Cola",
    ctaHref: "#products",
  },
  {
    id: "slide-vision",
    tag: "CRAFT & SUSTAINABILITY · INDIA",
    title: "100% Recyclable Aluminium & Glass Reserve Formats",
    subtitle:
      "Engineered for cold-chain freshness, direct-to-door chill packs, and infinitely recyclable cans.",
    heroBgHex: "#0D2438",
    accentHex: "#10B981",
    voltHex: "#6EE7B7",
    pageGradient:
      "radial-gradient(circle at 16% 74%, rgba(22, 163, 108, 0.88) 0%, rgba(76, 198, 146, 0.52) 35%, transparent 66%), radial-gradient(circle at 86% 16%, rgba(246, 236, 214, 0.96) 0%, rgba(182, 234, 198, 0.46) 44%, transparent 74%), linear-gradient(125deg, #27b37a 0%, #6fd4a4 40%, #c4ecd4 74%, #f4f6ec 100%)",
    image: brandAsset("vision-lifestyle.jpg"),
    ctaLabel: "Our Sustainability",
    ctaHref: "/about#sustainability",
  },
];

export const showcaseProducts: ShowcaseProduct[] = [
  {
    id: "prod-citrus-250",
    slug: "citrus-spark",
    name: "Citrus Spark",
    line: "Citrus Spark",
    category: "citrus",
    variantLabel: "250 ml Slim Can",
    sizeMl: 250,
    packQty: 1,
    mrpPaise: 6000,
    pricePaise: 5500,
    badge: "Bestseller",
    tagline: "Nagpur Mandarin & Yuzu Fizz",
    description:
      "Bright, aromatic Nagpur mandarin layered with crisp yuzu zest and refreshing effervescence.",
    ingredients:
      "Carbonated Water, Cane Sugar, Mandarin Juice Concentrate (4.5%), Natural Citrus & Yuzu Extracts, Citric Acid, Ascorbic Acid.",
    nutritionPer100ml: {
      energy: "36 kcal",
      carbs: "8.8 g",
      sugars: "8.5 g",
      sodium: "12 mg",
    },
    themeBg: "#FF5A1F",
    themeAccent: "#0E0E10",
    themeInk: "#FFFFFF",
    image: brandAsset("can-citrus.svg"),
    inStock: true,
    stockCount: 140,
  },
  {
    id: "prod-cola-250",
    slug: "botanical-cola",
    name: "Botanical Cola",
    line: "Botanical Cola",
    category: "cola",
    variantLabel: "250 ml Slim Can",
    sizeMl: 250,
    packQty: 1,
    mrpPaise: 6000,
    pricePaise: 5500,
    badge: "Signature",
    tagline: "Spiced Cardamom & Cola Nut",
    description:
      "Rich caramel warmth balanced with green cardamom, nutmeg, and tangy Indian tamarind extract.",
    ingredients:
      "Carbonated Water, Cane Sugar, Caramel Colour (INS 150d), Natural Botanical Extracts (Cola Nut, Cardamom, Tamarind), Phosphoric Acid.",
    nutritionPer100ml: {
      energy: "38 kcal",
      carbs: "9.2 g",
      sugars: "9.0 g",
      sodium: "14 mg",
    },
    themeBg: "#C8102E",
    themeAccent: "#0E0E10",
    themeInk: "#FFFFFF",
    image: brandAsset("can-cola.svg"),
    inStock: true,
    stockCount: 95,
  },
  {
    id: "prod-citrus-6pk",
    slug: "citrus-spark-6-pack",
    name: "Citrus Spark 6-Pack",
    line: "Citrus Spark",
    category: "packs",
    variantLabel: "6 × 250 ml Chill Pack",
    sizeMl: 250,
    packQty: 6,
    mrpPaise: 36000,
    pricePaise: 31500,
    badge: "Save ₹45",
    tagline: "Weekend Fridge Stock-Up",
    description:
      "Six crisp 250 ml slim cans in an easy-carry recyclable carton, chilled-ready for gatherings.",
    ingredients:
      "Carbonated Water, Cane Sugar, Mandarin Juice Concentrate (4.5%), Natural Citrus & Yuzu Extracts, Citric Acid.",
    nutritionPer100ml: {
      energy: "36 kcal",
      carbs: "8.8 g",
      sugars: "8.5 g",
      sodium: "12 mg",
    },
    themeBg: "#F59E0B",
    themeAccent: "#0E0E10",
    themeInk: "#0E0E10",
    image: brandAsset("pack-citrus-6.svg"),
    inStock: true,
    stockCount: 48,
  },
  {
    id: "prod-cola-6pk",
    slug: "botanical-cola-6-pack",
    name: "Botanical Cola 6-Pack",
    line: "Botanical Cola",
    category: "packs",
    variantLabel: "6 × 250 ml Chill Pack",
    sizeMl: 250,
    packQty: 6,
    mrpPaise: 36000,
    pricePaise: 31500,
    badge: "House Favorite",
    tagline: "Evening Mixer & Table Pack",
    description:
      "Six 250 ml slim cans of our signature spiced botanical cola for dinner tables and late nights.",
    ingredients:
      "Carbonated Water, Cane Sugar, Caramel Colour, Natural Botanical Extracts (Cola Nut, Cardamom, Tamarind).",
    nutritionPer100ml: {
      energy: "38 kcal",
      carbs: "9.2 g",
      sugars: "9.0 g",
      sodium: "14 mg",
    },
    themeBg: "#7C3AED",
    themeAccent: "#FFFFFF",
    themeInk: "#FFFFFF",
    image: brandAsset("pack-cola-6.svg"),
    inStock: true,
    stockCount: 36,
  },
  {
    id: "prod-citrus-600",
    slug: "citrus-spark-reserve",
    name: "Citrus Spark Reserve",
    line: "Citrus Spark",
    category: "citrus",
    variantLabel: "600 ml Glass Bottle",
    sizeMl: 600,
    packQty: 1,
    mrpPaise: 12000,
    pricePaise: 11000,
    badge: "Glass Edition",
    tagline: "Tabletop Sharing Bottle",
    description:
      "Crown-capped flint glass bottle engineered to hold extra-fine champagne-style carbonation.",
    ingredients:
      "Carbonated Water, Cane Sugar, Mandarin Juice Concentrate (4.5%), Natural Citrus & Yuzu Extracts.",
    nutritionPer100ml: {
      energy: "36 kcal",
      carbs: "8.8 g",
      sugars: "8.5 g",
      sodium: "12 mg",
    },
    themeBg: "#059669",
    themeAccent: "#C7F059",
    themeInk: "#FFFFFF",
    image: brandAsset("bottle-citrus.svg"),
    inStock: true,
    stockCount: 8,
  },
  {
    id: "prod-cola-24case",
    slug: "botanical-cola-case",
    name: "Botanical Cola Party Case",
    line: "Botanical Cola",
    category: "packs",
    variantLabel: "24 × 250 ml Party Case",
    sizeMl: 250,
    packQty: 24,
    mrpPaise: 144000,
    pricePaise: 118000,
    badge: "Party Pack",
    tagline: "House Party & Celebration Carton",
    description:
      "Full 24-can cold-ready carton crafted for house parties, celebrations, and weekend fridge stock-ups.",
    ingredients:
      "Carbonated Water, Cane Sugar, Caramel Colour, Natural Botanical Extracts (Cola Nut, Cardamom, Tamarind).",
    nutritionPer100ml: {
      energy: "38 kcal",
      carbs: "9.2 g",
      sugars: "9.0 g",
      sodium: "14 mg",
    },
    themeBg: "#1D4ED8",
    themeAccent: "#FFFFFF",
    themeInk: "#FFFFFF",
    image: brandAsset("crate-pack.svg"),
    inStock: true,
    stockCount: 24,
  },
];

export const newsItems: NewsItem[] = [
  {
    id: "news-1",
    slug: "solara-debuts-two-signature-sparkling-drinks",
    category: "News",
    sourceLabel: "Our Company",
    cardVariant: "portrait",
    date: "11 Dec 2026",
    readTime: "3 min read",
    title: "Solara Debuts Dual-Flavor Lineup Across Mumbai, Bengaluru & Delhi NCR",
    summary:
      "Our flagship Citrus Spark and Botanical Cola roll out to 400+ neighborhood shops, cafes, and direct-to-consumer delivery.",
    expandedBody:
      "Following 14 months of sensory trials with Indian citrus growers and spice cooperatives, our first production run enters retail and direct online commerce simultaneously. Every batch carries full QR traceability, FSSAI-verified nutrition declarations, and recyclable aluminium cans.",
    accentHex: "#E61E2A",
    image: brandAsset("vision-lifestyle.jpg"),
  },
  {
    id: "news-2",
    slug: "official-launch-press-release-2026",
    category: "Press Release",
    sourceLabel: "Press Desk",
    cardVariant: "press",
    date: "08 Dec 2026",
    readTime: "2 min read",
    title: "Solara Beverages Announces Series-A Bottling & Cold-Chain Expansion",
    summary:
      "Official press note detailing our Maharashtra bottling line, 100% recyclable slim cans, and India-wide direct storefront.",
    expandedBody:
      "Our new high-speed canning line pairs closed-loop water recovery with nitrogen-dosed slim aluminium cans, reducing logistics emissions per litre while locking in micro-fine carbonation across interstate routes.",
    accentHex: "#0E0E10",
    image: brandAsset("logo-dark.svg"),
  },
  {
    id: "news-3",
    slug: "infinitely-recyclable-slim-can-commitment",
    category: "News",
    sourceLabel: "Brands",
    cardVariant: "wide",
    date: "04 Dec 2026",
    readTime: "2 min read",
    title: "Designing a 100% Recyclable Slim Can & Closed-Loop Water Bottling Line",
    summary:
      "How our bottling partner cut process water intensity by 32% while shipping lightweight aluminium cans.",
    expandedBody:
      "Lightweight 250 ml aluminium cans chill faster, lower transport emissions per litre across interstate corridors, and re-enter the recycling stream in under 60 days. Our bottling facility pairs rainwater harvesting with closed-loop CIP water recovery.",
    accentHex: "#FF5A1F",
    image: brandAsset("hero-citrus-shoot.jpg"),
  },
  {
    id: "news-4",
    slug: "cafes-and-neighborhood-store-rollout",
    category: "News",
    sourceLabel: "Stores",
    cardVariant: "portrait",
    date: "27 Nov 2026",
    readTime: "4 min read",
    title: "Now Stocked Across 400+ Cafes, Bakeries & Neighborhood Stores",
    summary:
      "Find chilled Citrus Spark and Botanical Cola near you with our interactive metro store locator and live delivery check.",
    expandedBody:
      "Whether you're picking up a cold can on your afternoon walk or ordering a 6-pack home for dinner, our store locator maps nearby independent cafes, specialty food shops, and flagship cold coolers by pincode.",
    accentHex: "#C8102E",
    image: brandAsset("hero-cola-shoot.jpg"),
  },
  {
    id: "news-5",
    slug: "mumbai-flavor-studio-behind-the-scenes",
    category: "News",
    sourceLabel: "Careers",
    cardVariant: "wide",
    date: "19 Nov 2026",
    readTime: "3 min read",
    title: "Inside the Mumbai Flavor Studio: How Botanical Cola Was Formulated",
    summary:
      "Meet the food scientists, sensory tasters, and designers behind our small-batch spice & citrus infusions.",
    expandedBody:
      "Over 90 small-batch infusions tested green Malabar cardamom against toasted caramel and tamarind extract before locking the launch formula—crafted specifically to stay crisp over crystal ice.",
    accentHex: "#073F2A",
    image: brandAsset("careers-studio.jpg"),
  },
];

export const videoCards: VideoCardItem[] = [
  {
    id: "vid-craft",
    pillar: "01 · REAL EXTRACTS",
    title: "Cold-Pressed Peel & Ice-Burst Citrus",
    caption: "Hover or tap to watch citrus oils & micro-bubbles ignite in real time.",
    duration: "0:12",
    accentHex: "#FF5A1F",
    posterImage: brandAsset("hero-citrus-shoot.jpg"),
    videoType: "citrus-pour",
  },
  {
    id: "vid-fizz",
    pillar: "02 · CRISP SERVE",
    title: "Spiced Cardamom Over Crystal Ice",
    caption: "Tuned carbonation pressure keeps every glass pour lively from first sip.",
    duration: "0:15",
    accentHex: "#E61E2A",
    posterImage: brandAsset("hero-cola-shoot.jpg"),
    videoType: "botanical-craft",
  },
  {
    id: "vid-planet",
    pillar: "03 · CIRCULAR PACK",
    title: "Infinitely Recyclable Aluminium & Glass",
    caption: "Zero single-use shrink sleeves; engineered for fast chill & recycling.",
    duration: "0:10",
    accentHex: "#10B981",
    posterImage: brandAsset("vision-lifestyle.jpg"),
    videoType: "circular-can",
  },
];

export const careerTiles: CareerTile[] = [
  {
    id: "car-rd",
    department: "FLAVOR & R&D",
    title: "Beverage Formulation & Sensory",
    location: "Mumbai · Hybrid",
    openRoles: 2,
    accentHex: "#FF5A1F",
    description: "Craft next-season botanical infusions, stability trials, and sugar-reduction R&D.",
  },
  {
    id: "car-trade",
    department: "GROWTH & TRADE",
    title: "City Distribution & HoReCa",
    location: "Mumbai · Bengaluru · Delhi",
    openRoles: 4,
    accentHex: "#E61E2A",
    description: "Build modern-trade, kirana, and cafe partnerships across Tier-1 launch cities.",
  },
  {
    id: "car-ops",
    department: "SUPPLY CHAIN",
    title: "Cold-Chain & Bottling Ops",
    location: "Pune · Plant Ops",
    openRoles: 3,
    accentHex: "#10B981",
    description: "Oversee quality assurance, FSSAI compliance, and rapid pincode fulfillment.",
  },
  {
    id: "car-brand",
    department: "BRAND STUDIO",
    title: "Design, Film & Experiential",
    location: "Mumbai · Studio",
    openRoles: 2,
    accentHex: "#C7F059",
    description: "Shape packaging drops, pop-up tasting bars, and digital storytelling.",
  },
];

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(rupees);
}
