import { brand, brandAsset } from "./brand";

export interface ProductGalleryItem {
  src: string;
  alt: string;
  label: string;
}

export interface ProductSkuMeta {
  sku: string;
  hsnCode: string;
  gstRateBps: number;
  weightGrams: number;
  netQuantity: string;
  shelfLife: string;
  gallery: ProductGalleryItem[];
}

export const productSkuMeta: Record<string, ProductSkuMeta> = {
  "prod-citrus-250": {
    sku: "SOL-CIT-250-01",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 275,
    netQuantity: "250 ml",
    shelfLife: "9 months from manufacture",
    gallery: [
      { src: brandAsset("can-citrus.svg"), alt: "Citrus Spark 250 ml Slim Can", label: "Can" },
      { src: brandAsset("hero-citrus-shoot.jpg"), alt: "Citrus Spark Chilled Pour", label: "Studio" },
      { src: brandAsset("vision-lifestyle.jpg"), alt: "Citrus Spark Lifestyle Serve", label: "Serve" },
    ],
  },
  "prod-cola-250": {
    sku: "SOL-COL-250-01",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 275,
    netQuantity: "250 ml",
    shelfLife: "9 months from manufacture",
    gallery: [
      { src: brandAsset("can-cola.svg"), alt: "Botanical Cola 250 ml Slim Can", label: "Can" },
      { src: brandAsset("hero-cola-shoot.jpg"), alt: "Botanical Cola Ice & Spices", label: "Studio" },
      { src: brandAsset("vision-lifestyle.jpg"), alt: "Botanical Cola Table Serve", label: "Serve" },
    ],
  },
  "prod-citrus-6pk": {
    sku: "SOL-CIT-250-06",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 1680,
    netQuantity: "6 × 250 ml (1.5 L)",
    shelfLife: "9 months from manufacture",
    gallery: [
      { src: brandAsset("pack-citrus-6.svg"), alt: "Citrus Spark 6-Pack Carton", label: "6-Pack" },
      { src: brandAsset("can-citrus.svg"), alt: "Individual 250 ml Slim Can", label: "Single" },
      { src: brandAsset("hero-citrus-shoot.jpg"), alt: "Chilled Citrus Spark", label: "Studio" },
    ],
  },
  "prod-cola-6pk": {
    sku: "SOL-COL-250-06",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 1680,
    netQuantity: "6 × 250 ml (1.5 L)",
    shelfLife: "9 months from manufacture",
    gallery: [
      { src: brandAsset("pack-cola-6.svg"), alt: "Botanical Cola 6-Pack Carton", label: "6-Pack" },
      { src: brandAsset("can-cola.svg"), alt: "Individual 250 ml Slim Can", label: "Single" },
      { src: brandAsset("hero-cola-shoot.jpg"), alt: "Spiced Botanical Cola", label: "Studio" },
    ],
  },
  "prod-citrus-600": {
    sku: "SOL-CIT-600-01",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 920,
    netQuantity: "600 ml Glass Bottle",
    shelfLife: "9 months from manufacture",
    gallery: [
      { src: brandAsset("bottle-citrus.svg"), alt: "Citrus Spark 600 ml Glass Reserve", label: "Bottle" },
      { src: brandAsset("vision-lifestyle.jpg"), alt: "Glass Bottles Chilled on Stone", label: "Serve" },
      { src: brandAsset("hero-citrus-shoot.jpg"), alt: "Citrus Burst", label: "Studio" },
    ],
  },
  "prod-cola-24case": {
    sku: "SOL-COL-250-24",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 6650,
    netQuantity: "24 × 250 ml (6 L Master Case)",
    shelfLife: "9 months from manufacture",
    gallery: [
      { src: brandAsset("crate-pack.svg"), alt: "Botanical Cola 24-Can Master Case", label: "Case" },
      { src: brandAsset("can-cola.svg"), alt: "250 ml Slim Can", label: "Can" },
      { src: brandAsset("hero-cola-shoot.jpg"), alt: "Botanical Cola Glass Serve", label: "Studio" },
    ],
  },
};

export interface PincodeResult {
  validFormat: boolean;
  serviceable: boolean;
  city?: string;
  state?: string;
  estimatedDays?: string;
  message: string;
}

