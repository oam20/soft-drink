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
  line: "ZUKO Lemon & Ginger" | "ZUKO Cranberry";
  category: "lemon-ginger" | "cranberry";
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
    id: "slide-zuko-lemon",
    tag: "FLAVOUR #01 · ZUKO LEMON & GINGER",
    title: "Bright Lemon & Ginger With Added Dietary Fiber",
    subtitle:
      "Lively lemon slices, earthy ginger root, and crisp green botanical notes bottled in transparent glass.",
    heroBgHex: "#292723",
    accentHex: "#F4CE45",
    voltHex: "#FFF9EF",
    pageGradient:
      "linear-gradient(125deg, #FFF9EF 0%, #FFF0C8 52%, #F4CE45 100%)",
    image: "/images/zuko/our-drinks/image_1.png",
    ctaLabel: "Shop Lemon & Ginger",
    ctaHref: "/products",
  },
  {
    id: "slide-zuko-cranberry",
    tag: "FLAVOUR #02 · ZUKO CRANBERRY",
    title: "Bold Cranberry Flavour With Added Dietary Fiber",
    subtitle:
      "Tart cranberry clusters and natural green leaf freshness poured into chilled clear glass.",
    heroBgHex: "#292723",
    accentHex: "#B93457",
    voltHex: "#F6DDE5",
    pageGradient:
      "linear-gradient(125deg, #FFF9EF 0%, #FDECEF 52%, #F6DDE5 100%)",
    image: "/images/zuko/our-drinks/image_2.png",
    ctaLabel: "Shop Cranberry",
    ctaHref: "/products",
  },
  {
    id: "slide-zuko-fiber",
    tag: "THE ZUKO DUO · FIBER REFRESHMENT",
    title: "Two Vibrant Flavours. One Feel-Good Experience.",
    subtitle:
      "Refreshment upgraded with dietary fiber in tall transparent glass bottles with brushed gold caps.",
    heroBgHex: "#292723",
    accentHex: "#292723",
    voltHex: "#EDE5D8",
    pageGradient:
      "linear-gradient(125deg, #FFF9EF 0%, #EDE5D8 100%)",
    image: "/images/zuko/our-drinks/image_3.png",
    ctaLabel: "Explore Why Fiber",
    ctaHref: "/why-fiber",
  },
];

export const showcaseProducts: ShowcaseProduct[] = [
  {
    id: "prod-zuko-lemon-ginger",
    sku: "ZUK-LEM-300-01",
    slug: "zuko-lemon-ginger",
    name: "ZUKO Lemon & Ginger",
    line: "ZUKO Lemon & Ginger",
    category: "lemon-ginger",
    variantLabel: "300 ml Glass Bottle",
    sizeMl: 300,
    packQty: 1,
    mrpPaise: 14000,
    pricePaise: 12000,
    badge: "01 — Zesty & Bright",
    tagline: "Bright Lemon, Earthy Ginger & Dietary Fiber",
    description:
      "A refreshing blend of bright lemon and warm ginger with added dietary fiber, bottled in tall transparent glass.",
    ingredients:
      "Carbonated Water, Lemon Juice Concentrate, Natural Ginger Extract, Soluble Dietary Fiber, Cane Sugar, Natural Botanical Flavours.",
    nutritionPer100ml: {
      energy: "28 kcal",
      carbs: "6.4 g",
      sugars: "5.2 g",
      sodium: "10 mg",
    },
    themeBg: "#F4CE45",
    themeAccent: "#292723",
    themeInk: "#292723",
    image: "/images/zuko/our-drinks/image_1.png",
    inStock: true,
    stockCount: 1200,
  },
  {
    id: "prod-zuko-cranberry",
    sku: "ZUK-CRN-300-01",
    slug: "zuko-cranberry",
    name: "ZUKO Cranberry",
    line: "ZUKO Cranberry",
    category: "cranberry",
    variantLabel: "300 ml Glass Bottle",
    sizeMl: 300,
    packQty: 1,
    mrpPaise: 14000,
    pricePaise: 12000,
    badge: "02 — Bold & Fruity",
    tagline: "Vibrant Cranberry & Added Dietary Fiber",
    description:
      "A vibrant cranberry flavour for a deliciously fruity everyday refreshment with added dietary fiber, bottled in tall transparent glass.",
    ingredients:
      "Carbonated Water, Cranberry Juice Concentrate, Soluble Dietary Fiber, Cane Sugar, Natural Botanical Flavours.",
    nutritionPer100ml: {
      energy: "30 kcal",
      carbs: "6.8 g",
      sugars: "5.6 g",
      sodium: "10 mg",
    },
    themeBg: "#F6DDE5",
    themeAccent: "#B93457",
    themeInk: "#292723",
    image: "/images/zuko/our-drinks/image_2.png",
    inStock: true,
    stockCount: 1200,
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
      "Our flagship ZUKO Lemon & Ginger and ZUKO Cranberry roll out to 400+ neighborhood shops, cafes, and direct-to-consumer delivery.",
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
      "Find chilled ZUKO Lemon & Ginger and ZUKO Cranberry near you with our interactive metro store locator and live delivery check.",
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
    title: "Inside the Mumbai Flavor Studio: How ZUKO Cranberry Was Formulated",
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
