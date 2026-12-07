import { useState, useMemo, useEffect, useRef, useCallback, lazy, Suspense, useDeferredValue } from "react";
import "./App.css";
import api, {
  getStoredAuthUser,
  getAuthToken,
  setAuthSession,
  clearAuthSession,
  sanitizeUser,
} from "./api.js";

const AdminDashboard = lazy(() => import("./AdminDashboard.jsx"));
const AuthModal = lazy(() => import("./AuthModal.jsx"));
const ProductPage = lazy(() => import("./ProductPage.jsx"));
const BuyerView = lazy(() => import("./BuyerView.jsx"));
const CustomerOrders = lazy(() => import("./CustomerOrders.jsx"));

const RouteFallback = () => (
  <div
    style={{
      minHeight: "60vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "12px",
      background: "#FAF8F5",
      color: "#57534E",
      fontFamily: "Montserrat, sans-serif",
      fontSize: "13px",
      letterSpacing: "0.06em",
    }}
  >
    <div
      style={{
        width: "28px",
        height: "28px",
        borderRadius: "50%",
        border: "2.5px solid #E8E2D9",
        borderTopColor: "#7A1C2E",
        animation: "adhSpin 0.7s linear infinite",
      }}
    />
    <span>Loading Amardeep Dupatta House...</span>
  </div>
);
import {
  IconSearch,
  IconBag,
  IconUser,
  IconBoutique,
  IconFilter,
  IconZoom,
  IconTruck,
  IconQuality,
  IconCash,
  IconFactory,
  IconFabric,
  IconNeedle,
  IconPackage,
  IconLogout,
  IconPhone,
  IconWhatsApp,
  IconStar,
  IconSparkle,
  IconCrown,
  IconCheck,
  IconCard,
  IconOrders,
  IconPin,
  IconMail,
  IconFile,
  IconBuilding,
  IconLock,
  IconHeart,
  IconMenu,
  IconChevronDown,
  IconClose,
  IconGrid2,
  IconGrid3,
  IconGrid4,
  IconStarFilled,
  IconStore,
} from "./Icons.jsx";

// Official details from amardeepdupatta.in
const INITIAL_SHOP = {
  name: "Amardeep Dupatta House",
  slogan: "Style Bhi · Design Bhi · Fashion Bhi",
  tagline: "Surat's Premier Wholesale & Retail Dupatta Destination",
  description: "Specialists in Najmin, Chinon, and Cotton dupattas with sequence work, gota patti, lace borders & bundi moti.",
  whatsapp: "918696386967",
  phone: "+919998350609",
  phoneDisplay: "+91 99983 50609 (Prakash Bhai)",
  email: "office.adhsrt@gmail.com",
  gstin: "24AIXPP7060J1ZL",
  address: "Kashi Market, L-512/513, Ring Road, opp. Hariom Market, Moti Begumwadi, New Textile Market, Surat, Gujarat 395002",
};

// Official catalog from amardeepdupatta.in
const MULTI_VARIANTS_MAP = {
  1: [
    { id: "ADH-01-v1", color: "White / Silver", price: 499, stock: 25, image: "/images/1.jpeg" },
    { id: "ADH-01-v2", color: "Rani Pink", price: 499, stock: 18, image: "/images/8.jpeg" },
    { id: "ADH-01-v3", color: "Golden Yellow", price: 499, stock: 15, image: "/images/5.jpeg" },
  ],
  2: [
    { id: "ADH-02-v1", color: "Gold", price: 449, stock: 30, image: "/images/2.jpeg" },
    { id: "ADH-02-v2", color: "Royal Navy", price: 469, stock: 20, image: "/images/4.jpeg" },
    { id: "ADH-02-v3", color: "Festive Red", price: 449, stock: 16, image: "/images/6.jpeg" },
  ],
  3: [
    { id: "ADH-03-v1", color: "Black", price: 479, stock: 22, image: "/images/3.jpeg" },
    { id: "ADH-03-v2", color: "Wine Maroon", price: 479, stock: 14, image: "/images/17.jpeg" },
  ],
  4: [
    { id: "ADH-04-v1", color: "Navy", price: 469, stock: 24, image: "/images/4.jpeg" },
    { id: "ADH-04-v2", color: "Silver White", price: 469, stock: 18, image: "/images/1.jpeg" },
  ],
  5: [
    { id: "ADH-05-v1", color: "Yellow", price: 299, stock: 40, image: "/images/5.jpeg" },
    { id: "ADH-05-v2", color: "Rani Pink", price: 299, stock: 35, image: "/images/9.jpeg" },
    { id: "ADH-05-v3", color: "Mint Green", price: 299, stock: 20, image: "/images/net-embroidered.jpg" },
  ],
  6: [
    { id: "ADH-22-v1", color: "Red", price: 329, stock: 28, image: "/images/6.jpeg" },
    { id: "ADH-22-v2", color: "Maroon", price: 329, stock: 19, image: "/images/phulkari-red.jpg" },
  ],
};

export function migrateProductWithVariants(p) {
  let variants = Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : null;
  if (!variants && MULTI_VARIANTS_MAP[p.id]) {
    variants = MULTI_VARIANTS_MAP[p.id];
  }
  if (!variants) {
    variants = [
      {
        id: `${p.code || p.id || "ADH"}-v1`,
        color: p.color || "Standard",
        price: Number(p.price) || 0,
        stock: p.stock !== undefined ? Number(p.stock) : (p.inStock === false ? 0 : 25),
        image: p.image || p.img || "/images/1.jpeg",
      },
    ];
  } else {
    variants = variants.map((v, i) => ({
      id: v.id || `${p.code || p.id || "ADH"}-v${i + 1}`,
      color: v.color || "Standard",
      price: v.price !== undefined ? Number(v.price) : Number(p.price) || 0,
      stock: v.stock !== undefined ? Number(v.stock) : 25,
      image: v.image || v.img || p.image || "/images/1.jpeg",
    }));
  }
  const primary = variants[0];
  const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  return {
    ...p,
    variants,
    price: primary.price,
    color: primary.color,
    stock: totalStock,
    inStock: totalStock > 0,
    image: primary.image,
  };
}

const RAW_INITIAL_PRODUCTS = [
  {
    id: 1,
    code: "ADH-01",
    name: "Najmin Sequence Jhallar Cut Work Dupatta",
    cat: "Najmin",
    fabric: "Najmin (Chiffon)",
    color: "White / Silver",
    cut: "2.25m",
    price: 499,
    mrp: 799,
    image: "/images/1.jpeg",
    description: "Premium silver-white sequence embroidery with vertical floral lace detailing and attractive jhallar tassel borders.",
  },
  {
    id: 2,
    code: "ADH-02",
    name: "Najmin Zari Butta Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 449,
    mrp: 699,
    image: "/images/2.jpeg",
    description: "Rich gold zari floral butta embroidery on shimmering lightweight sheer fabric.",
  },
  {
    id: 3,
    code: "ADH-03",
    name: "Najmin Sequence Strips Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Black",
    cut: "2.25m",
    price: 479,
    mrp: 749,
    image: "/images/3.jpeg",
    description: "Dark chocolate and black shade woven with lustrous sequence strip patterns.",
  },
  {
    id: 4,
    code: "ADH-04",
    name: "Najmin Silver Sequence Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Navy",
    cut: "2.25m",
    price: 469,
    mrp: 729,
    image: "/images/4.jpeg",
    description: "Royal navy and sky blue base accented with shimmering silver sequence rows.",
  },
  {
    id: 5,
    code: "ADH-05",
    name: "Najmin Plain Shaded Ombre Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Yellow",
    cut: "2.25m",
    price: 299,
    mrp: 499,
    image: "/images/5.jpeg",
    description: "Vibrant yellow-gold gradient two-tone ombre plain dupatta drape.",
  },
  {
    id: 6,
    code: "ADH-22",
    name: "Najmin Plain Arco Border Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Red",
    cut: "2.25m",
    price: 329,
    mrp: 529,
    image: "/images/6.jpeg",
    description: "Festive crimson red base with 4-side Arco embroidered cut-work scallop border with plain weave.",
  },
  {
    id: 7,
    code: "ADH-07",
    name: "Cotton 2-Side Lace Border Dupatta",
    cat: "Cotton",
    fabric: "Pure Cotton",
    color: "Red",
    cut: "2.25m",
    price: 349,
    mrp: 549,
    image: "/images/7.jpeg",
    description: "Breathable pure cotton red dupatta with multi-colour 2-side lace border.",
  },
  {
    id: 8,
    code: "ADH-08",
    name: "Chinon 2-Side Lace Border Dupatta",
    cat: "Chinon",
    fabric: "Chinon Silk",
    color: "Pink",
    cut: "2.25m",
    price: 529,
    mrp: 849,
    image: "/images/8.jpeg",
    description: "Soft fluid rose pink Chinon drape bordered with fine designer lace on 2 sides.",
  },
  {
    id: 9,
    code: "ADH-09",
    name: "Najmin Pompom Lace Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Pink",
    cut: "2.25m",
    price: 389,
    mrp: 599,
    image: "/images/9.jpeg",
    description: "Festive colourful bright pink pompom fringe trim with subtle texture.",
  },
  {
    id: 10,
    code: "ADH-10",
    name: "Najmin Mustard 2-Side Lace Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Yellow",
    cut: "2.25m",
    price: 399,
    mrp: 619,
    image: "/images/10.jpeg",
    description: "Warm mustard yellow dupatta finished with elaborate 2-side lace.",
  },
  {
    id: 11,
    code: "ADH-13",
    name: "Najmin Stone Bundi Moti Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 549,
    mrp: 879,
    image: "/images/13.jpeg",
    description: "Sparkling gold stone work & bundi moti pearl embellishments throughout.",
  },
  {
    id: 12,
    code: "ADH-14",
    name: "Najmin All-Over Sequence Work Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "White / Silver",
    cut: "2.25m",
    price: 599,
    mrp: 949,
    image: "/images/14.jpeg",
    description: "Dense, glittering silver-white all-over sequence work designed for wedding & festive looks.",
  },
  {
    id: 13,
    code: "ADH-15",
    name: "Najmin Gold Gota Patti Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 569,
    mrp: 899,
    image: "/images/15.jpeg",
    description: "Traditional Rajasthani gold gota patti ribbon work border.",
  },
  {
    id: 14,
    code: "ADH-16",
    name: "Chinon Printed Designer Lace Dupatta",
    cat: "Chinon",
    fabric: "Chinon Silk",
    color: "Pink",
    cut: "2.25m",
    price: 619,
    mrp: 999,
    image: "/images/16.jpeg",
    description: "Soft printed Chinon fabric enriched with pink floral motifs and premium designer lace borders.",
  },
  {
    id: 15,
    code: "ADH-17",
    name: "Najmin Multi-Work Embellished Dupatta",
    cat: "Najmin",
    fabric: "Najmin",
    color: "Gold",
    cut: "2.25m",
    price: 649,
    mrp: 1049,
    image: "/images/17.jpeg",
    description: "Masterpiece mixed embellishment blending gold thread, zari, and stone detailing.",
  },
  {
    id: 16,
    code: "ADH-18",
    name: "Pure Cotton Hand Block Print Dupatta",
    cat: "Cotton",
    fabric: "Pure Cotton",
    color: "White",
    cut: "2.25m",
    price: 369,
    mrp: 599,
    image: "/images/cotton-blockprint.jpg",
    description: "Authentic off-white ivory pure cotton dupatta adorned with traditional handcrafted block print borders.",
  },
  {
    id: 17,
    code: "ADH-19",
    name: "Designer Net Embroidered Mint Dupatta",
    cat: "Net",
    fabric: "Net Silk",
    color: "Green",
    cut: "2.25m",
    price: 459,
    mrp: 749,
    image: "/images/net-embroidered.jpg",
    description: "Refreshing mint green soft net dupatta adorned with intricate floral thread embroidery & scallop border.",
  },
  {
    id: 18,
    code: "ADH-20",
    name: "Pure Banarasi Silk Zari Weave Dupatta",
    cat: "Banarasi",
    fabric: "Banarasi Silk",
    color: "Red",
    cut: "2.5m",
    price: 699,
    mrp: 1199,
    image: "/images/banarasi-silk.jpg",
    description: "Royal Banarasi katan silk dupatta woven with intricate golden zari floral jaal and rich pallu borders.",
  },
  {
    id: 19,
    code: "ADH-21",
    name: "Jaipuri Bandhani Mustard Yellow Dupatta",
    cat: "Bandhani",
    fabric: "Art Silk Bandhani",
    color: "Yellow",
    cut: "2.25m",
    price: 429,
    mrp: 699,
    image: "/images/bandhani-mustard.jpg",
    description: "Authentic Rajasthani tie & dye Bandhani patterns in radiant festive mustard yellow with delicate zari border.",
  },
  {
    id: 20,
    code: "ADH-23",
    name: "Traditional Bandhani Rani Pink Dupatta",
    cat: "Bandhani",
    fabric: "Georgette Bandhani",
    color: "Pink",
    cut: "2.25m",
    price: 449,
    mrp: 749,
    image: "/images/bandhani-pink.jpg",
    description: "Vibrant rani pink ethnic bandhani dupatta with classic white dot tie-dye resist motifs and golden border.",
  },
  {
    id: 21,
    code: "ADH-24",
    name: "Pure Chiffon Gota Patti Handwork Dupatta",
    cat: "Chiffon",
    fabric: "Pure Chiffon",
    color: "Pink",
    cut: "2.25m",
    price: 579,
    mrp: 929,
    image: "/images/chiffon-gotapatti.jpg",
    description: "Featherlight pure chiffon drape highlighted with delicate handmade gota patti flowers and foil mirror touches.",
  },
  {
    id: 22,
    code: "ADH-25",
    name: "Handloom Kota Doria Zari Border Dupatta",
    cat: "Kota",
    fabric: "Kota Doria",
    color: "Gold",
    cut: "2.25m",
    price: 389,
    mrp: 649,
    image: "/images/kota-doria.jpg",
    description: "Airy traditional square-check woven Kota Doria fabric with an exquisite shimmering woven zari border.",
  },
  {
    id: 23,
    code: "ADH-26",
    name: "Traditional Amritsari Phulkari Embroidered Dupatta",
    cat: "Phulkari",
    fabric: "Chanderi Silk",
    color: "Red",
    cut: "2.3m",
    price: 629,
    mrp: 1099,
    image: "/images/phulkari-red.jpg",
    description: "Heavy Punjabi heritage Bagh phulkari needlework with geometric silk floss thread embroidery on rich red base.",
  },
];

const INITIAL_PRODUCTS = RAW_INITIAL_PRODUCTS.map(migrateProductWithVariants);