const PIN_ZONES: Array<{
  prefixes: string[];
  city: string;
  state: string;
  estimatedDays: string;
}> = [
  { prefixes: ["400", "401"], city: "Mumbai MMR", state: "Maharashtra", estimatedDays: "1–2 business days" },
  { prefixes: ["411", "412"], city: "Pune", state: "Maharashtra", estimatedDays: "1–2 business days" },
  { prefixes: ["560", "562"], city: "Bengaluru", state: "Karnataka", estimatedDays: "2–3 business days" },
  { prefixes: ["110", "122", "201"], city: "Delhi NCR", state: "Delhi / NCR", estimatedDays: "2–3 business days" },
  { prefixes: ["500", "501"], city: "Hyderabad", state: "Telangana", estimatedDays: "2–4 business days" },
  { prefixes: ["600", "603"], city: "Chennai", state: "Tamil Nadu", estimatedDays: "3–4 business days" },
  { prefixes: ["380", "382"], city: "Ahmedabad", state: "Gujarat", estimatedDays: "2–3 business days" },
  { prefixes: ["700"], city: "Kolkata", state: "West Bengal", estimatedDays: "3–5 business days" },
  { prefixes: ["302"], city: "Jaipur", state: "Rajasthan", estimatedDays: "3–4 business days" },
  { prefixes: ["403"], city: "Goa", state: "Goa", estimatedDays: "2–4 business days" },
];

export function checkPincodeServiceability(rawPin: string): PincodeResult {
  const pin = rawPin.trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return {
      validFormat: false,
      serviceable: false,
      message: "Enter a valid 6-digit Indian pincode (e.g. 400051).",
    };
  }

  const prefix = pin.slice(0, 3);
  const match = PIN_ZONES.find((z) => z.prefixes.includes(prefix));

  if (!match) {
    return {
      validFormat: true,
      serviceable: false,
      message: `Delivery is not yet active for PIN ${pin}. Currently serving major launch metros (Mumbai, Pune, Bengaluru, Delhi NCR, Hyderabad, Chennai, Ahmedabad, Kolkata, Jaipur, Goa).`,
    };
  }

  return {
    validFormat: true,
    serviceable: true,
    city: match.city,
    state: match.state,
    estimatedDays: match.estimatedDays,
    message: `Serviceable in ${match.city}, ${match.state} · Estimated delivery in ${match.estimatedDays}.`,
  };
}

export interface JobOpening {
  id: string;
  tileId: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  summary: string;
  responsibilities: string[];
}

export const jobOpenings: JobOpening[] = [
  {
    id: "role-flavor-scientist",
    tileId: "car-rd",
    title: "Beverage Formulation Scientist",
    department: "FLAVOR & R&D",
    location: "Mumbai · Hybrid",
    employmentType: "Full-time",
    experience: "3–6 years",
    summary:
      "Lead natural botanical extraction trials, carbonation stability testing, and shelf-life validation for upcoming seasonal SKUs.",
    responsibilities: [
      "Formulate citrus and spice extract blends with consistent Brix, acidity, and aroma profiles.",
      "Coordinate pilot canning runs and accelerated shelf-life testing with co-packers.",
      "Maintain FSSAI formulation dossiers and nutrition panel accuracy.",
    ],
  },
  {
    id: "role-sensory-qa",
    tileId: "car-rd",
    title: "Sensory & Quality Assurance Lead",
    department: "FLAVOR & R&D",
    location: "Mumbai · Hybrid",
    employmentType: "Full-time",
    experience: "2–4 years",
    summary:
      "Own batch-to-batch sensory signoff, dissolved CO₂ QC, and incoming botanical ingredient audits.",
    responsibilities: [
      "Run blind tasting panels and establish batch release benchmarks.",
      "Audit bottling line hygiene, water mineral balance, and crown/seam integrity.",
    ],
  },
  {
    id: "role-city-trade",
    tileId: "car-trade",
    title: "City Trade Manager — Modern Retail & HoReCa",
    department: "GROWTH & TRADE",
    location: "Mumbai / Bengaluru / Delhi",
    employmentType: "Full-time",
    experience: "3–5 years",
    summary:
      "Launch and grow flagship cafes, modern trade grocers, and regional kirana distribution networks.",
    responsibilities: [
      "Onboard HoReCa accounts, specialty grocers, and B2B sub-distributors.",
      "Manage visibility coolers, tasting activations, and repeat case velocity.",
    ],
  },
  {
    id: "role-b2b-growth",
    tileId: "car-trade",
    title: "B2B Partner Operations Specialist",
    department: "GROWTH & TRADE",
    location: "Mumbai · Hybrid",
    employmentType: "Full-time",
    experience: "1–3 years",
    summary:
      "Verify GSTIN applications, onboard retail partners onto wholesale pricing tiers, and track case fulfillment.",
    responsibilities: [
      "Review retailer & distributor applications and coordinate trade credit/MOQ tiers.",
      "Support repeat bulk ordering and B2B GST invoicing queries.",
    ],
  },
  {
    id: "role-supply-ops",
    tileId: "car-ops",
    title: "Bottling & Cold-Chain Operations Manager",
    department: "SUPPLY CHAIN",
    location: "Pune · Plant Ops",
    employmentType: "Full-time",
    experience: "4–7 years",
    summary:
      "Orchestrate co-packer production scheduling, can/glass inventory, and regional hub replenishment.",
    responsibilities: [
      "Plan monthly production runs against D2C and B2B demand forecasts.",
      "Manage interstate freight partners and warehouse inventory accuracy.",
    ],
  },
  {
    id: "role-brand-design",
    tileId: "car-brand",
    title: "Senior Brand & Packaging Designer",
    department: "BRAND STUDIO",
    location: "Mumbai · Studio",
    employmentType: "Full-time",
    experience: "3–6 years",
    summary:
      "Shape limited-edition can graphics, retail display kits, and high-craft digital campaigns.",
    responsibilities: [
      "Design print-ready aluminium can sleeves, 6-pack cartons, and PoS displays.",
      "Direct product photography, short-form motion loops, and experiential tasting bars.",
    ],
  },
];

