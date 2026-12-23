import { brand, brandAsset } from "./brand";

export interface NavSubLink {
  label: string;
  href: string;
  description?: string;
  badge?: string;
  children?: { label: string; href: string }[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  megaMenu?: {
    title: string;
    blurb: string;
    image: string;
    ctaLabel: string;
    ctaHref: string;
    links: NavSubLink[];
  };
}

export const siteConfig = {
  demoBanner: {
    enabled: false,
    label: `CLIENT SHOWCASE PREVIEW · ${brand.name}`,
  },
  nav: [
    {
      id: "company",
      label: "Our Company",
      href: "/about",
      megaMenu: {
        title: "Our Company",
        blurb: `${brand.name} is reimagining India's everyday refreshment with real fruit extracts, micro-fine carbonation, and responsible packaging. Explore our story and craft.`,
        image: brandAsset("vision-lifestyle.jpg"),
        ctaLabel: "Learn More",
        ctaHref: "/about",
        links: [
          { label: "Our Vision & Purpose", href: "/about" },
          { label: "Mumbai Craft & Bottling", href: "/about#craft" },
          {
            label: "Sustainability & Circular Cans",
            href: "/about#sustainability",
            children: [
              { label: "100% Recyclable Aluminium", href: "/about#sustainability" },
              { label: "Closed-Loop Water Line", href: "/news/infinitely-recyclable-slim-can-commitment" },
              { label: "Glass Reserve Program", href: "/products/zuko-lemon-ginger" },
            ],
          },
          { label: "Quality & FSSAI Standards", href: "/legal/terms" },
          {
            label: "Where to Buy & Cafes",
            href: "/stores",
            children: [
              { label: "Find Nearby Stockists", href: "/stores" },
              { label: "24-Can Party Cases", href: "/#products" },
              { label: "Brand Partnerships", href: "/contact?topic=partnerships" },
            ],
          },
          { label: "Contact & Enquiries", href: "/contact" },
        ],
      },
    },
    {
      id: "brands",
      label: "Brands",
      href: "/products",
      megaMenu: {
        title: "Brands",
        blurb:
          "Two signature fiber beverages—ZUKO Lemon & Ginger and ZUKO Cranberry—crafted in transparent glass bottles with brushed gold caps.",
        image: "/images/zuko/our-drinks/image_1.png",
        ctaLabel: "Explore Our Drinks",
        ctaHref: "/products",
        links: [
          {
            label: "ZUKO Lemon & Ginger",
            href: "/products/zuko-lemon-ginger",
          },
          {
            label: "ZUKO Cranberry",
            href: "/products/zuko-cranberry",
          },
          { label: "Why Fiber", href: "/why-fiber" },
          { label: "The ZUKO Duo Pack", href: "/products#duo-pack" },
        ],
      },
    },
    {
      id: "careers",
      label: "Careers",
      href: "/careers",
      megaMenu: {
        title: "Careers",
        blurb:
          "Join our beverage formulation labs, cold-chain operations, city trade teams, and creative design studio across Mumbai, Pune, Bengaluru, and Delhi NCR.",
        image: brandAsset("careers-studio.jpg"),
        ctaLabel: "Learn More",
        ctaHref: "/careers",
        links: [
          { label: "Flavor & Sensory R&D", href: "/careers#car-rd" },
          { label: "City Distribution & HoReCa", href: "/careers#car-trade" },
          { label: "Cold-Chain & Bottling Ops", href: "/careers#car-ops" },
          { label: "Brand Studio & Experiential", href: "/careers#car-brand" },
        ],
      },
    },
    {
      id: "news",
      label: "News",
      href: "/news",
      megaMenu: {
        title: "News",
        blurb:
          "Follow launch dispatches, retail shelf rollouts across Indian cities, circular packaging milestones, and flavor studio stories.",
        image: brandAsset("hero-cola-shoot.jpg"),
        ctaLabel: "Read All News",
        ctaHref: "/news",
        links: [
          { label: "All News & Dispatches", href: "/news" },
          { label: "India Launch Rollout", href: "/news/solara-debuts-two-signature-sparkling-drinks" },
          { label: "Circular Slim Can Line", href: "/news/infinitely-recyclable-slim-can-commitment" },
          { label: "400+ Neighborhood Cafes & Shops", href: "/news/cafes-and-neighborhood-store-rollout" },
          { label: "Press & Media Desk", href: "/contact?topic=press" },
        ],
      },
    },
    {
      id: "stores",
      label: "Where to Buy",
      href: "/stores",
    },
    {
      id: "shop",
      label: "Shop",
      href: "/#products",
    },
  ] satisfies NavItem[],
  footerColumns: [
    {
      title: "About Us",
      links: [
        { label: "Our Company", href: "/about" },
        { label: "Purpose & Vision", href: "/#vision" },
        { label: "Newsroom", href: "/news" },
        { label: "Careers", href: "/careers" },
      ],
    },
    {
      title: "Shop",
      links: [
        { label: "All Drinks & Duo", href: "/products" },
        { label: "ZUKO Lemon & Ginger", href: "/products/zuko-lemon-ginger" },
        { label: "ZUKO Cranberry", href: "/products/zuko-cranberry" },
        { label: "Why Fiber", href: "/why-fiber" },
      ],
    },
    {
      title: "Need Help?",
      links: [
        { label: "Contact Us", href: "/contact" },
        { label: "Track Your Order", href: "/orders/track" },
        { label: "Shipping Policy", href: "/legal/shipping" },
        { label: "Refund & Cancellation", href: "/legal/refund" },
      ],
    },
    {
      title: "Legal & Compliance",
      links: [
        { label: "Privacy Policy (DPDP)", href: "/legal/privacy" },
        { label: "Terms of Use", href: "/legal/terms" },
        { label: "Grievance Officer", href: "/legal/grievance" },
      ],
    },
  ],
};
