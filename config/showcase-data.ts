import { productAsset } from "./brand";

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
    image: productAsset("zuko-lemon-ginger.png"),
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
    image: productAsset("zuko-cranberry.png"),
    inStock: true,
    stockCount: 1200,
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