// Scalloped Mughal Medallion Categories & Dedicated Page Destinations
const ETHNIC_MEDALLIONS = [
  {
    id: "sale",
    name: "SALE",
    isSale: true,
    path: "/sale",
    title: "Sale & Special Deals",
    description: "Exclusive highest-discounted authentic Surat dupattas & wholesale clearance deals.",
  },
  {
    id: "banarasi",
    name: "BANARASI SILK",
    fabric: "Banarasi",
    path: "/collection/banarasi",
    title: "Banarasi Silk Dupattas",
    description: "Royal Banarasi katan silk dupattas woven with intricate golden zari floral jaal & rich pallu borders.",
    image: "/images/banarasi-silk.jpg",
  },
  {
    id: "bandhani",
    name: "BANDHANI",
    fabric: "Bandhani",
    path: "/collection/bandhani",
    title: "Jaipuri Bandhani Dupattas",
    description: "Authentic Rajasthani tie & dye Bandhani patterns in radiant festive colors with delicate borders.",
    image: "/images/bandhani-pink.jpg",
  },
  {
    id: "chiffon",
    name: "CHIFFON & NAJMIN",
    fabric: "Najmin",
    path: "/collection/chiffon",
    title: "Najmin & Chiffon Dupattas",
    description: "Lightweight sheer chiffon dupattas with delicate sequence, moti, and scalloped lace borders.",
    image: "/images/chiffon-gotapatti.jpg",
  },
  {
    id: "najmin",
    name: "NAJMIN CHIFFON",
    fabric: "Najmin",
    path: "/collection/najmin",
    title: "Najmin & Chiffon Dupattas",
    description: "Lightweight sheer chiffon dupattas with delicate sequence, moti, and scalloped lace borders.",
    image: "/images/1.jpeg",
    hiddenInArches: true,
  },
  {
    id: "chinon",
    name: "CHINON SILK",
    fabric: "Chinon",
    path: "/collection/chinon",
    title: "Chinon Silk Dupattas",
    description: "Designer fluid Chinon silk dupattas with delicate sequence, moti, and scalloped lace borders.",
    image: "/images/8.jpeg",
    hiddenInArches: true,
  },
  {
    id: "cotton",
    name: "PURE COTTON & MULMUL",
    fabric: "Cotton",
    path: "/collection/cotton",
    title: "Pure Cotton & Mulmul Dupattas",
    description: "Breathable pure mulmul cottons & handcrafted block-print drapes for daily and festive elegance.",
    image: "/images/cotton-blockprint.jpg",
  },
  {
    id: "bridal",
    name: "BRIDAL & FESTIVE",
    occasion: "bridal",
    path: "/collection/bridal",
    title: "Bridal & Festive Dupattas",
    description: "Grand wedding & festive dupattas with heavy gota patti, stone embellishments, and rich gold zari.",
    image: "/images/14.jpeg",
  },
  {
    id: "kota",
    name: "KOTA DORIA",
    fabric: "Kota",
    path: "/collection/kota",
    title: "Handloom Kota Doria Dupattas",
    description: "Airy traditional square-check woven Kota Doria fabric with shimmering woven zari borders.",
    image: "/images/kota-doria.jpg",
  },
  {
    id: "phulkari",
    name: "PHULKARI",
    fabric: "Phulkari",
    path: "/collection/phulkari",
    title: "Traditional Amritsari Phulkari",
    description: "Heavy Punjabi heritage Bagh phulkari needlework with geometric silk floss thread embroidery.",
    image: "/images/phulkari-red.jpg",
  },
  {
    id: "sequence",
    name: "SEQUENCE & STONE",
    craft: "Sequence",
    path: "/collection/sequence",
    title: "Sequence & Stone Work Dupattas",
    description: "Glittering Surat sequence embroidery, delicate moti touches, and shimmering stone borders for celebratory glamour.",
    image: "/images/1.jpeg",
    hiddenInArches: true,
  },
  {
    id: "gota",
    name: "GOTA PATTI & ARCO",
    craft: "Gota",
    path: "/collection/gota",
    title: "Gota Patti & Arco Dupattas",
    description: "Traditional Rajasthan & Surat gota patti ribbon borders, scalloped arco edging, and gold foil motifs.",
    image: "/images/chiffon-gotapatti.jpg",
    hiddenInArches: true,
  },
  {
    id: "zari",
    name: "ZARI BUTTA & FLORAL",
    craft: "Zari",
    path: "/collection/zari",
    title: "Zari Butta & Floral Dupattas",
    description: "Royal gold and silver metallic zari butta embroidery, floral vines, and traditional weaving craftsmanship.",
    image: "/images/banarasi-silk.jpg",
    hiddenInArches: true,
  },
  {
    id: "bandhani-craft",
    name: "BANDHINI & OMBRE",
    craft: "Bandhani",
    path: "/collection/bandhani-ombre",
    title: "Bandhini & Ombre Dupattas",
    description: "Artisanal tie-dye resist patterns, vibrant dual-tone ombre shading, and ethnic Rajasthani drapes.",
    image: "/images/bandhani-mustard.jpg",
    hiddenInArches: true,
  },
  {
    id: "kalamkari",
    name: "KALAMKARI & HAND-BLOCK",
    craft: "Kalamkari",
    path: "/collection/kalamkari",
    title: "Kalamkari & Hand-Block Dupattas",
    description: "Heritage artisan block prints, floral motifs, and earthy handcrafted detailing on breathable drapes.",
    image: "/images/cotton-blockprint.jpg",
    hiddenInArches: true,
  },
];

// Curated Auto-Rotating Hero Slides with Authentic Surat Dupatta Photos (Unslop)
const HERO_SLIDES = [
  {
    image: "/images/banarasi-silk.jpg",
    eyebrow: "SURAT TEXTILE MARKET · EST. 2005",
    title: "Pure Banarasi Silk Zari Dupattas",
    desc: "Woven with intricate golden zari floral jaal, heavy pallus & heritage bridal craftsmanship direct from Surat.",
    tag: "Royal Banarasi Silk",
    link: "/collection/banarasi",
  },
  {
    image: "/images/chiffon-gotapatti.jpg",
    eyebrow: "HANDCRAFTED ARTISAN WEAVES",
    title: "Pure Chiffon & Gota Patti Dupattas",
    desc: "Featherlight pure chiffon drape accented with handcrafted Rajasthani gota patti flowers and shimmer lace borders.",
    tag: "Chiffon & Gota Patti",
    link: "/collection/chiffon",
  },
  {
    image: "/images/bandhani-pink.jpg",
    eyebrow: "AUTHENTIC TIE & DYE",
    title: "Jaipuri Bandhani Rani Pink Drapes",
    desc: "Traditional resist-dyed patterns with lustrous golden borders for weddings and auspicious occasions.",
    tag: "Jaipuri Bandhani",
    link: "/collection/bandhani",
  },
  {
    image: "/images/phulkari-red.jpg",
    eyebrow: "PUNJABI HERITAGE BAGH",
    title: "Handcrafted Amritsari Phulkari",
    desc: "Heritage silk floss thread geometric needlework on rich crimson weave for festive heirlooms.",
    tag: "Artisan Phulkari",
    link: "/collection/phulkari",
  },
  {
    image: "/images/14.jpeg",
    eyebrow: "BRIDAL & WEDDING SPECIAL",
    title: "All-Over Sequence Najmin Drape",
    desc: "Dense, glittering silver-white sequence work designed for wedding parties and boutique luxury.",
    tag: "Najmin Sequence",
    link: "/sale",
  },
  {
    image: "/images/kota-doria.jpg",
    eyebrow: "FEATHERLIGHT RAJASTHANI WEAVE",
    title: "Handloom Kota Doria Zari Border",
    desc: "Traditional square-check woven Kota fabric with delicate gold zari border.",
    tag: "Kota Doria Handloom",
    link: "/collection/kota",
  },
];

// Curated Colors & Fabrics from Video Layout - Exact Color-Accurate Matching
const DUPATTA_COLORS = [
  { name: "YELLOW", query: "yellow", image: "/images/5.jpeg", bg: "#FEF9E7" },
  { name: "WHITE", query: "white", image: "/images/cotton-blockprint.jpg", bg: "#F8FAFC" },
  { name: "RED", query: "red", image: "/images/6.jpeg", bg: "#FFF1F2" },
  { name: "PINK", query: "pink", image: "/images/9.jpeg", bg: "#FDF2F8" },
  { name: "GREEN", query: "green", image: "/images/net-embroidered.jpg", bg: "#F0FDF4" },
  { name: "NAVY", query: "navy", image: "/images/4.jpeg", bg: "#EFF6FF" },
  { name: "BLACK", query: "black", image: "/images/3.jpeg", bg: "#F5F5F5" },
  { name: "GOLD", query: "gold", image: "/images/2.jpeg", bg: "#FEFCE8" },
];

const SPECIAL_HERITAGE = [
  { name: "KOTA DORIA", query: "cotton", image: "/images/kota-doria.jpg" },
  { name: "KALAMKARI PRINTS", query: "printed", image: "/images/16.jpeg" },
  { name: "BANDHINI & OMBRE", query: "ombre", image: "/images/bandhani-pink.jpg" },
];

const TESTIMONIALS = [
  {
    quote: "I love the collections. All dupattas are of excellent quality and my boutique customers are very satisfied.",
    author: "Pooja Sharma",
    city: "Boutique Owner · Jaipur",
    rating: 5,
  },
  {
    quote: "We received the Najmin sequence lot via Surat speed transport. The embroidery finishing is outstanding.",
    author: "Rekha Ben Patel",
    city: "Textile Retailer · Ahmedabad",
    rating: 5,
  },
  {
    quote: "Reliable wholesale rates in Surat market with exact 2.25m cuts and genuine Najmin fabrics.",
    author: "Anita Gupta",
    city: "Wholesale Buyer · Chandni Chowk, Delhi",
    rating: 5,
  },
];

const inr = (n) => "₹" + n.toLocaleString("en-IN");

const PRODUCTS_CACHE_KEY = "adh_products_cache_v1";

const getCachedProducts = () => {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch { }
  return [];
};

const saveCachedProducts = (list) => {
  try {
    if (Array.isArray(list) && list.length > 0) {
      localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(list));
    }
  } catch { }
};

const getStoredShopInfo = () => {
  try {
    const saved = localStorage.getItem("adh_shop_info");
    if (saved) return JSON.parse(saved);
  } catch (e) { }
  return INITIAL_SHOP;
};

const getStoredUser = () => getStoredAuthUser();

