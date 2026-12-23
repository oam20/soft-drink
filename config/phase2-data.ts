import { brand, productAsset } from "./brand";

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
  "prod-zuko-lemon-ginger": {
    sku: "ZUK-LEM-300-01",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 540,
    netQuantity: "300 ml Glass Bottle",
    shelfLife: "9 months from manufacture",
    gallery: [
      {
        src: productAsset("zuko-lemon-ginger-detail-1.png"),
        alt: "ZUKO Lemon & Ginger 300 ml Glass Bottle",
        label: "Primary",
      },
      {
        src: productAsset("zuko-lemon-ginger-detail-2.png"),
        alt: "Fresh lemon slices and ginger root infusion",
        label: "View 2",
      },
      {
        src: productAsset("zuko-lemon-ginger-detail-3.png"),
        alt: "Morning refreshment with ZUKO Lemon & Ginger",
        label: "View 3",
      },
    ],
  },
  "prod-zuko-cranberry": {
    sku: "ZUK-CRN-300-01",
    hsnCode: "22021010",
    gstRateBps: 1800,
    weightGrams: 540,
    netQuantity: "300 ml Glass Bottle",
    shelfLife: "9 months from manufacture",
    gallery: [
      {
        src: productAsset("zuko-cranberry.png"),
        alt: "ZUKO Cranberry 300 ml Glass Bottle",
        label: "Primary",
      },
      {
        src: productAsset("zuko-cranberry-2.png"),
        alt: "Fresh cranberry clusters and botanicals",
        label: "View 2",
      },
      {
        src: productAsset("zuko-cranberry-3.png"),
        alt: "Afternoon refreshment with ZUKO Cranberry",
        label: "View 3",
      },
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
          "We collect only the personal data strictly required to fulfill beverage orders, process payments via Razorpay (without ever storing card details on our servers), respond to contact enquiries, and send order/shipment notifications.",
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
    summary: `Terms governing browsing and consumer purchases on ${brand.name}'s India storefront.`,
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