export interface NewsArticleDetail {
  paragraphs: string[];
  quote: string;
  quoteAuthor: string;
  keyHighlights: string[];
}

export const newsArticleDetails: Record<string, NewsArticleDetail> = {
  "solara-debuts-two-signature-sparkling-drinks": {
    paragraphs: [
      `${brand.name} launches across Mumbai, Bengaluru, and Delhi NCR with two distinct craft sparkling beverages built specifically for Indian palates: Citrus Spark and Botanical Cola.`,
      "Rather than relying on synthetic flavor concentrates, our formulation studio worked directly with Nagpur mandarin growers and spice cooperatives to pair cold-pressed citrus oils and Malabar green cardamom with crisp micro-fine carbonation.",
      "Customers can explore and purchase single 250 ml cans, 6-pack chill cartons, and 600 ml reserve glass bottles directly online with transparent tax-inclusive INR pricing, while retail outlets can apply for trade cases.",
    ],
    quote:
      "We wanted a cold soft drink that feels vibrant and honest from the first crack of the can to the final sip over ice.",
    quoteAuthor: "Head of Beverage Formulation (Placeholder Quote)",
    keyHighlights: [
      "Dual launch across D2C online store and 400+ metro retail shelves",
      "Real Nagpur mandarin juice concentrate & Malabar green cardamom extracts",
      "100% recyclable slim aluminium cans & flint glass formats",
    ],
  },
  "official-launch-press-release-2026": {
    paragraphs: [
      `${brand.legal.companyName} today announced the commissioning of its high-speed Maharashtra canning line alongside a direct-to-consumer and B2B commerce platform built for India.`,
      "The facility integrates closed-loop CIP water recovery and nitrogen-dosed slim aluminium canning—cutting water intensity per litre produced while preserving delicate aromatic top-notes without heavy preservatives.",
      "Both consumer orders and verified GSTIN retailer orders will dispatch from regional cold-ready hubs with live AWB tracking and automated GST tax-breakup invoices.",
    ],
    quote:
      "Investing early in closed-loop bottling and direct digital infrastructure lets us scale cleanly across Indian metros.",
    quoteAuthor: "Operations & Supply Chain Desk (Placeholder Quote)",
    keyHighlights: [
      "High-speed 250 ml slim-can & 600 ml glass bottling capability",
      "32% lower process water intensity via closed-loop CIP recovery",
      "Unified consumer & GSTIN-verified B2B fulfillment architecture",
    ],
  },
  "infinitely-recyclable-slim-can-commitment": {
    paragraphs: [
      "Packaging accounts for one of the largest environmental footprints in ready-to-drink beverages. From day one, we eliminated multi-layer plastic shrink sleeves that contaminate aluminium recycling streams.",
      "Our 250 ml slim cans are printed directly onto bare aluminium stock, chilling rapidly in retail coolers while weighing a fraction of legacy glass formats on long-haul lanes.",
      "For tabletop sharing and HoReCa dining, our 600 ml flint glass reserve format uses crown caps and high-recycled-cullet glass.",
    ],
    quote:
      "Recyclability has to be engineered into the ink, can alloy, and carton adhesive—not added as an afterthought.",
    quoteAuthor: "Packaging Engineering Team (Placeholder Quote)",
    keyHighlights: [
      "Zero plastic shrink-sleeves on slim aluminium cans",
      "Faster chill curve and lighter freight weight per litre",
      "Recyclable paperboard 6-pack & 24-can master cartons",
    ],
  },
  "kirana-and-horeca-b2b-portal-announcement": {
    paragraphs: [
      "Independent cafes, restaurants, corporate pantries, and neighbourhood kirana stores represent the heartbeat of Indian beverage discovery.",
      "Our B2B onboarding workflow lets business buyers apply with their 15-character GSTIN and expected monthly case volume. Once approved by our trade team, wholesale tier pricing unlocks automatically inside the catalog.",
      "Every B2B order automatically generates a GST-compliant PDF invoice displaying buyer GSTIN, HSN code, place of supply, and exact CGST+SGST or IGST tax breakups.",
    ],
    quote:
      "Direct digital ordering gives independent retailers transparent margins, fast restocks, and clean GST paperwork.",
    quoteAuthor: "Trade & Partnerships Lead (Placeholder Quote)",
    keyHighlights: [
      "2-minute GSTIN application and admin verification workflow",
      "Role-based & MOQ wholesale pricing tiers on 24-can master cases",
      "Automated CGST+SGST / IGST invoice generation",
    ],
  },
  "mumbai-flavor-studio-behind-the-scenes": {
    paragraphs: [
      "Creating a spiced botanical cola without cloying artificial sweetness took more than 90 bench trials at our Mumbai flavor studio.",
      "Our team balanced roasted cane caramel depth with green cardamom, star anise, and tangy tamarind extract—tuning carbonation pressure specifically so the spice aromatics lift cleanly at 4°C.",
      "Behind every batch sits a small multidisciplinary team of food scientists, sensory analysts, packaging designers, and supply-chain engineers.",
    ],
    quote:
      "Every tiny adjustment in tamarind acidity or bubble size changes how the cardamom finishes on the palate.",
    quoteAuthor: "Sensory Lab Team (Placeholder Quote)",
    keyHighlights: [
      "90+ benchtop botanical trials before locking the launch recipe",
      "Tuned micro-carbonation engineered for 4°C glass pours",
      "Small-batch sensory QC on every production run",
    ],
  },
};