export default function App() {
  const [view, setView] = useState(() => {
    try {
      const p = (window.location.pathname || "").replace(/\/$/, "");
      if (p === "/admin" || p.startsWith("/admin/")) {
        const stored = getStoredUser();
        return stored?.role === "admin" ? "admin" : "store";
      }
      if (p === "/account/order" || p === "/account/orders" || p === "/orders" || p === "/my-orders") return "orders";
      if (p === "/account" || p === "/buyer") {
        return window.history.state?.view === "store" ? "store" : "buyer";
      }
      if (p.startsWith("/product/")) return "product";
      if (
        p.startsWith("/collection/") ||
        p.startsWith("/fabric/") ||
        p.startsWith("/material/") ||
        p.startsWith("/craft/") ||
        p.startsWith("/style/") ||
        p === "/sale"
      )
        return "collection";
    } catch { }
    return "store";
  });
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderPlaceError, setOrderPlaceError] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(() => {
    try {
      const p = (window.location.pathname || "").replace(/\/$/, "");
      if (p.startsWith("/product/")) return decodeURIComponent(p.replace("/product/", ""));
    } catch { }
    return null;
  });
  const [adminTab, setAdminTab] = useState(() => {
    try {
      const p = (window.location.pathname || "").replace(/\/$/, "");
      if (p.startsWith("/admin")) {
        const suffix = p.replace(/^\/admin\/?/, "").toLowerCase();
        if (suffix.startsWith("products") || suffix.startsWith("stock") || suffix.startsWith("catalog") || suffix.startsWith("add-product")) return "products";
        if (suffix.startsWith("orders") || suffix.startsWith("inquiries")) return "orders";
        if (suffix.startsWith("customers") || suffix.startsWith("buyers")) return "customers";
        if (suffix.startsWith("settings") || suffix.startsWith("security")) return "settings";
      }
    } catch { }
    return "overview";
  });
  const [activeCollectionId, setActiveCollectionId] = useState(() => {
    try {
      const p = (window.location.pathname || "").replace(/\/$/, "");
      if (p === "/sale") return "sale";
      if (p.startsWith("/collection/")) {
        const s = p.replace("/collection/", "").toLowerCase();
        return s === "najmin" ? "chiffon" : s;
      }
      if (p.startsWith("/fabric/") || p.startsWith("/material/")) {
        const s = p.replace(/^\/(fabric|material)\//, "").toLowerCase();
        if (s === "najmin" || s === "chiffon") return "chiffon";
        if (s === "chinon") return "chinon";
        if (s === "cotton" || s === "mulmul") return "cotton";
        if (s === "kota" || s === "kota-doria") return "kota";
        return s;
      }
      if (p.startsWith("/craft/") || p.startsWith("/style/")) {
        const s = p.replace(/^\/(craft|style)\//, "").toLowerCase();
        if (s.includes("sequence") || s.includes("stone")) return "sequence";
        if (s.includes("gota") || s.includes("arco")) return "gota";
        if (s.includes("zari") || s.includes("butta")) return "zari";
        if (s.includes("bandhani") || s.includes("bandhini") || s.includes("ombre")) return "bandhani-craft";
        if (s.includes("kalamkari") || s.includes("block")) return "kalamkari";
        return s;
      }
    } catch { }
    return null;
  });
  const [products, setProducts] = useState(getCachedProducts);
  const [productsLoading, setProductsLoading] = useState(() => getCachedProducts().length === 0);
  const [productsError, setProductsError] = useState("");
  const [shopInfo, setShopInfo] = useState(getStoredShopInfo);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Bag Drawer State & Navigation
  const [open, setOpen] = useState(false);
  const lastNonBagPathRef = useRef({ path: "/", view: "store" });

  // Menu Drawer State & Navigation
  const [menuOpen, setMenuOpen] = useState(false);
  const lastNonMenuPathRef = useRef({ path: "/", view: "store" });
  const scrollSpyLockUntilRef = useRef(0);

  // Authentication State
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'register'
  const [authPrefillEmail, setAuthPrefillEmail] = useState("");
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // Load products from backend API (stale-while-revalidate for instant paint)
  const fetchProducts = useCallback(async () => {
    const hasCached = getCachedProducts().length > 0;
    if (!hasCached) setProductsLoading(true);
    setProductsError("");
    try {
      const list = await api.getProducts();
      setProducts(list);
      saveCachedProducts(list);
    } catch (err) {
      if (!hasCached) {
        setProductsError(err.message || "Failed to load products from server.");
      }
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Keep local products cache synced whenever catalog updates
  useEffect(() => {
    if (products.length > 0) {
      saveCachedProducts(products);
    }
  }, [products]);

  // Load store profile / settings from backend API
  useEffect(() => {
    let cancelled = false;
    api
      .getSettings()
      .then((settings) => {
        if (!cancelled && settings) {
          setShopInfo((prev) => {
            const merged = { ...prev, ...settings };
            try {
              localStorage.setItem("adh_shop_info", JSON.stringify(merged));
            } catch { }
            return merged;
          });
        }
      })
      .catch(() => {
        // Keep local / default shopInfo if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Verify stored JWT session on initial load
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    let cancelled = false;
    api
      .me()
      .then((res) => {
        if (!cancelled && res?.user) {
          const safe = sanitizeUser(res.user);
          setCurrentUser(safe);
          setAuthSession(token, safe);
        }
      })
      .catch((err) => {
        if (!cancelled && (err.status === 401 || err.status === 403)) {
          clearAuthSession();
          setCurrentUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load current buyer's orders from backend API
  const fetchMyOrders = useCallback(async () => {
    const token = getAuthToken();
    const user = currentUser || getStoredUser();
    if (!token || !user) {
      setOrders([]);
      setOrdersError("");
      setOrdersLoading(false);
      return;
    }
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const list = await api.getMyOrders();
      setOrders(list);
    } catch (err) {
      setOrdersError(err.message || "Failed to load your orders.");
    } finally {
      setOrdersLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && (view === "orders" || view === "buyer")) {
      fetchMyOrders();
    } else if (!currentUser) {
      setOrders([]);
      setOrdersError("");
    }
  }, [currentUser, view, fetchMyOrders]);

  // URL Routing & Navigation Helper
  const navigate = (path, replace = false, stateObj = null) => {
    const nextState = stateObj ? { path, ...stateObj } : { path };
    try {
      if (window.location.pathname !== path || stateObj) {
        if (replace) {
          window.history.replaceState(nextState, "", path);
        } else {
          window.history.pushState(nextState, "", path);
        }
      }
    } catch (e) { }
    handleRoute(path, nextState);
  };

  const goToStorefront = (replace = false) => {
    const effectiveUser = currentUser || getStoredUser();
    const targetPath = effectiveUser && effectiveUser.role !== "admin" ? "/account" : "/";
    scrollSpyLockUntilRef.current = Date.now() + 900;
    navigate(targetPath, replace, { view: "store" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openBag = () => {
    const cur = window.location.pathname.replace(/\/$/, "") || "/";
    if (cur !== "/bag" && cur !== "/cart" && cur !== "/menu" && cur !== "/collections" && cur !== "/catalog") {
      lastNonBagPathRef.current = { path: cur, view };
    }
    setMenuOpen(false);
    setOpen(true);
    navigate("/bag");
  };

  const closeBag = () => {
    setOpen(false);
    const cur = window.location.pathname.replace(/\/$/, "") || "/";
    if (cur === "/bag" || cur === "/cart") {
      const saved = lastNonBagPathRef.current;
      const savedPath = saved?.path || "/";
      if (
        savedPath &&
        savedPath !== "/bag" &&
        savedPath !== "/cart" &&
        savedPath !== "/menu" &&
        savedPath !== "/collections" &&
        savedPath !== "/catalog"
      ) {
        navigate(savedPath, false, saved?.view ? { view: saved.view } : null);
      } else {
        goToStorefront();
      }
    }
  };

  const openMenuDrawer = () => {
    const cur = window.location.pathname.replace(/\/$/, "") || "/";
    if (cur !== "/menu" && cur !== "/collections" && cur !== "/catalog" && cur !== "/bag" && cur !== "/cart") {
      lastNonMenuPathRef.current = { path: cur, view };
    }
    setOpen(false);
    setMenuOpen(true);
    navigate("/menu");
  };

  const closeMenuDrawer = () => {
    setMenuOpen(false);
    const cur = window.location.pathname.replace(/\/$/, "") || "/";
    if (cur === "/menu" || cur === "/collections" || cur === "/catalog") {
      const saved = lastNonMenuPathRef.current;
      const savedPath = saved?.path || "/";
      if (
        savedPath &&
        savedPath !== "/menu" &&
        savedPath !== "/collections" &&
        savedPath !== "/catalog" &&
        savedPath !== "/bag" &&
        savedPath !== "/cart"
      ) {
        navigate(savedPath, false, saved?.view ? { view: saved.view } : null);
      } else {
        goToStorefront();
      }
    }
  };

  const handleRoute = (path, routeState = null) => {
    const rawPath = path || window.location.pathname;
    const cleanPath = (rawPath || "").replace(/\/$/, "") || "/";
    const activeState = routeState !== null ? routeState : window.history.state;

    if (cleanPath === "/login") {
      setAuthMode("login");
      setAuthOpen(true);
      setOpen(false);
      setMenuOpen(false);
    } else if (cleanPath === "/register") {
      setAuthMode("register");
      setAuthOpen(true);
      setOpen(false);
      setMenuOpen(false);
    } else if (cleanPath === "/bag" || cleanPath === "/cart") {
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setMenuOpen(false);
      setOpen(true);
    } else if (cleanPath === "/all-dupattas" || cleanPath === "/all" || cleanPath === "/dupattas") {
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(false);
      resetAllFilters();
      const shopEl = document.getElementById("shop");
      if (shopEl) {
        shopEl.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (cleanPath.startsWith("/fabric/") || cleanPath.startsWith("/material/")) {
      const slug = cleanPath.replace(/^\/(fabric|material)\//, "").toLowerCase();
      setOpen(false);
      setMenuOpen(false);
      resetAllFilters();
      let targetCollection = "chiffon";
      if (slug === "najmin" || slug === "chiffon") targetCollection = "chiffon";
      else if (slug === "chinon") targetCollection = "chinon";
      else if (slug === "cotton" || slug === "mulmul") targetCollection = "cotton";
      else if (slug === "kota" || slug === "kota-doria") targetCollection = "kota";
      else targetCollection = slug;

      setView("collection");
      setActiveCollectionId(targetCollection);
      setSelectedProduct(null);
      setAuthOpen(false);
      window.scrollTo(0, 0);
    } else if (cleanPath.startsWith("/craft/") || cleanPath.startsWith("/style/")) {
      const slug = cleanPath.replace(/^\/(craft|style)\//, "").toLowerCase();
      setOpen(false);
      setMenuOpen(false);
      resetAllFilters();
      let targetCollection = "sequence";
      if (slug.includes("sequence") || slug.includes("stone")) targetCollection = "sequence";
      else if (slug.includes("gota") || slug.includes("arco")) targetCollection = "gota";
      else if (slug.includes("zari") || slug.includes("butta")) targetCollection = "zari";
      else if (slug.includes("bandhani") || slug.includes("bandhini") || slug.includes("ombre")) targetCollection = "bandhani-craft";
      else if (slug.includes("kalamkari") || slug.includes("block")) targetCollection = "kalamkari";
      else targetCollection = slug;

      setView("collection");
      setActiveCollectionId(targetCollection);
      setSelectedProduct(null);
      setAuthOpen(false);
      window.scrollTo(0, 0);
    } else if (cleanPath === "/menu" || cleanPath === "/collections" || cleanPath === "/catalog") {
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(true);
    } else if (cleanPath === "/weaving-process" || cleanPath === "/process") {
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(false);
      scrollSpyLockUntilRef.current = Date.now() + 1000;
      setTimeout(() => {
        const el = document.getElementById("process");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else if (
      cleanPath === "/reviews" ||
      cleanPath === "/customer-reviews" ||
      cleanPath === "/testimonials"
    ) {
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(false);
      scrollSpyLockUntilRef.current = Date.now() + 1000;
      setTimeout(() => {
        const el = document.getElementById("testimonials");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else if (cleanPath === "/showroom" || cleanPath === "/surat-showroom") {
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(false);
      scrollSpyLockUntilRef.current = Date.now() + 1000;
      setTimeout(() => {
        const el = document.getElementById("showroom");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else if (cleanPath === "/admin" || cleanPath.startsWith("/admin/")) {
      const effectiveUser = currentUser || getStoredUser();
      if (!effectiveUser || effectiveUser.role !== "admin") {
        setView("store");
        setAuthMode("login");
        setAuthOpen(true);
        setOpen(false);
        setMenuOpen(false);
        return;
      }

      const tabSuffix = cleanPath.replace(/^\/admin\/?/, "").toLowerCase();
      let targetTab = "overview";
      if (tabSuffix.startsWith("products") || tabSuffix.startsWith("stock") || tabSuffix.startsWith("catalog") || tabSuffix.startsWith("add-product")) {
        targetTab = "products";
      } else if (tabSuffix.startsWith("orders") || tabSuffix.startsWith("inquiries")) {
        targetTab = "orders";
      } else if (tabSuffix.startsWith("customers") || tabSuffix.startsWith("buyers") || tabSuffix.startsWith("users")) {
        targetTab = "customers";
      } else if (tabSuffix.startsWith("settings") || tabSuffix.startsWith("security")) {
        targetTab = "settings";
      }
      setAdminTab(targetTab);
      setView("admin");
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(false);
    } else if (
      cleanPath === "/account/order" ||
      cleanPath === "/account/orders" ||
      cleanPath === "/orders" ||
      cleanPath === "/my-orders"
    ) {
      if (cleanPath !== "/account/order") {
        try {
          window.history.replaceState({ path: "/account/order", view: "orders" }, "", "/account/order");
        } catch (e) { }
      }
      setOpen(false);
      setMenuOpen(false);
      setView("orders");
      setAuthOpen(false);
    } else if (cleanPath === "/account" || cleanPath === "/buyer") {
      if (cleanPath === "/buyer") {
        try {
          window.history.replaceState(
            { ...(activeState || {}), path: "/account" },
            "",
            "/account"
          );
        } catch (e) { }
      }
      setOpen(false);
      setMenuOpen(false);
      if (activeState?.view === "store") {
        setView("store");
        setActiveCollectionId(null);
        setSelectedProduct(null);
        setAuthOpen(false);
      } else if (currentUser || getStoredUser()) {
        setView("buyer");
        setAuthOpen(false);
      } else {
        setAuthMode("login");
        setAuthOpen(true);
      }
    } else if (cleanPath.startsWith("/product/")) {
      setOpen(false);
      setMenuOpen(false);
      const idStr = decodeURIComponent(cleanPath.replace("/product/", "")).trim();
      setSelectedProductId(idStr);
      const prod = products.find(
        (p) =>
          String(p.id) === idStr ||
          String(p._id) === idStr ||
          String(p.code || "").toLowerCase() === idStr.toLowerCase()
      );
      setSelectedProduct(prod || null);
      setView("product");
      setAuthOpen(false);
    } else if (cleanPath === "/sale") {
      setOpen(false);
      setMenuOpen(false);
      setView("collection");
      setActiveCollectionId("sale");
      setSelectedProduct(null);
      setAuthOpen(false);
      window.scrollTo(0, 0);
    } else if (cleanPath.startsWith("/collection/")) {
      setOpen(false);
      setMenuOpen(false);
      resetAllFilters();
      let slug = cleanPath.replace("/collection/", "").toLowerCase();
      if (slug === "najmin") slug = "chiffon";
      setView("collection");
      setActiveCollectionId(slug);
      setSelectedProduct(null);
      setAuthOpen(false);
      window.scrollTo(0, 0);
    } else {
      // Home / storefront
      setView("store");
      setActiveCollectionId(null);
      setSelectedProduct(null);
      setAuthOpen(false);
      setOpen(false);
      setMenuOpen(false);
    }
  };

  // Sync route on initial page load and on browser Back / Forward buttons
  useEffect(() => {
    const onPopState = (e) => {
      handleRoute(window.location.pathname, e?.state || window.history.state);
    };
    handleRoute(window.location.pathname, window.history.state);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [products, currentUser]);

  // Scroll-Spy URL Sync: automatically update URL as user scrolls between sections on Storefront
  useEffect(() => {
    if (view !== "store" || open || menuOpen || authOpen) return;

    const trackedSections = [
      { id: "showroom", path: "/showroom" },
      { id: "testimonials", path: "/reviews" },
      { id: "process", path: "/weaving-process" },
    ];

    let rafId = null;

    const syncUrlToScroll = () => {
      rafId = null;
      if (Date.now() < scrollSpyLockUntilRef.current) return;

      const curPath = (window.location.pathname || "/").replace(/\/$/, "") || "/";
      const homePath = currentUser && currentUser.role !== "admin" ? "/account" : "/";
      const spyPaths = new Set([
        "/",
        "/account",
        "/weaving-process",
        "/process",
        "/reviews",
        "/customer-reviews",
        "/testimonials",
        "/showroom",
        "/surat-showroom",
      ]);
      if (!spyPaths.has(curPath)) return;

      const viewportTrigger = window.innerHeight * 0.42;
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;

      let matchedPath = homePath;

      if (atBottom) {
        const showroomEl = document.getElementById("showroom");
        if (showroomEl) {
          const rect = showroomEl.getBoundingClientRect();
          if (rect.top < window.innerHeight) {
            matchedPath = "/showroom";
          }
        }
      } else {
        for (const sec of trackedSections) {
          const el = document.getElementById(sec.id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= viewportTrigger && rect.bottom > 100) {
            matchedPath = sec.path;
            break;
          }
        }
      }

      if (curPath !== matchedPath) {
        try {
          window.history.replaceState(
            { path: matchedPath, view: "store" },
            "",
            matchedPath
          );
        } catch { }
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncUrlToScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [view, open, menuOpen, authOpen, currentUser]);

  const openProductPage = (product) => {
    setSelectedProduct(product);
    setSelectedProductId(product?._id || product?.id || product?.code || null);
    setView("product");
    setActiveModal(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate(`/product/${encodeURIComponent(product?._id || product?.id || product?.code)}`);
  };

  const closeProductPage = () => {
    setSelectedProduct(null);
    setSelectedProductId(null);
    goToStorefront();
  };

  // Filter States
  const [cat, setCat] = useState("All");
  const [saleOnly, setSaleOnly] = useState(false);
  const [selectedFabrics, setSelectedFabrics] = useState([]);
  const [selectedWorks, setSelectedWorks] = useState([]);
  const [selectedOccasion, setSelectedOccasion] = useState("All"); // 'All' | 'bridal' | 'festive' | 'casual'
  const [pricePreset, setPricePreset] = useState("All"); // 'All' | 'under400' | '400to550' | 'above550'
  const [maxPrice, setMaxPrice] = useState(750);
  const [minDiscount, setMinDiscount] = useState(0); // 0 | 35 | 40
  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [styleFilter, setStyleFilter] = useState("All");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [activeNavDropdown, setActiveNavDropdown] = useState(null); // 'collections' | 'price' | 'showroom' | 'account' | null

  // Sadala Culture UI states: Wishlist, Menu Drawer, Expandable Search, Grid View Switcher, In-Stock
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("adh_wishlist")) || [];
    } catch {
      return [];
    }
  });
  const [drawerCollectionOpen, setDrawerCollectionOpen] = useState(false);
  const [drawerFabricsOpen, setDrawerFabricsOpen] = useState(false);
  const [drawerStylesOpen, setDrawerStylesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [gridCols, setGridCols] = useState(3); // 2 | 3 | 4
  const [inStockOnly, setInStockOnly] = useState(false);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const toggleWishlist = (id, e) => {
    if (e) e.stopPropagation();
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("adh_wishlist", JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const getProductBadge = (p) => {
    if (p.cat === "Banarasi" || p.id === 1) return "BESTSELLER";
    if (p.cat === "Bandhani" || p.id === 8) return "TRENDING";
    if (p.cat === "Phulkari" || p.id === 12) return "HOT PICK";
    if (p.price >= 600 || (p.name && (p.name.includes("Sequence") || p.name.includes("Gota")))) return "BRIDAL COUTURE";
    if (p.cat === "Cotton") return "CASUAL CHIC";
    if (p.cat === "Kota") return "ROYAL EDIT";
    return "BESTSELLER";
  };

  const [bag, setBag] = useState(() => {
    try {
      const saved = localStorage.getItem("adh_bag");
      return saved ? JSON.parse(saved) || {} : {};
    } catch {
      return {};
    }
  });
  const [activeModal, setActiveModal] = useState(null);

  // Close bag drawer on Escape key
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open]);

  // Close menu drawer on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") closeMenuDrawer();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [menuOpen]);

  // Storefront Zoom Lightbox States
  const [zoomedProduct, setZoomedProduct] = useState(null);
  const [storeZoomLevel, setStoreZoomLevel] = useState(1.5);
  const [storePan, setStorePan] = useState({ x: 0, y: 0 });
  const [storeDragging, setStoreDragging] = useState(false);
  const [storeDragStart, setStoreDragStart] = useState({ x: 0, y: 0 });

  // Persist bag changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("adh_bag", JSON.stringify(bag));
    } catch { }
  }, [bag]);

  // Lock body scroll when drawer or modal is open
  useEffect(() => {
    if (open || menuOpen || authOpen || activeModal || zoomedProduct || filterDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, menuOpen, authOpen, activeModal, zoomedProduct, filterDrawerOpen]);

  // Escape key & zoom shortcuts for storefront zoom lightbox
  useEffect(() => {
    if (!zoomedProduct) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setZoomedProduct(null);
      if (e.key === "+" || e.key === "=") setStoreZoomLevel((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))));
      if (e.key === "-") setStoreZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
      if (e.key === "0") {
        setStoreZoomLevel(1);
        setStorePan({ x: 0, y: 0 });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [zoomedProduct]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (!e.target.closest(".nav-item-dropdown") && !e.target.closest(".user-account-dropdown-wrap")) {
        setActiveNavDropdown(null);
      }
    };
    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, []);

  const cats = ["All", ...new Set(products.map((p) => p.cat))];

  const toggleFabric = (f) => {
    setSelectedFabrics((prev) =>
      prev.includes(f) ? prev.filter((item) => item !== f) : [...prev, f]
    );
  };

  const toggleWork = (w) => {
    setSelectedWorks((prev) =>
      prev.includes(w) ? prev.filter((item) => item !== w) : [...prev, w]
    );
  };

  // Comprehensive Filter & Sort logic
  const shown = useMemo(() => {
    let list = [...products];

    // 0. Dedicated Collection / Sale Page Filter
    if (view === "collection" && activeCollectionId) {
      const activeCol = ETHNIC_MEDALLIONS.find((m) => m.id === activeCollectionId) || ETHNIC_MEDALLIONS[0];
      if (activeCol.isSale) {
        list = list.filter((p) => {
          const disc = Math.round((1 - p.price / p.mrp) * 100);
          return disc >= 37 || p.price <= 399;
        });
        if (sortBy === "featured") {
          list.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp));
        }
      } else if (activeCol.id === "chiffon" || activeCol.id === "najmin") {
        list = list.filter(
          (p) =>
            p.cat.toLowerCase() === "najmin" ||
            p.cat.toLowerCase() === "chiffon" ||
            (p.fabric && (p.fabric.toLowerCase().includes("najmin") || p.fabric.toLowerCase().includes("chiffon")))
        );
      } else if (activeCol.id === "chinon") {
        list = list.filter(
          (p) =>
            p.cat.toLowerCase() === "chinon" ||
            (p.fabric && p.fabric.toLowerCase().includes("chinon"))
        );
      } else if (activeCol.id === "cotton") {
        list = list.filter(
          (p) =>
            p.cat.toLowerCase() === "cotton" ||
            (p.fabric && (p.fabric.toLowerCase().includes("cotton") || p.fabric.toLowerCase().includes("mulmul")))
        );
      } else if (activeCol.id === "kota") {
        list = list.filter(
          (p) =>
            p.cat.toLowerCase() === "kota" ||
            (p.fabric && p.fabric.toLowerCase().includes("kota"))
        );
      } else if (activeCol.fabric) {
        list = list.filter(
          (p) =>
            p.cat.toLowerCase() === activeCol.fabric.toLowerCase() ||
            (p.fabric && p.fabric.toLowerCase().includes(activeCol.fabric.toLowerCase()))
        );
      } else if (activeCol.occasion === "bridal") {
        list = list.filter(
          (p) =>
            p.price >= 500 ||
            p.name.toLowerCase().includes("sequence") ||
            p.name.toLowerCase().includes("stone") ||
            p.name.toLowerCase().includes("gota")
        );
      } else if (activeCol.craft) {
        list = list.filter((p) => {
          const text = (p.name + " " + (p.description || "") + " " + (p.fabric || "") + " " + (p.color || "")).toLowerCase();
          const target = activeCol.craft.toLowerCase();
          if (target === "sequence") {
            return text.includes("sequence") || text.includes("stone") || text.includes("shimmer") || text.includes("jhallar") || text.includes("strips");
          }
          if (target === "gota") {
            return text.includes("gota") || text.includes("arco") || text.includes("patti") || text.includes("lace");
          }
          if (target === "zari") {
            return text.includes("zari") || text.includes("banarasi") || text.includes("gold") || text.includes("butta") || text.includes("golden");
          }
          if (target === "bandhani") {
            return text.includes("bandhani") || text.includes("bandhini") || text.includes("tie") || text.includes("ombre") || p.cat.toLowerCase() === "bandhani";
          }
          if (target === "kalamkari") {
            return text.includes("kalamkari") || text.includes("block") || text.includes("print") || text.includes("floral") || p.cat.toLowerCase() === "cotton";
          }
          return text.includes(target);
        });
      }
    }

    // 1. Primary Category (chips or dropdown)
    if (cat !== "All") {
      list = list.filter((p) => p.cat.toLowerCase() === cat.toLowerCase());
    }

    // 2. Multi-select Fabrics
    if (selectedFabrics.length > 0) {
      list = list.filter((p) => selectedFabrics.includes(p.cat));
    }

    // 3. Multi-select Works & Embellishments
    if (selectedWorks.length > 0) {
      list = list.filter((p) => {
        const text = (p.name + " " + p.description).toLowerCase();
        return selectedWorks.some((w) => text.includes(w.toLowerCase()));
      });
    }

    // 4. Style filter
    if (styleFilter !== "All") {
      const q = styleFilter.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      );
    }

    // 5. Price Preset & Max Price Slider
    if (pricePreset === "under400") {
      list = list.filter((p) => p.price < 400);
    } else if (pricePreset === "400to550") {
      list = list.filter((p) => p.price >= 400 && p.price <= 550);
    } else if (pricePreset === "above550") {
      list = list.filter((p) => p.price > 550);
    }

    if (maxPrice < 750) {
      list = list.filter((p) => p.price <= maxPrice);
    }

    // Sale Filter
    if (saleOnly) {
      list = list.filter((p) => {
        const disc = Math.round((1 - p.price / p.mrp) * 100);
        return disc >= 37 || p.price <= 399;
      });
      if (sortBy === "featured") {
        list.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp));
      }
    }

    // 6. Occasion Filter
    if (selectedOccasion === "bridal") {
      list = list.filter(
        (p) =>
          p.price >= 500 ||
          p.name.toLowerCase().includes("sequence") ||
          p.name.toLowerCase().includes("stone") ||
          p.name.toLowerCase().includes("gota")
      );
    } else if (selectedOccasion === "festive") {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes("lace") ||
          p.name.toLowerCase().includes("zari") ||
          p.name.toLowerCase().includes("pompom")
      );
    } else if (selectedOccasion === "casual") {
      list = list.filter(
        (p) =>
          p.cat === "Cotton" ||
          p.name.toLowerCase().includes("plain") ||
          p.price < 350
      );
    }

    // Availability Filter (In Stock Only)
    if (inStockOnly) {
      list = list.filter((p) => p.inStock !== false);
    }

    // 7. Minimum Discount
    if (minDiscount > 0) {
      list = list.filter((p) => Math.round((1 - p.price / p.mrp) * 100) >= minDiscount);
    }

    // 8. Search query filter (deferred for zero-lag typing)
    if (deferredSearchQuery.trim()) {
      const sq = deferredSearchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        const color = (p.color || "").toLowerCase();
        const name = p.name.toLowerCase();
        const desc = p.description.toLowerCase();
        const fabric = p.fabric.toLowerCase();
        const code = p.code.toLowerCase();

        if (sq === "navy" || sq === "blue") {
          return color.includes("navy") || color.includes("blue") || desc.includes("blue") || desc.includes("navy") || name.includes("blue");
        }
        if (sq === "white") {
          return color.includes("white") || color.includes("ivory") || desc.includes("white") || desc.includes("silver") || name.includes("white") || name.includes("cotton");
        }
        if (sq === "green") {
          return color.includes("green") || color.includes("mint") || desc.includes("green") || name.includes("green");
        }
        if (sq === "red") {
          return color.includes("red") || color.includes("crimson") || desc.includes("red") || name.includes("red");
        }
        if (sq === "gold") {
          return color.includes("gold") || color.includes("zari") || desc.includes("gold") || name.includes("gold") || desc.includes("zari") || name.includes("zari");
        }
        if (sq === "yellow") {
          return color.includes("yellow") || color.includes("mustard") || desc.includes("yellow") || desc.includes("mustard") || name.includes("yellow") || name.includes("mustard");
        }
        if (sq === "pink") {
          return color.includes("pink") || color.includes("rose") || desc.includes("pink") || name.includes("pink") || name.includes("pompom");
        }
        if (sq === "black") {
          return color.includes("black") || color.includes("dark") || desc.includes("black") || desc.includes("dark") || desc.includes("chocolate") || name.includes("black");
        }

        return (
          name.includes(sq) ||
          code.includes(sq) ||
          desc.includes(sq) ||
          fabric.includes(sq) ||
          color.includes(sq)
        );
      });
    }

    // 9. Sorting
    if (sortBy === "priceAsc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "priceDesc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "nameAsc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "discount") {
      list.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp));
    }

    return list;
  }, [
    products,
    view,
    activeCollectionId,
    cat,
    saleOnly,
    selectedFabrics,
    selectedWorks,
    styleFilter,
    pricePreset,
    maxPrice,
    selectedOccasion,
    minDiscount,
    inStockOnly,
    deferredSearchQuery,
    sortBy,
  ]);

  const activeCollection =
    view === "collection" && activeCollectionId
      ? ETHNIC_MEDALLIONS.find((m) => m.id === activeCollectionId) || ETHNIC_MEDALLIONS[0]
      : null;

  const activeFiltersCount =
    (cat !== "All" ? 1 : 0) +
    (saleOnly ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    selectedFabrics.length +
    selectedWorks.length +
    (styleFilter !== "All" ? 1 : 0) +
    (pricePreset !== "All" ? 1 : 0) +
    (maxPrice < 750 ? 1 : 0) +
    (selectedOccasion !== "All" ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const isCollectionActive =
    view === "collection" ||
    Boolean(activeCollectionId) ||
    cat !== "All" ||
    styleFilter !== "All" ||
    saleOnly;

  const resetAllFilters = () => {
    setCat("All");
    setSaleOnly(false);
    setInStockOnly(false);
    setSelectedFabrics([]);
    setSelectedWorks([]);
    setSelectedOccasion("All");
    setPricePreset("All");
    setMaxPrice(750);
    setMinDiscount(0);
    setStyleFilter("All");
    setSearchQuery("");
    setSortBy("featured");
  };

  const handleMedallionClick = (item) => {
    resetAllFilters();
    if (item.path) {
      navigate(item.path);
    } else if (item.isSale) {
      navigate("/sale");
    } else {
      navigate("/collection/" + item.id);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyFilterFromNav = (newCat, newStyle = "All", newPrice = "All") => {
    setCat(newCat);
    setStyleFilter(newStyle);
    if (newPrice !== "All") {
      setPricePreset(newPrice);
    } else {
      setPricePreset("All");
      setMaxPrice(750);
    }
    setActiveNavDropdown(null);
    const shopEl = document.getElementById("shop");
    if (shopEl) {
      shopEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const filterByColorName = (keyword) => {
    resetAllFilters();
    setSearchQuery(keyword);
    const shopEl = document.getElementById("shop");
    if (shopEl) {
      shopEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Product Details Modal Navigation State
  const currentModalIndex = activeModal ? shown.findIndex((p) => p.id === activeModal.id) : -1;
  const prevProduct = currentModalIndex > 0 ? shown[currentModalIndex - 1] : null;
  const nextProduct = currentModalIndex >= 0 && currentModalIndex < shown.length - 1 ? shown[currentModalIndex + 1] : null;

  // Keyboard navigation for modal details (ArrowLeft, ArrowRight, Escape)
  useEffect(() => {
    if (!activeModal) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setActiveModal(null);
      if (e.key === "ArrowLeft" && prevProduct) setActiveModal(prevProduct);
      if (e.key === "ArrowRight" && nextProduct) setActiveModal(nextProduct);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModal, prevProduct, nextProduct]);

  const lines = useMemo(
    () => products.filter((p) => bag[p.id]).map((p) => ({ ...p, qty: bag[p.id] })),
    [bag, products]
  );
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);

  const add = (id) => {
    setBag((b) => ({ ...b, [id]: (b[id] || 0) + 1 }));
    openBag();
  };

  const change = (id, d) =>
    setBag((b) => {
      const q = (b[id] || 0) + d;
      const n = { ...b };
      if (q <= 0) delete n[id];
      else n[id] = q;
      return n;
    });

  const openAuth = (mode = "login", prefillEmail = "") => {
    setAuthMode(mode);
    setAuthPrefillEmail(prefillEmail);
    setAuthOpen(true);
    navigate(mode === "register" ? "/register" : "/login");
  };

  const closeAuth = () => {
    setAuthOpen(false);
    setAuthPrefillEmail("");
    const p = window.location.pathname.replace(/\/$/, "");
    if (p === "/login" || p === "/register") {
      if (view === "admin") {
        navigate("/admin");
      } else if (view === "orders") {
        navigate("/account/order");
      } else if (view === "buyer") {
        navigate("/account", false, { view: "buyer" });
      } else {
        goToStorefront();
      }
    }
  };

  const handleLoginSuccess = (user, token) => {
    const safeUser = sanitizeUser(user);
    setCurrentUser(safeUser);
    if (token) {
      setAuthSession(token, safeUser);
    }
    setAuthOpen(false);
    setAuthPrefillEmail("");

    // URL changes automatically based on role:
    if (safeUser.role === "admin") {
      setView("admin");
      navigate("/admin");
    } else {
      setView("buyer");
      navigate("/account", false, { view: "buyer" });
    }
  };

  const handleLogout = () => {
    setLogoutConfirmOpen(true);
  };

  const confirmLogout = () => {
    setLogoutConfirmOpen(false);
    setCurrentUser(null);
    setOrders([]);
    clearAuthSession();
    setView("store");
    navigate("/", false, { view: "store" });
  };

  const handleOpenAdmin = (tab = "overview") => {
    if (!currentUser || currentUser.role !== "admin") {
      openAuth("login");
      return;
    }
    setAdminTab(tab);
    setView("admin");
    navigate(tab === "overview" ? "/admin" : `/admin/${tab}`);
  };

  const handleOpenBuyer = () => {
    if (!currentUser) {
      openAuth("login");
    } else {
      setView("buyer");
      navigate("/account", false, { view: "buyer" });
    }
  };

  const orderLink = () => {
    const customerInfo = currentUser
      ? `\nCustomer: ${currentUser.name} (${currentUser.businessName || "Buyer"}) - Phone: ${currentUser.phone || "N/A"}`
      : "";
    const text =
      `Hello ${shopInfo.name},\nI would like to place an order from your website:${customerInfo}\n\n` +
      lines.map((l) => `• [${l.code}] ${l.name} (${l.cut}) - ${l.qty} pcs @ ${inr(l.price)}`).join("\n") +
      `\n\nTotal Order Value: ${inr(total)}\nPlease confirm availability and delivery.`;
    return `https://wa.me/${shopInfo.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const submitBagOrderToApi = async (notesText = "Order placed from online bag") => {
    if (lines.length === 0) return null;
    const payload = {
      items: lines.map((l) => ({
        product: l._id || l.id,
        code: l.code,
        name: l.name,
        qty: l.qty,
        price: l.price,
        color: l.color || "",
        fabric: l.fabric || "",
        cut: l.cut || "2.25m",
        image: l.image || "/images/1.jpeg",
      })),
      payment: "COD / Pending Verification",
      notes: notesText,
    };
    const created = await api.createOrder(payload);
    setOrders((prev) => [created, ...prev]);
    return created;
  };

  const handlePlaceOrder = async () => {
    if (lines.length === 0) return;
    setOrderPlaceError("");

    if (!currentUser || !getAuthToken()) {
      setOrderPlaceError("Please sign in to place your order.");
      setOpen(false);
      openAuth("login");
      return;
    }

    setPlacingOrder(true);
    try {
      await submitBagOrderToApi("Order placed via online checkout");
      setBag({});
      setOpen(false);
      setView("orders");
      navigate("/account/order");
    } catch (err) {
      setOrderPlaceError(err.message || "Could not place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  const recordBagOrder = () => {
    if (lines.length === 0 || !currentUser || !getAuthToken()) return;
    submitBagOrderToApi("Order inquiry placed via WhatsApp").catch(() => { });
  };

  const itemWhatsAppLink = (p) => {
    const customerInfo = currentUser ? ` My name is ${currentUser.name}.` : "";
    const text = `Hello ${shopInfo.name}, I am interested in [${p.code}] ${p.name} (${p.fabric}, ${p.cut}) at ${inr(p.price)}.${customerInfo} Please share wholesale/retail details.`;
    return `https://wa.me/${shopInfo.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const renderBagDrawer = () => (
    <>
      {open && <div className="scrim" onClick={closeBag} />}
      <aside className={open ? "drawer open" : "drawer"} aria-hidden={!open}>


        {/* Drawer Header */}
        <div className="drawer-header-luxury">
          <div className="dhead-top-row">
            <span className="dhead-brand-tag">AMARDEEP · SURAT TEXTILE ATELIER</span>
            <button className="dhead-close-btn" onClick={closeBag} aria-label="Close bag">
              <IconClose size={16} />
            </button>
          </div>
          <div className="dhead-title-row">
            <h2 className="dhead-title">
              <span>Your Dupatta Bag</span>
              <span className="dhead-count-badge">{count} {count === 1 ? "Item" : "Items"}</span>
            </h2>
          </div>
        </div>

        {/* Top Ribbon */}
        <div className="dhead-ribbon">
          <IconTruck size={14} color="#C8963E" />
          <span>Surat Dispatch: <b>Free Delivery across India on orders</b></span>
        </div>

        {/* Drawer Body */}
        {lines.length === 0 ? (
          <div className="bag-empty-luxury">
            <div className="bag-empty-ring">
              <IconBag size={40} color="#C8963E" strokeWidth={1.5} />
            </div>
            <h3 className="bag-empty-h3">Your Dupatta Bag is Empty</h3>
            <p className="bag-empty-copy">
              Explore our handcrafted Surat weaves — pure mulmul cottons, Najmin sequence drapes, and bridal tissue dupattas.
            </p>

            <div className="bag-empty-perks">
              <div className="bag-empty-perk-item">
                <IconCheck size={14} color="#059669" />
                <span>Direct Surat Mill Wholesale Catalog Rates</span>
              </div>
              <div className="bag-empty-perk-item">
                <IconCheck size={14} color="#059669" />
                <span>Free Express Dispatch Across India</span>
              </div>
              <div className="bag-empty-perk-item">
                <IconCheck size={14} color="#059669" />
                <span>Real-Time WhatsApp Order Confirmation</span>
              </div>
            </div>

            <button
              type="button"
              className="bag-empty-cta-btn"
              onClick={() => {
                setOpen(false);
                if (view !== "store") {
                  goToStorefront();
                } else {
                  closeBag();
                }
                const shopEl = document.getElementById("shop");
                if (shopEl) {
                  shopEl.scrollIntoView({ behavior: "smooth" });
                }
              }}
            >
              <span>Explore Dupattas Now</span>
              <span>→</span>
            </button>
          </div>
        ) : (
          <>
            <div className="bag-content-scrollable">
              {lines.map((l) => (
                <div key={l.id} className="bag-item-card">
                  <img
                    src={l.image || "/images/1.jpeg"}
                    alt={l.name}
                    className="bag-item-img"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/images/1.jpeg";
                    }}
                  />
                  <div className="bag-item-info">
                    <div className="bag-item-top">
                      <span className="bag-item-code">[{l.code}]</span>
                      <span className="bag-item-title">{l.name}</span>
                    </div>
                    <div className="bag-item-sub">
                      {l.cut} · {l.fabric}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span className="bag-item-price">{inr(l.price)} each</span>
                      <div className="bag-item-stepper">
                        <button
                          type="button"
                          className="bag-stepper-btn"
                          onClick={() => change(l.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="bag-stepper-val">{l.qty}</span>
                        <button
                          type="button"
                          className="bag-stepper-btn"
                          onClick={() => change(l.id, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="bag-item-remove-btn"
                    onClick={() => change(l.id, -l.qty)}
                    title="Remove item"
                  >
                    <IconClose size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="bag-drawer-bottom">
              <div className="bag-calc-row">
                <span>Items ({count}):</span>
                <span>{inr(total)}</span>
              </div>
              <div className="bag-calc-row">
                <span>Express Courier Dispatch:</span>
                <span style={{ color: "#059669", fontWeight: 700 }}>FREE</span>
              </div>
              <div className="bag-calc-row total-row">
                <span>Total Amount:</span>
                <b>{inr(total)}</b>
              </div>

              {orderPlaceError && (
                <div
                  role="alert"
                  style={{
                    background: "#FEF2F2",
                    border: "1px solid #FECACA",
                    color: "#991B1B",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    marginBottom: "10px",
                  }}
                >
                  {orderPlaceError}
                </div>
              )}

              <button
                type="button"
                className="bag-empty-cta-btn"
                style={{ width: "100%", marginBottom: "8px", justifyContent: "center" }}
                onClick={handlePlaceOrder}
                disabled={placingOrder}
              >
                <IconPackage size={16} color="#FFFFFF" />
                <span>
                  {placingOrder
                    ? "Placing Order..."
                    : currentUser
                      ? `Place Order (${count} ${count === 1 ? "item" : "items"})`
                      : `Sign In & Place Order (${count})`}
                </span>
              </button>

              <a
                className="bag-whatsapp-checkout-btn"
                href={orderLink()}
                onClick={recordBagOrder}
                target="_blank"
                rel="noreferrer"
              >
                <IconWhatsApp size={18} color="#FFFFFF" />
                <span>Order via WhatsApp ({count} items)</span>
              </a>

              <span className="bag-secondary-link" onClick={closeBag}>
                Continue Browsing Catalog
              </span>
            </div>
          </>
        )}
      </aside>
    </>
  );

  // Reusable Sign Out Confirmation Popup
  const renderLogoutConfirmModal = () => {
    if (!logoutConfirmOpen) return null;
    return (
      <div
        className="logout-confirm-backdrop"
        onClick={() => setLogoutConfirmOpen(false)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-confirm-title"
      >
        <div className="logout-confirm-card" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="logout-confirm-close"
            onClick={() => setLogoutConfirmOpen(false)}
            aria-label="Close"
          >
            <IconClose size={16} color="#57534E" />
          </button>

          <div className="logout-confirm-icon">
            <IconLogout size={24} color="#991B1B" />
          </div>

          <h3 id="logout-confirm-title" className="logout-confirm-title">
            Sign Out of Account?
          </h3>
          <p className="logout-confirm-desc">
            Are you sure you want to sign out
            {currentUser?.name ? (
              <> of <b>{currentUser.name}</b>&apos;s account</>
            ) : (
              ""
            )}
            ? You can sign back in anytime to track your orders and access wholesale rates.
          </p>

          <div className="logout-confirm-actions">
            <button
              type="button"
              className="logout-btn-cancel"
              onClick={() => setLogoutConfirmOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="logout-btn-confirm"
              onClick={confirmLogout}
            >
              <IconLogout size={15} color="#FFFFFF" />
              <span>Yes, Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // If viewing admin dashboard
  if (view === "admin") {
    return (
      <Suspense fallback={<RouteFallback />}>
        <AdminDashboard
          products={products}
          setProducts={setProducts}
          productsLoading={productsLoading}
          productsError={productsError}
          onRefreshProducts={fetchProducts}
          shopInfo={shopInfo}
          setShopInfo={setShopInfo}
          onClose={() => {
            setView("store");
            navigate("/");
          }}
          initialProducts={INITIAL_PRODUCTS}
          initialTab={adminTab}
          navigate={navigate}
          onTabChange={(tab) => {
            setAdminTab(tab);
            const currentPath = (window.location.pathname || "").replace(/\/$/, "");
            if (
              currentPath === "/admin/products/new" ||
              currentPath === "/admin/products/add" ||
              currentPath.startsWith("/admin/products/edit")
            ) {
              return;
            }
            if (tab === "overview") {
              navigate("/admin");
            } else {
              navigate(`/admin/${tab}`);
            }
          }}
        />
      </Suspense>
    );
  }

  // If viewing dedicated Customer Orders & Tracking view
  if (view === "orders") {
    return (
      <>
        <Suspense fallback={<RouteFallback />}>
          <CustomerOrders
            currentUser={currentUser}
            orders={orders}
            loading={ordersLoading}
            error={ordersError}
            onRetry={fetchMyOrders}
            shopInfo={shopInfo}
            bagCount={count}
            onOpenBag={openBag}
            onBackToStore={() => goToStorefront()}
            onLogout={handleLogout}
            onOpenAuth={openAuth}
            onOpenAdmin={handleOpenAdmin}
            inr={inr}
          />
        </Suspense>

        {/* Bag Drawer */}
        {renderBagDrawer()}

        {/* Sign Out Confirmation Popup */}
        {renderLogoutConfirmModal()}

        {/* Auth Modal */}
        {authOpen && (
          <Suspense fallback={null}>
            <AuthModal
              isOpen={authOpen}
              onClose={closeAuth}
              onLoginSuccess={handleLoginSuccess}
              defaultMode={authMode}
              prefillEmail={authPrefillEmail}
              onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
            />
          </Suspense>
        )}
      </>
    );
  }

  // If viewing dedicated wholesale Buyer view
  if (view === "buyer") {
    return (
      <>
        <Suspense fallback={<RouteFallback />}>
          <BuyerView
            currentUser={currentUser}
            shopInfo={shopInfo}
            orders={orders}
            ordersLoading={ordersLoading}
            ordersError={ordersError}
            onRetryOrders={fetchMyOrders}
            bagCount={count}
            bagTotal={total}
            onOpenBag={openBag}
            onOpenOrders={() => {
              setView("orders");
              navigate("/account/order");
            }}
            onBackToStore={() => goToStorefront()}
            onLogout={handleLogout}
            onOpenAdmin={handleOpenAdmin}
            inr={inr}
          />
        </Suspense>

        {/* Bag Drawer */}
        {renderBagDrawer()}

        {/* Sign Out Confirmation Popup */}
        {renderLogoutConfirmModal()}

        {/* Auth Modal */}
        {authOpen && (
          <Suspense fallback={null}>
            <AuthModal
              isOpen={authOpen}
              onClose={closeAuth}
              onLoginSuccess={handleLoginSuccess}
              defaultMode={authMode}
              prefillEmail={authPrefillEmail}
              onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
            />
          </Suspense>
        )}
      </>
    );
  }

  // If viewing dedicated Product Page
  if (view === "product" && (selectedProduct || selectedProductId)) {
    return (
      <>
        <Suspense fallback={<RouteFallback />}>
          <ProductPage
            product={selectedProduct}
            productId={selectedProductId || selectedProduct?._id || selectedProduct?.id}
            products={products}
            shopInfo={shopInfo}
            onBack={closeProductPage}
            onSelectProduct={(p) => openProductPage(p)}
            onAddToCart={(id, q = 1) => {
              setBag((b) => ({ ...b, [id]: (b[id] || 0) + q }));
              openBag();
            }}
            currentUser={currentUser}
            inr={inr}
            onOpenBag={openBag}
            bagCount={count}
            bagTotal={total}
            onOpenAuth={openAuth}
            onOpenAdmin={handleOpenAdmin}
          />
        </Suspense>

        {/* Bag Drawer */}
        {renderBagDrawer()}

        {/* Sign Out Confirmation Popup */}
        {renderLogoutConfirmModal()}

        {/* Auth Modal (Login / Register) */}
        {authOpen && (
          <Suspense fallback={null}>
            <AuthModal
              isOpen={authOpen}
              onClose={closeAuth}
              onLoginSuccess={handleLoginSuccess}
              defaultMode={authMode}
              prefillEmail={authPrefillEmail}
              onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
            />
          </Suspense>
        )}
      </>
    );
  }

  return (
    <div className="app">

      {/* Top Announcement Bar */}
      <div className="video-announcement-bar">
        <div className="announcement-center">
          <span>Free express dispatch across India on wholesale orders · Cash on delivery available</span>
        </div>
      </div>

      {/* Main Header (Dupattastic 2-Tier Architecture) */}
      <header className="video-header">
        {/* Tier 1: Brand & Utilities Row */}
        <div className="header-top-row editorial-nav-bar">
          {/* Left: Collections & Search */}
          <div className="header-left-actions">
            <button
              type="button"
              className="editorial-nav-text-btn"
              onClick={openMenuDrawer}
              aria-label="Open Navigation Menu"
            >
              <IconMenu size={17} color="#1C1917" />
              <span>HOME</span>
            </button>
            <button
              type="button"
              className={`editorial-nav-text-btn ${searchOpen ? "active" : ""}`}
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Toggle Search Bar"
            >
              <IconSearch size={16} color="#1C1917" />
              <span>SEARCH</span>
            </button>
            {currentUser && currentUser.role !== "admin" && (
              <button
                type="button"
                className={`editorial-nav-text-btn ${view === "orders" ? "active" : ""}`}
                onClick={() => {
                  setView("orders");
                  navigate("/account/order");
                }}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                title="Track My Orders"
              >
                <IconPackage size={16} color="#1C1917" />
                <span>MY ORDERS</span>
              </button>
            )}
          </div>

          {/* Center: Amardeep Brand Logo */}
          <div className="header-center-brand">
            <a
              href="/"
              className="editorial-brand-center-link"
              onClick={(e) => {
                e.preventDefault();
                setSelectedProduct(null);
                setCat("All");
                setStyleFilter("All");
                setPricePreset("All");
                setSearchQuery("");
                goToStorefront(true);
              }}
              title="Amardeep Dupatta House - Home"
            >
              <img
                src="/logo.jpg"
                alt="Amardeep Dupatta House"
                className="editorial-nav-logo-img"
              />
            </a>
          </div>

          {/* Right Actions: Wishlist, Bag, Account */}
          <div className="header-right-actions">
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => {
                const shopEl = document.getElementById("shop");
                if (shopEl) shopEl.scrollIntoView({ behavior: "smooth" });
              }}
              title={`Wishlist (${wishlist.length})`}
              aria-label="Wishlist"
            >
              <IconHeart size={20} color="#1E293B" fill={wishlist.length > 0 ? "#E11D48" : "none"} />
              {wishlist.length > 0 && <span className="header-badge-count">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="header-icon-btn"
              onClick={openBag}
              aria-label="Open Shopping Bag"
              title={`Bag (${count} items)`}
            >
              <IconBag size={20} color="#1E293B" />
              <span className="header-badge-count">{count}</span>
            </button>

            {currentUser ? (
              <div className="user-account-dropdown-wrap">
                <button
                  type="button"
                  className="header-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveNavDropdown(activeNavDropdown === "account" ? null : "account");
                  }}
                  title={currentUser.name}
                  aria-label="Account Menu"
                >
                  <IconUser size={20} color="#1E293B" />
                </button>

                {activeNavDropdown === "account" && (
                  <div className="dropdown-menu user-dropdown-menu">
                    <button
                      type="button"
                      className="dropdown-menu-header user-menu-header user-menu-header-clickable"
                      onClick={() => {
                        setActiveNavDropdown(null);
                        if (currentUser.role === "admin") {
                          handleOpenAdmin();
                        } else {
                          handleOpenBuyer();
                        }
                      }}
                      title={currentUser.role === "admin" ? "Open Admin Dashboard" : "Open My Account Portal"}
                    >
                      <div className="user-header-avatar" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {currentUser.role === "admin" ? <IconCrown size={22} color="#C8963E" /> : <IconUser size={22} color="#C8963E" />}
                      </div>
                      <div className="user-header-text">
                        <div className="user-header-name-row">
                          <span className="user-header-name">{currentUser.name}</span>
                          <span className="user-header-role-badge">
                            {currentUser.role === "admin" ? "Admin" : "Verified Buyer"}
                          </span>
                        </div>
                        <span className="user-header-email">
                          {currentUser.email || currentUser.phone}
                        </span>
                      </div>
                    </button>

                    {currentUser.businessName && (
                      <div className="dropdown-item non-clickable firm-badge-item">
                        <span className="dropdown-icon"><IconBoutique size={18} color="#C8963E" /></span>
                        <div className="dropdown-text">
                          <b>{currentUser.businessName}</b>
                          <small>Registered Wholesale Firm</small>
                        </div>
                      </div>
                    )}

                    {currentUser.role !== "admin" && (
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => {
                          setView("orders");
                          navigate("/account/order");
                          setActiveNavDropdown(null);
                        }}
                      >
                        <span className="dropdown-icon"><IconPackage size={18} color="#C8963E" /></span>
                        <div className="dropdown-text">
                          <b>My Orders</b>
                          <small>Track live shipments & status</small>
                        </div>
                      </button>
                    )}

                    {currentUser.role === "admin" && (
                      <button
                        type="button"
                        className="dropdown-item highlight"
                        onClick={() => {
                          handleOpenAdmin();
                          setActiveNavDropdown(null);
                        }}
                      >
                        <span className="dropdown-icon"><IconCrown size={18} color="#C8963E" /></span>
                        <div className="dropdown-text">
                          <b>Admin Dashboard</b>
                          <small>Catalog, stock & wholesale orders</small>
                        </div>
                      </button>
                    )}

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      className="dropdown-item danger"
                      onClick={() => {
                        handleLogout();
                        setActiveNavDropdown(null);
                      }}
                    >
                      <span className="dropdown-icon"><IconLogout size={18} color="#dc2626" /></span>
                      <div className="dropdown-text">
                        <b>Sign Out</b>
                        <small>Securely log out of account</small>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="header-icon-btn user-btn"
                onClick={() => openAuth("login")}
                title="Login / Register"
                aria-label="User Account Login"
              >
                <IconUser size={20} color="#1E293B" />
              </button>
            )}
          </div>
        </div>

        {/* Expandable Search Slide Bar */}
        {searchOpen && (
          <div className="header-search-slide-bar">
            <div className="header-search-slide-inner">
              <IconSearch size={18} color="#64748B" />
              <input
                type="text"
                placeholder="Search dupattas by name, fabric, weave, occasion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              {searchQuery && (
                <button type="button" className="clear-search-btn" onClick={() => setSearchQuery("")} aria-label="Clear search">
                  <IconClose size={14} />
                </button>
              )}
              <button
                type="button"
                className="search-close-btn"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <IconClose size={16} /> <span>Close</span>
              </button>
            </div>
          </div>
        )}

        {/* Slide-out Menu Drawer */}
        {menuOpen && <div className="menu-scrim" onClick={closeMenuDrawer} />}
        <aside className={`menu-drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
          <div className="menu-drawer-header">
            <span className="menu-drawer-title">Collections & Catalog</span>
            <button type="button" className="menu-drawer-close" onClick={closeMenuDrawer} aria-label="Close menu">
              <IconClose size={18} />
            </button>
          </div>
          <div className="menu-drawer-body">
            <div className="menu-drawer-search">
              <IconSearch size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Search catalog & fabrics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Section 1: Signature Weaves & Occasions */}
            <div className="menu-drawer-links">
              {/* SALE button (Top) */}
              {ETHNIC_MEDALLIONS.filter((item) => item.isSale).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="menu-category-link sale-link"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid rgba(225, 29, 72, 0.18)",
                    background: "rgba(255, 228, 230, 0.4)",
                    marginBottom: "8px",
                    transition: "all 0.2s ease",
                  }}
                  onClick={() => {
                    closeMenuDrawer();
                    handleMedallionClick(item);
                  }}
                >
                  <span style={{ fontWeight: 700, color: "#E11D48", letterSpacing: "0.5px" }}>
                    FESTIVE SALE
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span className="menu-sale-badge" style={{ borderRadius: "12px", padding: "2px 8px" }}>UP TO 40% OFF</span>
                    <span className="menu-arrow" style={{ color: "#E11D48" }}>→</span>
                  </div>
                </button>
              ))}

              {/* All Dupattas (Below Festive Sale) */}
              <button
                type="button"
                className="menu-category-link"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #E2E8F0",
                  background: "#F8FAFC",
                  marginBottom: "12px",
                  transition: "all 0.2s ease",
                  cursor: "pointer",
                  width: "100%",
                }}
                onClick={(e) => {
                  e.preventDefault();
                  resetAllFilters();
                  setMenuOpen(false);
                  navigate("/all-dupattas");
                  const shopEl = document.getElementById("shop");
                  if (shopEl) {
                    shopEl.scrollIntoView({ behavior: "smooth" });
                  } else {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
              >
                <span style={{ fontWeight: 700, color: "#000000", letterSpacing: "0.3px" }}>All Dupattas (Complete Catalog)</span>
                <span className="menu-arrow" style={{ color: "#000000" }}>→</span>
              </button>

              {/* Luxury Accordion Wrapper for Collections, Fabrics, and Styles */}
              <div className="menu-accordion-wrapper">
                {/* 1. COLLECTIONS ACCORDION */}
                <div className={`menu-accordion-card ${drawerCollectionOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="menu-accordion-btn"
                    onClick={() => setDrawerCollectionOpen((prev) => !prev)}
                    aria-expanded={drawerCollectionOpen}
                  >
                    <span className="menu-accordion-title">COLLECTIONS</span>
                    <div className="menu-accordion-meta">
                      <span className="menu-accordion-badge">7 Weaves</span>
                      <span className="menu-accordion-chevron">
                        <IconChevronDown size={14} />
                      </span>
                    </div>
                  </button>

                  {drawerCollectionOpen && (
                    <div className="menu-accordion-list">
                      {ETHNIC_MEDALLIONS.filter((item) => !item.isSale && !item.hiddenInArches).map((item) => {
                        const isActive = view === "collection" && activeCollectionId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`menu-accordion-subitem ${isActive ? "active" : ""}`}
                            onClick={() => {
                              closeMenuDrawer();
                              handleMedallionClick(item);
                            }}
                          >
                            <div className="menu-subitem-info">
                              <span className="menu-subitem-title">{item.name}</span>
                            </div>
                            <span className="menu-subitem-arrow">→</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 2. MATERIAL & FABRICS ACCORDION */}
                <div className={`menu-accordion-card ${drawerFabricsOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="menu-accordion-btn"
                    onClick={() => setDrawerFabricsOpen((prev) => !prev)}
                    aria-expanded={drawerFabricsOpen}
                  >
                    <span className="menu-accordion-title">MATERIAL & FABRICS</span>
                    <div className="menu-accordion-meta">
                      <span className="menu-accordion-badge">4 Fabrics</span>
                      <span className="menu-accordion-chevron">
                        <IconChevronDown size={14} />
                      </span>
                    </div>
                  </button>

                  {drawerFabricsOpen && (
                    <div className="menu-accordion-list">
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && (activeCollectionId === "chiffon" || activeCollectionId === "najmin") ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("chiffon");
                          navigate("/collection/chiffon");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Najmin Chiffon</span>
                          <span className="menu-subitem-tag">Sequence & Zari Work</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "chinon" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("chinon");
                          navigate("/collection/chinon");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Chinon Silk</span>
                          <span className="menu-subitem-tag">Designer Lace & Borders</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "cotton" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("cotton");
                          navigate("/collection/cotton");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Pure Cotton & Mulmul</span>
                          <span className="menu-subitem-tag">Breathable Weaves</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "kota" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("kota");
                          navigate("/collection/kota");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Kota Doria</span>
                          <span className="menu-subitem-tag">Airy Woven Checks</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 3. WORK & CRAFT STYLES ACCORDION */}
                <div className={`menu-accordion-card ${drawerStylesOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="menu-accordion-btn"
                    onClick={() => setDrawerStylesOpen((prev) => !prev)}
                    aria-expanded={drawerStylesOpen}
                  >
                    <span className="menu-accordion-title">WORK & CRAFT STYLES</span>
                    <div className="menu-accordion-meta">
                      <span className="menu-accordion-badge">5 Styles</span>
                      <span className="menu-accordion-chevron">
                        <IconChevronDown size={14} />
                      </span>
                    </div>
                  </button>

                  {drawerStylesOpen && (
                    <div className="menu-accordion-list">
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "sequence" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("sequence");
                          navigate("/collection/sequence");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Sequence & Stone Work</span>
                          <span className="menu-subitem-tag">Glittering Festive Borders</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "gota" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("gota");
                          navigate("/collection/gota");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Gota Patti & Arco</span>
                          <span className="menu-subitem-tag">Gold Ribbon Work</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "zari" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("zari");
                          navigate("/collection/zari");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Zari Butta & Floral</span>
                          <span className="menu-subitem-tag">Royal Gold Thread</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "bandhani-craft" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("bandhani-craft");
                          navigate("/collection/bandhani-ombre");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Bandhini & Ombre</span>
                          <span className="menu-subitem-tag">Tie & Dye Artisanal Prints</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                      <button
                        type="button"
                        className={`menu-accordion-subitem ${view === "collection" && activeCollectionId === "kalamkari" ? "active" : ""}`}
                        onClick={(e) => {
                          e.preventDefault();
                          closeMenuDrawer();
                          resetAllFilters();
                          setView("collection");
                          setActiveCollectionId("kalamkari");
                          navigate("/collection/kalamkari");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="menu-subitem-info">
                          <span className="menu-subitem-title">Kalamkari & Hand-block</span>
                          <span className="menu-subitem-tag">Heritage Block Print</span>
                        </div>
                        <span className="menu-subitem-arrow">→</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section 4: Surat Atelier */}
            <div className="menu-drawer-links">
              <div className="menu-drawer-section-title">SURAT ATELIER</div>
              <button
                type="button"
                className="menu-category-link"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/weaving-process");
                }}
              >
                <span>Our Weaving Process</span>
                <span className="menu-arrow">→</span>
              </button>
              <button
                type="button"
                className="menu-category-link"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/reviews");
                }}
              >
                <span>Customer Reviews</span>
                <span className="menu-arrow">→</span>
              </button>
              <button
                type="button"
                className="menu-category-link"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/showroom");
                }}
              >
                <span>Surat Showroom</span>
                <span className="menu-arrow">→</span>
              </button>
            </div>

            <div className="menu-drawer-footer">
              {currentUser && currentUser.role !== "admin" && (
                <button
                  type="button"
                  className="menu-footer-link"
                  style={{ marginBottom: "8px", background: "#FDF4E6", borderColor: "#F6D8A8" }}
                  onClick={() => {
                    closeMenuDrawer();
                    setView("orders");
                    navigate("/account/order");
                  }}
                >
                  <IconPackage size={16} color="#7A1C2E" />
                  <span style={{ color: "#7A1C2E", fontWeight: 700 }}>My Orders & Tracking</span>
                </button>
              )}
              <button
                type="button"
                className="menu-footer-link"
                onClick={() => {
                  closeMenuDrawer();
                  handleOpenBuyer();
                }}
              >
                <IconUser size={16} color="#C8963E" />
                <span>Wholesale Buyer Portal</span>
              </button>
              <div className="menu-showroom-contact">
                <b>Amardeep Dupatta House</b>
                <p>Kashi Market, Surat · WhatsApp: +91 86963 86967</p>
              </div>
            </div>
          </div>
        </aside>
      </header>

      {/* View-Specific Hero or Collection Header */}
      {view === "store" && (
        <section className="editorial-hero-fullscreen" aria-label="Signature Dupatta Collection">
          <div className="editorial-hero-inner">
            {/* Left/Editorial Content Column */}
            <div className="editorial-hero-text-side">
              <span className="editorial-hero-badge">SURAT TEXTILE ATELIER · EST. 2005</span>
              <h1 className="editorial-hero-h1">
                Dupattas & Drapes That Breathe
              </h1>
              <p className="editorial-hero-subcopy">
                Handcrafted pure mulmul cottons, featherlight tissue silks, Najmin & artisan Surat weaves for celebratory heirlooms.
              </p>
              <div className="editorial-hero-btn-wrap">
                <button
                  type="button"
                  className="editorial-hero-primary-btn"
                  onClick={() => {
                    const shopEl = document.getElementById("shop");
                    if (shopEl) shopEl.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  EXPLORE DUPATTAS
                </button>
              </div>
            </div>

            {/* Right/Hero Photo Column (hero-dupatta.jpg) */}
            <div className="editorial-hero-image-side">
              <div className="editorial-hero-portrait-frame">
                <img
                  src="/images/hero-dupatta.jpg"
                  alt="Amardeep Signature Dupatta Drape"
                  className="editorial-hero-main-photo"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "collection" && activeCollection && (
        <section className="sadala-collection-header">
          <div className="collection-header-inner">
            <div className="collection-breadcrumb-bar">
              <button
                type="button"
                className="breadcrumb-link"
                onClick={() => {
                  setSelectedProduct(null);
                  goToStorefront(true);
                }}
              >
                Home
              </button>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-muted">Collections</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-curr">{activeCollection.title}</span>
            </div>
            <h1 className="sadala-collection-title">
              {activeCollection.title}
            </h1>
            <p className="sadala-collection-desc">
              {activeCollection.description}
            </p>
          </div>
        </section>
      )}

      {/* Scalloped Circular Category Medallions Row (Shown at top on main storefront) */}
      {!isCollectionActive && (
        <section className="editorial-arches-section" aria-label="Signature Collections">
          <div className="editorial-section-header">
            <span className="editorial-eyebrow-label">CURATED SILHOUETTES</span>
            <h2 className="editorial-heading-40">Signature Collections</h2>
            <div className="editorial-divider-knot-row">
              <span className="knot-hairline" />
              <svg className="knot-svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                <polygon points="12,2 22,12 12,22 2,12" stroke="#C5A059" strokeWidth="1.5" fill="#FAF8F5" />
                <circle cx="12" cy="12" r="2.5" fill="#C5A059" />
              </svg>
              <span className="knot-hairline" />
            </div>
          </div>

          <div className="editorial-arches-scroll-grid">
            {ETHNIC_MEDALLIONS.filter((item) => !item.hiddenInArches).map((item) => {
              const isItemActive =
                (view === "collection" && activeCollectionId === item.id) ||
                (view === "store" && item.isSale && saleOnly);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`arch-item-card ${isItemActive ? "active" : ""}`}
                  onClick={() => handleMedallionClick(item)}
                  title={item.isSale ? "View Sale Dupattas" : `Explore ${item.name}`}
                >
                  <div className="arch-tall-frame">
                    {item.isSale ? (
                      <div className="arch-sale-content">
                        <span className="arch-sale-eyebrow">FESTIVE</span>
                        <span className="arch-sale-big">SALE</span>
                        <span className="arch-sale-percent">UP TO 40% OFF</span>
                      </div>
                    ) : (
                      <img src={item.image} alt={item.name} className="arch-photo" loading="lazy" decoding="async" />
                    )}
                  </div>
                  <span className="arch-label-cormorant">{item.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Full-Width Editorial Weaving Story Band */}
      {view === "store" && (
        <section className="editorial-story-band" aria-label="Surat Craftsmanship">
          <div className="story-band-layout">
            <div className="story-band-media">
              <img
                src="/images/banarasi-silk.jpg"
                alt="Banarasi Golden Zari Weaving"
                className="story-band-img"
                loading="lazy" decoding="async"
              />
            </div>
            <div className="story-band-info">
              <span className="story-band-eyebrow">THE SURAT WEAVING TRADITION</span>
              <h2 className="story-band-headline">Woven on Historic Looms, Finished by Hand</h2>
              <p className="story-band-paragraph">
                Every dupatta from Amardeep carries the living dignity of authentic Indian textile heritage. From pure zari borders to featherlight Najmin falls, each piece is woven for weddings, festivals, and heirloom wardrobes.
              </p>
              <div className="story-band-stats">
                <div className="story-stat-box">
                  <span className="stat-number">2005</span>
                  <span className="stat-sub">ESTABLISHED IN SURAT</span>
                </div>
                <div className="story-stat-box">
                  <span className="stat-number">500+</span>
                  <span className="stat-sub">BOUTIQUE CLIENTS</span>
                </div>
                <div className="story-stat-box">
                  <span className="stat-number">100%</span>
                  <span className="stat-sub">DIRECT MILL WEAVES</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Shop / Catalog */}
      <main id="shop" className="shop sadala-shop-container">
        {/* Sadala Catalog Top Controls Bar */}
        <div className="sadala-catalog-top-bar">
          <div className="catalog-bar-left">
            <button
              type="button"
              className={`filter-toggle-btn ${activeFiltersCount > 0 ? "has-filters" : ""}`}
              onClick={() => {
                setFilterDrawerOpen(!filterDrawerOpen);
                setSidebarVisible(!sidebarVisible);
              }}
              title="Toggle filter panel"
            >
              <span className="filter-btn-icon" style={{ display: "flex", alignItems: "center" }}>
                <IconFilter size={15} color="currentColor" />
              </span>
              <b>Filters</b>
              {activeFiltersCount > 0 && (
                <span className="filter-badge">{activeFiltersCount}</span>
              )}
            </button>

            {/* Grid Layout Switcher: 2, 3, 4 cols */}
            <div className="grid-switcher-group" title="Change grid layout">
              <button
                type="button"
                className={`grid-view-btn ${gridCols === 2 ? "active" : ""}`}
                onClick={() => setGridCols(2)}
                title="2 Columns View"
                aria-label="2 Columns View"
              >
                <IconGrid2 size={16} />
              </button>
              <button
                type="button"
                className={`grid-view-btn ${gridCols === 3 ? "active" : ""}`}
                onClick={() => setGridCols(3)}
                title="3 Columns View"
                aria-label="3 Columns View"
              >
                <IconGrid3 size={16} />
              </button>
              <button
                type="button"
                className={`grid-view-btn ${gridCols === 4 ? "active" : ""}`}
                onClick={() => setGridCols(4)}
                title="4 Columns View"
                aria-label="4 Columns View"
              >
                <IconGrid4 size={16} />
              </button>
            </div>
          </div>

          <div className="catalog-bar-center">
            <span className="catalog-results-count">
              Showing <b>{shown.length}</b> of <b>{products.length}</b> products
            </span>
          </div>

          <div className="catalog-bar-right">
            <div className="sort-wrapper">
              <span className="sort-label">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="styled-select-compact"
              >
                <option value="featured">Featured</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="discount">Highest Savings (%)</option>
                <option value="nameAsc">Alphabetical: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Pills Bar */}
        {activeFiltersCount > 0 && (
          <div className="active-filters-bar">
            <span className="active-filters-title">Active Filters:</span>
            {cat !== "All" && (
              <span className="filter-pill">
                Category: <b>{cat}</b>
                <button type="button" onClick={() => setCat("All")} aria-label="Remove category filter"><IconClose size={12} /></button>
              </span>
            )}
            {selectedFabrics.map((f) => (
              <span key={f} className="filter-pill">
                Fabric: <b>{f}</b>
                <button type="button" onClick={() => toggleFabric(f)} aria-label={`Remove fabric ${f}`}><IconClose size={12} /></button>
              </span>
            ))}
            {selectedWorks.map((w) => (
              <span key={w} className="filter-pill">
                Work: <b>{w}</b>
                <button type="button" onClick={() => toggleWork(w)} aria-label={`Remove work ${w}`}><IconClose size={12} /></button>
              </span>
            ))}
            {pricePreset !== "All" && (
              <span className="filter-pill">
                Price: <b>{pricePreset === "under400" ? "< ₹400" : pricePreset === "400to550" ? "₹400–₹550" : "> ₹550"}</b>
                <button type="button" onClick={() => setPricePreset("All")} aria-label="Remove price filter"><IconClose size={12} /></button>
              </span>
            )}
            {maxPrice < 750 && (
              <span className="filter-pill">
                Max Price: <b>₹{maxPrice}</b>
                <button type="button" onClick={() => setMaxPrice(750)} aria-label="Remove max price filter"><IconClose size={12} /></button>
              </span>
            )}
            {selectedOccasion !== "All" && (
              <span className="filter-pill">
                Occasion: <b>{selectedOccasion}</b>
                <button type="button" onClick={() => setSelectedOccasion("All")} aria-label="Remove occasion filter"><IconClose size={12} /></button>
              </span>
            )}
            {minDiscount > 0 && (
              <span className="filter-pill">
                Min <b>{minDiscount}% Off</b>
                <button type="button" onClick={() => setMinDiscount(0)} aria-label="Remove discount filter"><IconClose size={12} /></button>
              </span>
            )}
            {inStockOnly && (
              <span className="filter-pill">
                Availability: <b>In Stock Only</b>
                <button type="button" onClick={() => setInStockOnly(false)} aria-label="Remove in stock filter"><IconClose size={12} /></button>
              </span>
            )}
            {saleOnly && (
              <span className="filter-pill">
                Collection: <b>Sale ({shown.length})</b>
                <button type="button" onClick={() => setSaleOnly(false)} aria-label="Remove sale filter"><IconClose size={12} /></button>
              </span>
            )}
            {searchQuery.trim() && (
              <span className="filter-pill">
                Keyword: <b>"{searchQuery}"</b>
                <button type="button" onClick={() => setSearchQuery("")} aria-label="Remove keyword search"><IconClose size={12} /></button>
              </span>
            )}
            <button
              type="button"
              className="clear-all-pill-btn"
              onClick={resetAllFilters}
            >
              Clear All ({activeFiltersCount})
            </button>
          </div>
        )}

        {/* Mobile Scrim Backdrop for Filter Drawer */}
        {filterDrawerOpen && (
          <div
            className="filter-scrim"
            onClick={() => setFilterDrawerOpen(false)}
          />
        )}

        {/* 2-Column Shop Layout: Filter Sidebar + Products Column */}
        <div className="shop-layout">
          {/* Interactive Filter Sidebar / Mobile Drawer */}
          <aside className={`filter-sidebar ${filterDrawerOpen ? "drawer-open" : ""} ${!sidebarVisible ? "hidden-desktop" : ""}`}>
            <div className="filter-sidebar-header">
              <div className="filter-title-group">
                <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <IconFilter size={18} color="#C8963E" />
                  <span>Filter Catalog</span>
                </h3>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    className="sidebar-reset-btn"
                    onClick={resetAllFilters}
                  >
                    Reset All
                  </button>
                )}
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={() => setFilterDrawerOpen(false)}
                aria-label="Close filters"
              >
                <IconClose size={18} />
              </button>
            </div>

            {/* Filter Section: Availability (Sadala Culture Style) */}
            <div className="filter-section">
              <div className="filter-section-title">Availability</div>
              <div className="filter-options-list">
                <label className="filter-checkbox-label">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="custom-checkbox"
                  />
                  <span className="filter-checkbox-text">In Stock Only</span>
                  <span className="filter-count">({products.filter((p) => p.inStock !== false).length})</span>
                </label>
              </div>
            </div>

            {/* Filter Section: Fabric Type */}
            <div className="filter-section">
              <div className="filter-section-title">Fabric Material</div>
              <div className="filter-options-list">
                {[
                  { id: "Banarasi", label: "Banarasi Silk" },
                  { id: "Bandhani", label: "Jaipuri Bandhani" },
                  { id: "Najmin", label: "Najmin (Chiffon)" },
                  { id: "Chinon", label: "Chinon Silk" },
                  { id: "Cotton", label: "Pure Cotton & Mulmul" },
                  { id: "Chiffon", label: "Pure Chiffon" },
                  { id: "Kota", label: "Kota Doria" },
                  { id: "Phulkari", label: "Amritsari Phulkari" },
                  { id: "Net", label: "Designer Net" },
                ].map((item) => {
                  const checked = selectedFabrics.includes(item.id);
                  const countInCat = products.filter((p) => p.cat === item.id).length;
                  return (
                    <label key={item.id} className="filter-checkbox-label">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFabric(item.id)}
                        className="custom-checkbox"
                      />
                      <span className="filter-checkbox-text">{item.label}</span>
                      <span className="filter-count">({countInCat})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Filter Section: Price Range Slider & Presets */}
            <div className="filter-section">
              <div className="filter-section-title">
                <span>Wholesale Price</span>
                <span className="filter-val-badge">Up to ₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min="299"
                max="750"
                step="25"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="price-slider"
              />
              <div className="slider-limits">
                <span>₹299</span>
                <span>₹750</span>
              </div>
              <div className="price-preset-pills">
                {[
                  { id: "All", label: "All" },
                  { id: "under400", label: "< ₹400" },
                  { id: "400to550", label: "₹400–₹550" },
                  { id: "above550", label: "> ₹550" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-pill ${pricePreset === preset.id ? "active" : ""}`}
                    onClick={() => {
                      setPricePreset(preset.id);
                      if (preset.id === "under400") setMaxPrice(400);
                      else if (preset.id === "400to550") setMaxPrice(550);
                      else setMaxPrice(750);
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Section: Work & Embellishment */}
            <div className="filter-section">
              <div className="filter-section-title">Work & Embellishment</div>
              <div className="filter-options-list">
                {[
                  { id: "Sequence", label: "Sequence Embroidery" },
                  { id: "Gota", label: "Gota Patti Ribbon Work" },
                  { id: "Lace", label: "Lace Border & Jhallar" },
                  { id: "Stone", label: "Stone & Bundi Moti" },
                  { id: "Zari", label: "Gold Zari Butta" },
                  { id: "Arco", label: "Arco Scallop Border" },
                  { id: "Plain", label: "Plain & Ombre Drape" },
                ].map((item) => {
                  const checked = selectedWorks.includes(item.id);
                  const matchingCount = products.filter((p) =>
                    (p.name + " " + p.description).toLowerCase().includes(item.id.toLowerCase())
                  ).length;
                  return (
                    <label key={item.id} className="filter-checkbox-label">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleWork(item.id)}
                        className="custom-checkbox"
                      />
                      <span className="filter-checkbox-text">{item.label}</span>
                      <span className="filter-count">({matchingCount})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Filter Section: Occasion & Styling */}
            <div className="filter-section">
              <div className="filter-section-title">Occasion & Styling</div>
              <div className="filter-radio-list">
                {[
                  { id: "All", label: "All Occasions" },
                  { id: "bridal", label: "Wedding & Heavy Bridal" },
                  { id: "festive", label: "Festive & Boutique Wear" },
                  { id: "casual", label: "Daily & Everyday Wear" },
                ].map((item) => (
                  <label key={item.id} className="filter-radio-label">
                    <input
                      type="radio"
                      name="occasion"
                      checked={selectedOccasion === item.id}
                      onChange={() => setSelectedOccasion(item.id)}
                      className="custom-radio"
                    />
                    <span className="filter-radio-text">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filter Section: Minimum Discount */}
            <div className="filter-section">
              <div className="filter-section-title">Wholesale Discount</div>
              <div className="discount-pills">
                {[
                  { val: 0, label: "All" },
                  { val: 35, label: "35%+ Off" },
                  { val: 40, label: "40%+ Off" },
                ].map((d) => (
                  <button
                    key={d.val}
                    type="button"
                    className={`preset-pill ${minDiscount === d.val ? "active" : ""}`}
                    onClick={() => setMinDiscount(d.val)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Drawer Mobile Apply Button */}
            <div className="drawer-footer-action">
              <button
                type="button"
                className="cta wide"
                onClick={() => setFilterDrawerOpen(false)}
              >
                View {shown.length} Dupattas
              </button>
            </div>
          </aside>

          {/* Products Column */}
          <div className="products-column">
            {/* Product Grid / Loading / Error / Empty State */}
            {productsLoading ? (
              <div className="empty-results-box">
                <h3>Loading Dupatta Catalog...</h3>
                <p>Fetching the latest Surat weaves from the server.</p>
              </div>
            ) : productsError ? (
              <div className="empty-results-box">
                <h3>Could Not Load Products</h3>
                <p style={{ color: "#991B1B" }}>{productsError}</p>
                <button type="button" className="cta" onClick={fetchProducts}>
                  Retry
                </button>
              </div>
            ) : shown.length === 0 ? (
              <div className="empty-results-box">
                <span className="empty-icon" style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
                  <IconSearch size={36} color="#94a3b8" />
                </span>
                <h3>No Dupattas Match Selected Filters</h3>
                <p>Try clearing some filters, adjusting the price slider, or searching another term.</p>
                <button type="button" className="cta" onClick={resetAllFilters}>
                  Reset All Filters ({products.length} items)
                </button>
              </div>
            ) : (
              <div className={`editorial-product-grid grid-cols-${gridCols}`}>
                {shown.map((p, pIdx) => {
                  const isFeaturedRhythm = pIdx === 3 && shown.length >= 6;

                  if (isFeaturedRhythm) {
                    return (
                      <article key={p.id} className="editorial-rhythm-featured-card">
                        <div className="rhythm-media-side" onClick={() => openProductPage(p)}>
                          <img src={p.image} alt={p.name} className="rhythm-photo" loading="lazy" decoding="async" />
                          <span className="rhythm-badge">FEATURED ATELIER WEAVE</span>
                          <button
                            type="button"
                            className="editorial-card-wishlist"
                            onClick={(e) => toggleWishlist(p.id, e)}
                            title={wishlist.includes(p.id) ? "Remove from Wishlist" : "Save to Wishlist"}
                            aria-label="Wishlist toggle"
                          >
                            <IconHeart
                              size={18}
                              color={wishlist.includes(p.id) ? "#7A1C2E" : "#1C1917"}
                              fill={wishlist.includes(p.id) ? "#7A1C2E" : "none"}
                            />
                          </button>
                        </div>
                        <div className="rhythm-content-side">
                          <span className="rhythm-fabric">{p.fabric} · {p.cut}</span>
                          <h3 className="rhythm-title" onClick={() => openProductPage(p)}>{p.name}</h3>
                          <p className="rhythm-desc">
                            Direct Surat mill craftsmanship with delicate zari thread work, graceful drape, and heirloom colorfast richness.
                          </p>
                          <div className="editorial-price-line">
                            <span className="price-bold">{inr(p.price)}</span>
                            <span className="price-mrp-cut">{inr(p.mrp)}</span>
                            <span className="price-savings">{Math.round((1 - p.price / p.mrp) * 100)}% off</span>
                          </div>
                          <div className="rhythm-btn-row">
                            <button
                              type="button"
                              className="btn-rhythm-add"
                              onClick={() => add(p.id)}
                            >
                              <IconBag size={15} color="#fff" style={{ marginRight: 6 }} />
                              <span>Add to Bag ({inr(p.price)})</span>
                            </button>
                            <button
                              type="button"
                              className="btn-rhythm-details"
                              onClick={() => openProductPage(p)}
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article key={p.id} className="editorial-card-item">
                      <div className="editorial-media-frame" onClick={() => openProductPage(p)}>
                        <img src={p.image} alt={p.name} className="editorial-3-4-img" loading="lazy" decoding="async" />
                        {getProductBadge(p) && (
                          <span className={`editorial-item-badge ${getProductBadge(p) === "SALE" ? "sale" : ""}`}>
                            {getProductBadge(p)}
                          </span>
                        )}
                        <button
                          type="button"
                          className="editorial-card-wishlist"
                          onClick={(e) => toggleWishlist(p.id, e)}
                          title={wishlist.includes(p.id) ? "Remove from Wishlist" : "Save to Wishlist"}
                          aria-label="Wishlist toggle"
                        >
                          <IconHeart
                            size={18}
                            color={wishlist.includes(p.id) ? "#7A1C2E" : "#1C1917"}
                            fill={wishlist.includes(p.id) ? "#7A1C2E" : "none"}
                          />
                        </button>

                        {/* Quiet Hover Slide-Up Action */}
                        <div className="editorial-quiet-hover-action">
                          <button
                            type="button"
                            className="btn-quiet-add-bag"
                            onClick={(e) => {
                              e.stopPropagation();
                              add(p.id);
                            }}
                          >
                            <IconBag size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                            <span>Quick Add to Bag</span>
                          </button>
                        </div>
                      </div>

                      <div className="editorial-card-caption">
                        <span className="editorial-fabric-sub">{p.fabric} · {p.cut}</span>
                        <h3 className="editorial-name-link" onClick={() => openProductPage(p)} title={p.name}>
                          {p.name}
                        </h3>
                        <div className="editorial-price-line">
                          <span className="price-bold">{inr(p.price)}</span>
                          <span className="price-mrp-cut">{inr(p.mrp)}</span>
                          <span className="price-savings">{Math.round((1 - p.price / p.mrp) * 100)}% off</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Product Details Modal Lightbox with Navigation Arrows */}
      {activeModal && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          {/* Previous Product Arrow (Desktop & Mobile) */}
          {prevProduct && (
            <button
              type="button"
              className="modal-nav-arrow prev-arrow"
              onClick={(e) => {
                e.stopPropagation();
                setActiveModal(prevProduct);
              }}
              title={`Previous: ${prevProduct.name} (Press ←)`}
              aria-label="Previous product"
            >
              ←
            </button>
          )}

          {/* Next Product Arrow (Desktop & Mobile) */}
          {nextProduct && (
            <button
              type="button"
              className="modal-nav-arrow next-arrow"
              onClick={(e) => {
                e.stopPropagation();
                setActiveModal(nextProduct);
              }}
              title={`Next: ${nextProduct.name} (Press →)`}
              aria-label="Next product"
            >
              →
            </button>
          )}

          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setActiveModal(null)}
              aria-label="Close details"
            >
              <IconClose size={18} />
            </button>
            <div
              className="modal-img-col"
              onClick={() => {
                setZoomedProduct(activeModal);
                setStoreZoomLevel(1.5);
                setStorePan({ x: 0, y: 0 });
              }}
              style={{ cursor: "zoom-in", position: "relative" }}
              title="Click to Zoom Fullscreen"
            >
              <img src={activeModal.image} alt={activeModal.name} className="modal-img" />
              <div className="modal-zoom-pill" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <IconZoom size={14} color="#C8963E" /> Click to Zoom
              </div>
            </div>
            <div className="modal-info">
              <div className="modal-badge-row">
                <span className="product-code-badge inline">{activeModal.code}</span>
                <span className="modal-item-counter">
                  {currentModalIndex + 1} of {shown.length} Dupattas
                </span>
              </div>
              <h3>{activeModal.name}</h3>
              <p className="modal-specs">
                <b>Fabric:</b> {activeModal.fabric} &nbsp;|&nbsp; <b>Cut / Length:</b> {activeModal.cut}
              </p>
              <p className="modal-desc">{activeModal.description}</p>
              <div className="price modal-price">
                <b>{inr(activeModal.price)}</b> <s>{inr(activeModal.mrp)}</s>{" "}
                <span className="off">{Math.round((1 - activeModal.price / activeModal.mrp) * 100)}% off</span>
              </div>

              {/* Wholesale Details Grid */}
              <div className="modal-wholesale-specs">
                <div className="modal-spec-cell">
                  <span className="spec-label">Category</span>
                  <b>{activeModal.cat} Dupatta</b>
                </div>
                <div className="modal-spec-cell">
                  <span className="spec-label">Dispatch</span>
                  <b>Surat Textile Market</b>
                </div>
                <div className="modal-spec-cell">
                  <span className="spec-label">Wholesale Rates</span>
                  <b>Bulk & Box Packs Available</b>
                </div>
              </div>

              <div className="modal-btn-row">
                <button
                  className="cta"
                  onClick={() => {
                    add(activeModal.id);
                    setActiveModal(null);
                  }}
                >
                  Add to Bag ({inr(activeModal.price)})
                </button>
                <a
                  className="cta-secondary dark modal-whatsapp-btn"
                  href={itemWhatsAppLink(activeModal)}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  <span>Inquire on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Product Image Zoom Lightbox Modal */}
      {zoomedProduct && (
        <div
          className="pp-lightbox-backdrop"
          onClick={() => setZoomedProduct(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="pp-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="pp-lightbox-header">
              <div className="pp-lightbox-title-wrap">
                <span className="pp-lightbox-badge">{zoomedProduct.code}</span>
                <h3 className="pp-lightbox-title">{zoomedProduct.name}</h3>
                <span className="pp-lightbox-subtitle">· {zoomedProduct.fabric} ({zoomedProduct.cut})</span>
              </div>

              <div className="pp-lightbox-controls">
                <button
                  type="button"
                  className="pp-lightbox-tool-btn"
                  onClick={() => setStoreZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  title="Zoom Out (-)"
                  aria-label="Zoom out"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    <line x1="8" y1="11" x2="14" y2="11"></line>
                  </svg>
                  <span>Zoom Out</span>
                </button>

                <span className="pp-zoom-level-badge">{Math.round(storeZoomLevel * 100)}%</span>

                <button
                  type="button"
                  className="pp-lightbox-tool-btn"
                  onClick={() => setStoreZoomLevel((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
                  title="Zoom In (+)"
                  aria-label="Zoom in"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    <line x1="11" y1="8" x2="11" y2="14"></line>
                    <line x1="8" y1="11" x2="14" y2="11"></line>
                  </svg>
                  <span>Zoom In</span>
                </button>

                <button
                  type="button"
                  className="pp-lightbox-tool-btn reset"
                  onClick={() => {
                    setStoreZoomLevel(1);
                    setStorePan({ x: 0, y: 0 });
                  }}
                  title="Reset Zoom (100%)"
                >
                  <span>↺ Reset</span>
                </button>

                <button
                  type="button"
                  className="pp-lightbox-close-btn"
                  onClick={() => setZoomedProduct(null)}
                  title="Close (Esc)"
                  aria-label="Close fullscreen view"
                >
                  <IconClose size={16} /> <span>Close</span>
                </button>
              </div>
            </div>

            <div
              className="pp-lightbox-stage"
              onMouseDown={(e) => {
                if (storeZoomLevel > 1) {
                  setStoreDragging(true);
                  setStoreDragStart({ x: e.clientX - storePan.x, y: e.clientY - storePan.y });
                }
              }}
              onMouseMove={(e) => {
                if (storeDragging && storeZoomLevel > 1) {
                  setStorePan({
                    x: e.clientX - storeDragStart.x,
                    y: e.clientY - storeDragStart.y,
                  });
                }
              }}
              onMouseUp={() => setStoreDragging(false)}
              onMouseLeave={() => setStoreDragging(false)}
              style={{
                cursor: storeZoomLevel > 1 ? (storeDragging ? "grabbing" : "grab") : "zoom-in",
              }}
              onClick={() => {
                if (!storeDragging) {
                  setStoreZoomLevel((z) => (z >= 2.5 ? 1 : Number((z + 0.75).toFixed(2))));
                }
              }}
            >
              <img
                src={zoomedProduct.image}
                alt={zoomedProduct.name}
                className="pp-lightbox-img"
                style={{
                  transform: `translate(${storePan.x}px, ${storePan.y}px) scale(${storeZoomLevel})`,
                  transition: storeDragging ? "none" : "transform 0.25s ease-out",
                }}
                draggable={false}
              />

              <div className="pp-lightbox-hint">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <IconZoom size={14} color="#C8963E" /> Click image to zoom in · Drag to pan when zoomed · ESC to close
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* When a collection is active/clicked, show Signature Collections at the bottom/end of products */}
      {isCollectionActive && (
        <section className="editorial-arches-section arches-bottom-variant" aria-label="Signature Collections">
          <div className="editorial-section-header">
            <span className="editorial-eyebrow-label">CURATED SILHOUETTES</span>
            <h2 className="editorial-heading-40">Signature Collections</h2>
            <div className="editorial-divider-knot-row">
              <span className="knot-hairline" />
              <svg className="knot-svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                <polygon points="12,2 22,12 12,22 2,12" stroke="#C5A059" strokeWidth="1.5" fill="#FAF8F5" />
                <circle cx="12" cy="12" r="2.5" fill="#C5A059" />
              </svg>
              <span className="knot-hairline" />
            </div>
          </div>

          <div className="editorial-arches-scroll-grid">
            {ETHNIC_MEDALLIONS.filter((item) => !item.hiddenInArches).map((item) => {
              const isItemActive =
                (view === "collection" && activeCollectionId === item.id) ||
                (view === "store" && item.isSale && saleOnly);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`arch-item-card ${isItemActive ? "active" : ""}`}
                  onClick={() => handleMedallionClick(item)}
                  title={item.isSale ? "View Sale Dupattas" : `Explore ${item.name}`}
                >
                  <div className="arch-tall-frame">
                    {item.isSale ? (
                      <div className="arch-sale-content">
                        <span className="arch-sale-eyebrow">FESTIVE</span>
                        <span className="arch-sale-big">SALE</span>
                        <span className="arch-sale-percent">UP TO 40% OFF</span>
                      </div>
                    ) : (
                      <img src={item.image} alt={item.name} className="arch-photo" loading="lazy" decoding="async" />
                    )}
                  </div>
                  <span className="arch-label-cormorant">{item.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Dupattastic Style: Craftsmanship & Ordering Process Section */}
      <section className="process-section" id="process">
        <div className="process-container">
          <div className="process-header">
            <span className="process-label">AUTHENTIC SURAT MILL CRAFTSMANSHIP</span>
            <h2>Our Craft & Quality Process</h2>
            <p className="process-sub-desc">
              Every dupatta from Amardeep Dupatta House passes through our 4-stage artisan quality workflow before dispatch from our Kashi Market, Surat wholesale showroom.
            </p>
          </div>

          <div className="process-steps-grid">
            <div className="process-step-card">
              <div className="process-step-number">01</div>
              <div className="process-step-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconFabric size={28} color="#C8963E" />
              </div>
              <h3>Surat Mill Weaving</h3>
              <p>Authentic foundation drapes woven on specialized looms using pure Najmin, Chinon silk, and breathable cotton threads.</p>
            </div>

            <div className="process-step-card">
              <div className="process-step-number">02</div>
              <div className="process-step-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconNeedle size={28} color="#C8963E" />
              </div>
              <h3>Artisan Embellishments</h3>
              <p>Master artisans hand-apply delicate sequence work, royal gold zari buttas, and scalloped gota patti borders.</p>
            </div>

            <div className="process-step-card">
              <div className="process-step-number">03</div>
              <div className="process-step-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconQuality size={28} color="#C8963E" />
              </div>
              <h3>Multi-Point Quality Audit</h3>
              <p>Each 2.25m cut is individually inspected for flawless lace borders, colorfast dyes, and lint-free edges.</p>
            </div>

            <div className="process-step-card">
              <div className="process-step-number">04</div>
              <div className="process-step-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconPackage size={28} color="#C8963E" />
              </div>
              <h3>Fast Pan-India Dispatch</h3>
              <p>Securely packed in waterproof packaging and dispatched via speed transport with WhatsApp tracking & COD support.</p>
            </div>
          </div>

          {/* Simple 3-Step Customer Order Flow Banner */}
          <div className="order-flow-banner">
            <div className="order-flow-title">
              <span className="order-flow-tag">HOW TO ORDER</span>
              <h3>Simple 3-Step Wholesale & Retail Order</h3>
            </div>
            <div className="order-flow-steps">
              <div className="order-flow-item">
                <span className="flow-badge">Step 1</span>
                <b>Browse & Choose</b>
                <small>Select from 100+ dupattas by craft, fabric, or color</small>
              </div>
              <span className="flow-arrow">→</span>
              <div className="order-flow-item">
                <span className="flow-badge">Step 2</span>
                <b>Add to Bag or WhatsApp</b>
                <small>Confirm your pieces with instant wholesale pricing</small>
              </div>
              <span className="flow-arrow">→</span>
              <div className="order-flow-item">
                <span className="flow-badge">Step 3</span>
                <b>Doorstep Delivery</b>
                <small>Receive parcel anywhere in India with COD options</small>
              </div>
            </div>
          </div>

          {/* Dupattastic Methods Showcase: Shipping & Payment Methods */}
          <div className="methods-showcase-grid">
            <div className="method-box">
              <div className="method-icon-title">
                <span className="method-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <IconTruck size={24} color="#C8963E" />
                </span>
                <div>
                  <h4>Shipping & Logistics Methods</h4>
                  <small>Pan-India & International Dispatch</small>
                </div>
              </div>
              <ul className="method-list">
                <li><b>Free Pan-India Delivery:</b> Enjoy 100% free courier and transport on all wholesale and prepaid orders across India.</li>
                <li><b>Cash on Delivery (COD):</b> Available for pincodes across India with zero hidden fees.</li>
                <li><b>Surat Showroom Dispatch:</b> Directly shipped within 24–48 hours from Kashi Market with real-time WhatsApp tracking receipts.</li>
                <li><b>Global Delivery (USD/EUR):</b> Worldwide air courier export support (contact via WhatsApp).</li>
              </ul>
            </div>

            <div className="method-box">
              <div className="method-icon-title">
                <span className="method-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <IconCard size={24} color="#C8963E" />
                </span>
                <div>
                  <h4>Payment & Settlement Methods</h4>
                  <small>100% Secure & Verified Gateways</small>
                </div>
              </div>
              <ul className="method-list">
                <li><b>Instant UPI:</b> Google Pay, PhonePe, Paytm, BHIM & QR code scan.</li>
                <li><b>Cards & Net Banking:</b> Visa, MasterCard, RuPay & all major Indian banks.</li>
                <li><b>Wholesale Bank Transfer:</b> NEFT / RTGS & GST tax invoices for boutique retailers.</li>
                <li><b>Cash on Delivery (COD):</b> Pay in cash when the parcel arrives at your boutique or home.</li>
              </ul>
              <div className="pay-badges-row">
                <span className="p-badge">UPI</span>
                <span className="p-badge">GPay</span>
                <span className="p-badge">PhonePe</span>
                <span className="p-badge">Paytm</span>
                <span className="p-badge">Visa</span>
                <span className="p-badge">MasterCard</span>
                <span className="p-badge">RuPay</span>
                <span className="p-badge">Net Banking</span>
                <span className="p-badge">COD</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials Section (Matching Video) */}
      <section id="testimonials" className="testimonials-section">
        <div className="testimonials-header">
          <span className="testimonials-label">Hear From Our Happy Customers</span>
          <h2>OUR CUSTOMERS TESTIMONIALS</h2>
        </div>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, idx) => (
            <div key={idx} className="testimonial-card">
              <div className="t-rating" style={{ display: "inline-flex", gap: "3px" }}>
                {[...Array(5)].map((_, i) => (
                  <IconStar key={i} size={15} color="#C8963E" filled />
                ))}
              </div>
              <p className="t-quote">"{t.quote}"</p>
              <div className="t-author">
                <b>{t.author}</b>
                <small>{t.city}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Showroom & Contact Section */}
      <section id="showroom" className="showroom-section">
        <div className="showroom-inner">
          <div className="showroom-info">
            <span className="section-label">Visit Showroom</span>
            <h2>Surat Kashi Market Showroom</h2>
            <p>Retailers, boutique owners, and buyers are welcome to visit our wholesale showroom or place direct orders via WhatsApp.</p>
            <div className="contact-details">
              <p style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                <IconPin size={17} color="#C8963E" style={{ flexShrink: 0, marginTop: "3px" }} />
                <span><b>Address:</b> {shopInfo.address}</span>
              </p>
              <p style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <IconPhone size={16} color="#C8963E" />
                <span><b>Phone:</b> <a href={`tel:${shopInfo.phone}`}>{shopInfo.phoneDisplay}</a></span>
              </p>
              <p style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="#25D366" style={{ flexShrink: 0 }}>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span><b>WhatsApp:</b> <a href={`https://wa.me/${shopInfo.whatsapp}`}>+91 {shopInfo.whatsapp.slice(-10)}</a></span>
              </p>
              <p style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <IconMail size={16} color="#C8963E" />
                <span><b>Email:</b> <a href={`mailto:${shopInfo.email}`}>{shopInfo.email}</a></span>
              </p>
              <p style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <IconFile size={16} color="#C8963E" />
                <span><b>GSTIN:</b> {shopInfo.gstin}</span>
              </p>
            </div>
          </div>
          <div className="showroom-map">
            <iframe
              src="https://maps.google.com/maps?q=Amardeep+Dupatta+House,+Kashi+Market,+L-512%2F513,+Ring+Road,+opp.+HARIOM+MARKET,+Moti+Begumwadi,+New+Textile+Market,+Surat,+Gujarat+395002&output=embed"
              width="100%"
              height="290"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy" decoding="async"
              title="Amardeep Dupatta House Location"
            />
          </div>
        </div>
      </section>

      {/* Luxury 4-Column Sadala Culture Footer */}
      <footer className="sadala-footer">
        <div className="sadala-footer-grid">
          {/* Col 1: Brand & Newsletter */}
          <div className="footer-col brand-col">
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
              <img
                src="/logo.jpg"
                alt="Amardeep Dupatta House"
                style={{
                  height: "44px",
                  width: "auto",
                  borderRadius: "6px",
                  border: "1px solid rgba(197, 160, 89, 0.45)",
                  background: "#fff",
                  padding: "2px 10px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
                }}
              />
              <h4 className="footer-col-title" style={{ margin: 0 }}>Amardeep Dupatta House</h4>
            </div>
            <p className="footer-brand-p">
              Surat's premier destination for authentic handwoven and artisan dupattas. Specializing in Banarasi silk, Bandhani, Najmin sequence, and pure cotton drapes.
            </p>
            <div className="newsletter-box">
              <span className="newsletter-title">Subscribe to our newsletter</span>
              <form
                className="newsletter-input-wrap"
                onSubmit={(e) => {
                  e.preventDefault();
                  alert("Thank you for subscribing to Amardeep Dupatta House updates.");
                }}
              >
                <input type="email" placeholder="Enter your email address" required />
                <button type="submit" aria-label="Subscribe">→</button>
              </form>
            </div>
          </div>

          {/* Col 2: Products & Collections */}
          <div className="footer-col">
            <h4 className="footer-col-title">Products &amp; Collections</h4>
            <ul className="footer-links-list">
              <li>
                <button type="button" onClick={() => { navigate("/sale"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Heirloom Sale Deals
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { navigate("/collection/banarasi"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Banarasi Silk Dupattas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { navigate("/collection/bandhani"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Jaipuri Bandhani
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { navigate("/collection/chiffon"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Najmin &amp; Chiffon Drapes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { navigate("/collection/cotton"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Pure Cotton &amp; Mulmul
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { navigate("/collection/bridal"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  Bridal &amp; Festive Heavy
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Company & Atelier */}
          <div className="footer-col">
            <h4 className="footer-col-title">Company &amp; Atelier</h4>
            <ul className="footer-links-list">
              <li>
                <a
                  href="/weaving-process"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/weaving-process");
                  }}
                >
                  Our Surat Mill Weaving
                </a>
              </li>
              <li>
                <a
                  href="/reviews"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/reviews");
                  }}
                >
                  Customer Reviews
                </a>
              </li>
              <li>
                <a
                  href="/showroom"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/showroom");
                  }}
                >
                  Surat Showroom Location
                </a>
              </li>
              <li><button type="button" onClick={handleOpenBuyer}>Wholesale Buyer Portal</button></li>
            </ul>
          </div>

          {/* Col 4: Contact & Resources */}
          <div className="footer-col">
            <h4 className="footer-col-title">Contact &amp; Showroom</h4>
            <div className="footer-contact-info">
              <p><b>Showroom:</b> {shopInfo.address}</p>
              <p><b>Direct Phone:</b> <a href={`tel:${shopInfo.phone}`}>{shopInfo.phoneDisplay}</a></p>
              <p><b>WhatsApp:</b> <a href={`https://wa.me/${shopInfo.whatsapp}`}>+91 {shopInfo.whatsapp.slice(-10)}</a></p>
              <p><b>GSTIN:</b> {shopInfo.gstin}</p>
            </div>
            <div className="partner-badges-area">
              <span className="partner-label">Also available on</span>
              <div className="partner-pill-row">
                <span className="partner-pill">Amazon</span>
                <span className="partner-pill">Flipkart</span>
                <span className="partner-pill">Myntra</span>
              </div>
            </div>
          </div>
        </div>

        <div className="sadala-footer-bottom">
          <p>© 2026 Amardeep Dupatta House. Authentic Surat Weaves &amp; Dupattas.</p>
        </div>
      </footer>

      {/* Bag Drawer */}
      {renderBagDrawer()}

      {/* Sign Out Confirmation Popup */}
      {renderLogoutConfirmModal()}



      {/* Auth Modal (Login / Register) */}
      {authOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={authOpen}
            onClose={closeAuth}
            onLoginSuccess={handleLoginSuccess}
            defaultMode={authMode}
            prefillEmail={authPrefillEmail}
            onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
          />
        </Suspense>
      )}
    </div>
  );
}