export interface LegalDocument {
  slug: string;
  title: string;
  effectiveDate: string;
  summary: string;
  sections: Array<{ heading: string; body: string[] }>;
}

export const legalDocuments: Record<string, LegalDocument> = {
  privacy: {
    slug: "privacy",
    title: "Privacy Policy (DPDP Act Aligned)",
    effectiveDate: "11 December 2026 (Draft Template — Pending Legal Review)",
    summary: `How ${brand.legal.companyName} collects, uses, stores, and protects personal data in alignment with India's Digital Personal Data Protection (DPDP) Act.`,
    sections: [
      {
        heading: "1. Data We Collect & Purpose Limitation",
        body: [
          "We collect only the personal data strictly required to fulfill beverage orders, process payments via Razorpay (without ever storing card details on our servers), verify B2B GSTIN applications, respond to contact enquiries, and send order/shipment notifications.",
          "Optional analytics scripts load only after explicit consent where required.",
        ],
      },
      {
        heading: "2. Session Security & Retention",
        body: [
          "Authenticated sessions use HttpOnly, Secure, SameSite=Lax cookies with hashed tokens stored server-side. Commercial order and GST invoice records are retained as mandated under Indian tax and accounting statutes.",
        ],
      },
      {
        heading: "3. Your Rights (Access, Correction & Erasure)",
        body: [
          `You may request an export of your account data or request account deletion/anonymization at any time by emailing ${brand.contact.email} or using the upcoming Account Privacy controls.`,
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms of Use",
    effectiveDate: "11 December 2026 (Draft Template — Pending Legal Review)",
    summary: `Terms governing browsing, consumer purchases, and B2B wholesale ordering on ${brand.name}'s India storefront.`,
    sections: [
      {
        heading: "1. Eligibility & Territory",
        body: [
          `This website operates exclusively for customers and registered businesses within India, with all prices denominated in Indian Rupees (INR).`,
        ],
      },
      {
        heading: "2. Pricing, Taxes & Stock Reservations",
        body: [
          "Consumer product prices displayed are inclusive of applicable GST. All cart totals, discounts, shipping fees, and taxes are authoritatively computed by the server at checkout.",
          "Initiating checkout places a temporary stock reservation (default 15 minutes) while payment completes.",
        ],
      },
      {
        heading: "3. Intellectual Property",
        body: [
          `All brand marks, product names, photography, and copy on this platform are proprietary to ${brand.legal.companyName}.`,
        ],
      },
    ],
  },
  refund: {
    slug: "refund",
    title: "Refund & Cancellation Policy",
    effectiveDate: "11 December 2026 (Draft Template — Pending Legal Review)",
    summary: "Clear cancellation windows, automated Razorpay refund timelines, and transit-damage replacement rules.",
    sections: [
      {
        heading: "1. Order Cancellation Before Processing",
        body: [
          "Orders may be cancelled prior to entering the 'Processing / Packed' stage. Approved cancellations trigger an automatic refund to your original payment method via Razorpay.",
        ],
      },
      {
        heading: "2. Damaged, Leaking, or Incorrect Deliveries",
        body: [
          `As food and beverage products are consumable items, opened cans or bottles cannot be returned. However, if your shipment arrives damaged, leaking, or incomplete, share your order number and photos within 48 hours of delivery via Contact Support or ${brand.contact.email} for a prompt replacement or refund.`,
        ],
      },
      {
        heading: "3. Refund Settlement Timelines",
        body: [
          "Processed refunds typically reflect in UPI, card, or bank accounts within 5–7 business days depending on your issuing bank.",
        ],
      },
    ],
  },
  shipping: {
    slug: "shipping",
    title: "Shipping & Delivery Policy",
    effectiveDate: "11 December 2026 (Draft Template — Pending Legal Review)",
    summary: "Delivery timelines, pincode serviceability, and shipping fee thresholds across India.",
    sections: [
      {
        heading: "1. Serviceable Locations & Timelines",
        body: [
          "We deliver across serviceable Indian pincodes verified prior to checkout. Metro deliveries typically arrive within 1–3 business days; rest-of-India deliveries arrive within 3–5 business days.",
        ],
      },
      {
        heading: "2. Shipping Charges",
        body: [
          "Orders above ₹499 qualify for complimentary shipping; orders below ₹499 carry a flat ₹49 delivery fee (configurable in store settings).",
        ],
      },
      {
        heading: "3. Order Tracking",
        body: [
          "Once dispatched, your courier name, AWB tracking number, and live tracking link are emailed to you and accessible from the Order Tracking page.",
        ],
      },
    ],
  },
  grievance: {
    slug: "grievance",
    title: "Grievance Officer & Consumer Support",
    effectiveDate: "11 December 2026 (Draft Template — Pending Legal Review)",
    summary: "Designated Grievance Officer and regulatory disclosures under India's Consumer Protection (E-Commerce) Rules.",
    sections: [
      {
        heading: "1. Seller & Regulatory Disclosures",
        body: [
          `Legal Entity: ${brand.legal.companyName}`,
          `Registered Address: ${brand.legal.address}`,
          `FSSAI Licence No.: ${brand.legal.fssai}`,
          `GSTIN: ${brand.legal.gstin}`,
        ],
      },
      {
        heading: "2. Designated Grievance Officer",
        body: [
          "Grievance Officer: [Name Pending Business Appointment]",
          `Email: ${brand.contact.email}`,
          `Support Phone: ${brand.contact.supportPhone} (Mon–Sat, 10:00 AM – 6:30 PM IST)`,
          "All consumer grievances are acknowledged within 48 hours and resolved within 30 days in accordance with Indian E-Commerce rules.",
        ],
      },
    ],
  },
};
