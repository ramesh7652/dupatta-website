import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import AdminDashboard from "./AdminDashboard.jsx";
import AuthModal from "./AuthModal.jsx";
import ProductPage from "./ProductPage.jsx";
import BuyerView from "./BuyerView.jsx";
import CustomerOrders from "./CustomerOrders.jsx";
import api, {
  getStoredAuthUser,
  getAuthToken,
  setAuthSession,
  clearAuthSession,
  sanitizeUser,
} from "./api.js";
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
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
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

  // Load products from backend API
  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError("");
    try {
      const list = await api.getProducts();
      setProducts(list);
    } catch (err) {
      setProductsError(err.message || "Failed to load products from server.");
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Load store profile / settings from backend API
  useEffect(() => {
    let cancelled = false;
    api
      .getSettings()
      .then((settings) => {
        if (!cancelled && settings) {
          setShopInfo((prev) => ({ ...prev, ...settings }));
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
  const [heroSlide, setHeroSlide] = useState(0);

  // Auto-change hero dupatta photo every 4 seconds
  useEffect(() => {
    if (view !== "store") return;
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [view]);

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

    // 8. Search query filter
    if (searchQuery.trim()) {
      const sq = searchQuery.toLowerCase().trim();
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
    searchQuery,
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
        <style>{`
          .drawer {
            position: fixed;
            top: 0;
            right: 0;
            height: 100vh;
            width: min(440px, 100%);
            background: #FFFFFF;
            z-index: 99999;
            padding: 0;
            transform: translateX(100%);
            transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);
            overflow: hidden;
            display: flex;
            flex-direction: column;
            box-shadow: -10px 0 40px rgba(0, 0, 0, 0.22);
            font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          }
          .drawer.open {
            transform: translateX(0);
          }
          .scrim {
            position: fixed;
            inset: 0;
            background: rgba(20, 15, 15, 0.65);
            backdrop-filter: blur(4px);
            z-index: 99998;
            animation: scrimFade 0.2s ease-out;
          }
          @keyframes scrimFade {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .drawer-header-luxury {
            padding: 20px 24px 16px;
            background: #FAF8F5;
            border-bottom: 1px solid #EAE5DE;
            display: flex;
            flex-direction: column;
            gap: 4px;
            position: relative;
          }
          .dhead-top-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .dhead-brand-tag {
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1.5px;
            color: #C8963E;
            text-transform: uppercase;
          }
          .dhead-title-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-top: 4px;
          }
          .dhead-title {
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: 26px;
            font-weight: 600;
            color: #7A1C2E;
            margin: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            letter-spacing: 0.3px;
          }
          .dhead-count-badge {
            font-family: 'Montserrat', sans-serif;
            font-size: 11px;
            font-weight: 700;
            background: #FDF4E6;
            color: #7A1C2E;
            border: 1px solid #F6D8A8;
            padding: 2px 8px;
            border-radius: 12px;
          }
          .dhead-close-btn {
            width: 34px;
            height: 34px;
            border-radius: 50%;
            border: 1px solid #E2E8F0;
            background: #FFFFFF;
            color: #64748B;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s;
          }
          .dhead-close-btn:hover {
            background: #7A1C2E;
            color: #FFFFFF;
            border-color: #7A1C2E;
            transform: rotate(90deg);
          }
          .dhead-ribbon {
            background: #F8F5EE;
            border-bottom: 1px solid #EAE5DE;
            padding: 8px 24px;
            font-size: 11.5px;
            font-weight: 600;
            color: #64748B;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .dhead-ribbon b {
            color: #7A1C2E;
          }

          /* Empty State */
          .bag-empty-luxury {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            padding: 40px 28px;
          }
          .bag-empty-ring {
            width: 88px;
            height: 88px;
            border-radius: 50%;
            background: #FDF4E6;
            border: 2px dashed #C8963E;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 22px;
            position: relative;
            animation: pulseRing 3s infinite;
          }
          @keyframes pulseRing {
            0% { box-shadow: 0 0 0 0 rgba(200, 150, 62, 0.25); }
            70% { box-shadow: 0 0 0 14px rgba(200, 150, 62, 0); }
            100% { box-shadow: 0 0 0 0 rgba(200, 150, 62, 0); }
          }
          .bag-empty-h3 {
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: 28px;
            font-weight: 600;
            color: #1C1917;
            margin: 0 0 10px;
          }
          .bag-empty-copy {
            font-size: 13.5px;
            line-height: 1.6;
            color: #64748B;
            max-width: 320px;
            margin: 0 0 24px;
          }
          .bag-empty-perks {
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: 100%;
            max-width: 310px;
            margin-bottom: 28px;
          }
          .bag-empty-perk-item {
            display: flex;
            align-items: center;
            gap: 10px;
            background: #FAF8F5;
            border: 1px solid #EAE5DE;
            border-radius: 8px;
            padding: 8px 14px;
            font-size: 12px;
            color: #475569;
            font-weight: 500;
            text-align: left;
          }
          .bag-empty-cta-btn {
            background: #7A1C2E;
            color: #FFFFFF;
            border: none;
            border-radius: 24px;
            padding: 14px 32px;
            font-size: 12.5px;
            font-weight: 700;
            letter-spacing: 1.2px;
            text-transform: uppercase;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(122, 28, 46, 0.25);
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }
          .bag-empty-cta-btn:hover {
            background: #581320;
            transform: translateY(-2px);
            box-shadow: 0 6px 18px rgba(122, 28, 46, 0.35);
          }

          /* Active Items List */
          .bag-content-scrollable {
            flex: 1;
            overflow-y: auto;
            padding: 16px 24px;
          }
          .bag-item-card {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 14px 0;
            border-bottom: 1px solid #F1F5F9;
          }
          .bag-item-img {
            width: 64px;
            height: 80px;
            border-radius: 6px;
            object-fit: cover;
            border: 1px solid #E2E8F0;
            background: #F8FAFC;
            flex-shrink: 0;
          }
          .bag-item-info {
            flex: 1;
            min-width: 0;
          }
          .bag-item-top {
            display: flex;
            align-items: baseline;
            gap: 6px;
          }
          .bag-item-code {
            font-size: 11px;
            font-weight: 700;
            color: #C8963E;
          }
          .bag-item-title {
            font-size: 13.5px;
            font-weight: 600;
            color: #1C1917;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .bag-item-sub {
            font-size: 12px;
            color: #64748B;
            margin: 2px 0 6px;
          }
          .bag-item-price {
            font-size: 13.5px;
            font-weight: 700;
            color: #7A1C2E;
          }
          .bag-item-stepper {
            display: inline-flex;
            align-items: center;
            border: 1px solid #CBD5E1;
            border-radius: 6px;
            overflow: hidden;
            background: #FFFFFF;
          }
          .bag-stepper-btn {
            background: #F8FAFC;
            border: none;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 14px;
            font-weight: 700;
            color: #1E293B;
            transition: background 0.15s;
          }
          .bag-stepper-btn:hover {
            background: #E2E8F0;
          }
          .bag-stepper-val {
            min-width: 26px;
            text-align: center;
            font-size: 12.5px;
            font-weight: 700;
            color: #1E293B;
          }
          .bag-item-remove-btn {
            background: none;
            border: none;
            cursor: pointer;
            color: #94A3B8;
            padding: 4px;
            margin-left: 6px;
            transition: color 0.15s;
          }
          .bag-item-remove-btn:hover {
            color: #DC2626;
          }

          /* Bottom Checkout Drawer Card */
          .bag-drawer-bottom {
            background: #FAF8F5;
            border-top: 1px solid #EAE5DE;
            padding: 18px 24px;
          }
          .bag-calc-row {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            color: #64748B;
            margin-bottom: 6px;
          }
          .bag-calc-row.total-row {
            font-size: 15px;
            font-weight: 700;
            color: #1C1917;
            border-top: 1px dashed #CBD5E1;
            padding-top: 10px;
            margin-top: 8px;
            margin-bottom: 14px;
          }
          .bag-calc-row.total-row b {
            color: #7A1C2E;
            font-size: 18px;
          }
          .bag-whatsapp-checkout-btn {
            width: 100%;
            background: #25D366;
            color: #FFFFFF;
            border: none;
            border-radius: 8px;
            padding: 14px;
            font-size: 13.5px;
            font-weight: 700;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            text-decoration: none;
            cursor: pointer;
            transition: background 0.2s ease, transform 0.15s ease;
            box-shadow: 0 4px 14px rgba(37, 211, 102, 0.25);
          }
          .bag-whatsapp-checkout-btn:hover {
            background: #1EBE5B;
            transform: translateY(-1px);
          }
          .bag-secondary-link {
            display: block;
            text-align: center;
            font-size: 12px;
            font-weight: 600;
            color: #64748B;
            margin-top: 10px;
            cursor: pointer;
            text-decoration: underline;
          }
          .bag-secondary-link:hover {
            color: #7A1C2E;
          }
        `}</style>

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
    );
  }

  // If viewing dedicated Customer Orders & Tracking view
  if (view === "orders") {
    return (
      <>
        <style>{css}</style>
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

        {/* Bag Drawer */}
        {renderBagDrawer()}

        {/* Sign Out Confirmation Popup */}
        {renderLogoutConfirmModal()}

        {/* Auth Modal */}
        <AuthModal
          isOpen={authOpen}
          onClose={closeAuth}
          onLoginSuccess={handleLoginSuccess}
          defaultMode={authMode}
          prefillEmail={authPrefillEmail}
          onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
        />
      </>
    );
  }

  // If viewing dedicated wholesale Buyer view
  if (view === "buyer") {
    return (
      <>
        <style>{css}</style>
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

        {/* Bag Drawer */}
        {renderBagDrawer()}

        {/* Sign Out Confirmation Popup */}
        {renderLogoutConfirmModal()}

        {/* Auth Modal */}
        <AuthModal
          isOpen={authOpen}
          onClose={closeAuth}
          onLoginSuccess={handleLoginSuccess}
          defaultMode={authMode}
          prefillEmail={authPrefillEmail}
          onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
        />
      </>
    );
  }

  // If viewing dedicated Product Page
  if (view === "product" && (selectedProduct || selectedProductId)) {
    return (
      <>
        <style>{css}</style>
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

        {/* Bag Drawer */}
        {renderBagDrawer()}

        {/* Sign Out Confirmation Popup */}
        {renderLogoutConfirmModal()}

        {/* Auth Modal (Login / Register) */}
        <AuthModal
          isOpen={authOpen}
          onClose={closeAuth}
          onLoginSuccess={handleLoginSuccess}
          defaultMode={authMode}
          prefillEmail={authPrefillEmail}
          onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
        />
      </>
    );
  }

  return (
    <div className="app">
      <style>{css}</style>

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
                      <img src={item.image} alt={item.name} className="arch-photo" loading="lazy" />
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
                loading="lazy"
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
                          <img src={p.image} alt={p.name} className="rhythm-photo" loading="lazy" />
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
                        <img src={p.image} alt={p.name} className="editorial-3-4-img" loading="lazy" />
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
                      <img src={item.image} alt={item.name} className="arch-photo" loading="lazy" />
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
              loading="lazy"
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
      <AuthModal
        isOpen={authOpen}
        onClose={closeAuth}
        onLoginSuccess={handleLoginSuccess}
        defaultMode={authMode}
        prefillEmail={authPrefillEmail}
        onModeChange={(newMode) => navigate(newMode === "register" ? "/register" : "/login", true)}
      />
    </div>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Montserrat:wght@400;500;600;700&display=swap');

/* =========================================================================
   1. DESIGN TOKENS
   ========================================================================= */
:root {
  /* Warm Heritage Linen & Stone Neutral Ramp (Unslop) */
  --bg-page: #FAF8F5;
  --bg-app: #FAF8F5;
  --bg-subtle: #F4EFEA;
  --bg-muted: #E8E2D9;
  --surface: #FFFFFF;
  --surface-raised: #FFFFFF;
  --surface-overlay: #FFFFFF;

  /* Quiet Hairline Borders */
  --border-hairline: #E8E2D9;
  --border-subtle: #E8E2D9;
  --border-default: #D8D1C7;
  --border-strong: #B5ACA0;

  /* 3 Balanced Typography Roles */
  --text-primary: #1C1917;
  --text-secondary: #57534E;
  --text-muted: #78716C;
  --text-inverse: #FFFFFF;

  /* Single Restrained Brand Accent: Royal Surat Maroon */
  --accent: #7A1C2E;
  --accent-maroon: #7A1C2E;
  --accent-hover: #932238;
  --accent-active: #5F1322;
  --accent-subtle: #F9F1F3;
  --accent-subtle-hover: #F2E3E6;
  --accent-border: #E8CCD3;
  --accent-text: #7A1C2E;
  --accent-ring: rgba(122, 28, 46, 0.16);

  /* Signature Detail: Antique Satin Gold (Textile Zari) */
  --accent-gold: #C5A059;
  --gold: #C5A059;
  --gold-light: #E0C58A;
  --gold-dark: #A6833E;
  --cream: #FAF8F5;
  --cream-soft: #F4EFEA;
  --text-main: var(--text-primary);

  /* Semantic Colors (Toned to sit inside the palette) */
  --success: #15803D;
  --success-subtle: #F0FDF4;
  --success-border: #BBF7D0;
  --warning: #B45309;
  --warning-subtle: #FFFBEB;
  --warning-border: #FDE68A;
  --danger: #B91C1C;
  --danger-subtle: #FEF2F2;
  --danger-border: #FECACA;
  --whatsapp: #128C7E;
  --green: #128C7E;

  /* Strict 4px Spacing Grid */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Nested Radii System (inner = outer - padding) */
  --radius-xs: 4px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-panel: 12px;
  --radius-pill: 9999px;

  /* Neutral Soft Depth (No colored or heavy glows) */
  --shadow-xs: 0 1px 2px rgba(28, 25, 23, 0.04);
  --shadow-sm: 0 1px 3px rgba(28, 25, 23, 0.06);
  --shadow-md: 0 4px 12px rgba(28, 25, 23, 0.06);
  --shadow-lg: 0 10px 24px rgba(28, 25, 23, 0.08);
  --shadow-soft: 0 14px 34px rgba(28, 25, 23, 0.08);

  /* Typography Scales */
  --font-sans: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-serif: 'Cormorant Garamond', 'Cormorant', Georgia, serif;
  --font-xs: 11px;
  --font-sm: 13px;
  --font-base: 14px;
  --font-md: 16px;
  --font-lg: 18px;
  --font-xl: 22px;
  --font-2xl: 28px;
  --font-3xl: 36px;
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;

  /* Single Universal Easing Curve */
  --transition-fast: 140ms cubic-bezier(0.22, 1, 0.36, 1);
  --transition-base: 180ms cubic-bezier(0.22, 1, 0.36, 1);
  --transition-smooth: 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* =========================================================================
   2. BASE & CSS RESET
   ========================================================================= */
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--bg-app);
  color: var(--text-primary);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::selection {
  background: var(--accent-subtle-hover);
  color: var(--accent);
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

a {
  color: inherit;
  text-decoration: none;
}

img {
  max-width: 100%;
  height: auto;
  display: block;
}

button {
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  background: transparent;
  border: none;
  padding: 0;
  margin: 0;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  box-shadow: none;
}

input, select, textarea {
  font-family: inherit;
  font-size: inherit;
  color: inherit;
}

/* =========================================================================
   3. REUSABLE UTILITIES & FOUNDATIONAL COMPONENTS
   ========================================================================= */
.container {
  max-width: 1440px;
  margin: 0 auto;
  padding-left: var(--space-4);
  padding-right: var(--space-4);
  width: 100%;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base);
}
.card:hover {
  box-shadow: var(--shadow-md);
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: var(--accent);
  color: var(--text-inverse);
  border: none;
  padding: 10px 20px;
  border-radius: var(--radius-sm);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-sm);
  cursor: pointer;
  transition: background var(--transition-fast), transform var(--transition-fast), box-shadow var(--transition-fast);
  text-decoration: none;
}
.btn-primary:hover {
  background: var(--accent-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}
.btn-primary:active {
  background: var(--accent-active);
  transform: translateY(0);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border-default);
  padding: 9px 18px;
  border-radius: var(--radius-sm);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-sm);
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast);
  text-decoration: none;
}
.btn-secondary:hover {
  background: var(--bg-subtle);
  border-color: var(--border-strong);
}

.btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: transparent;
  color: var(--text-secondary);
  border: none;
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  font-weight: var(--font-weight-medium);
  font-size: var(--font-sm);
  cursor: pointer;
  transition: background var(--transition-fast), color var(--transition-fast);
  text-decoration: none;
}
.btn-ghost:hover {
  background: var(--bg-subtle);
  color: var(--text-primary);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 3px 8px;
  border-radius: var(--radius-pill);
  font-size: var(--font-xs);
  font-weight: var(--font-weight-semibold);
  background: var(--accent-subtle);
  color: var(--accent);
  border: 1px solid var(--accent-border);
}

.input {
  width: 100%;
  padding: 10px 14px;
  background: var(--surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: var(--font-base);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  outline: none;
}
.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-ring);
}

.foot-admin-btn {
  background: none;
  border: none;
  color: var(--gold-light);
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  font-family: inherit;
  padding: 0;
  text-decoration: underline;
  transition: color 0.2s;
}
.foot-admin-btn:hover {
  color: #ffffff;
}

.app {
  font-family: var(--font-sans);
  color: var(--text-main);
  background: #ffffff;
  min-height: 100vh;
  padding-bottom: 56px;
}

/* =========================================================================
   4. LAYOUT & APP STRUCTURE (Header, Announcement Bar, Dropdowns)
   ========================================================================= */

/* Video Style Announcement Bar */
.video-announcement-bar {
  background: #111111;
  color: #ffffff;
  padding: 10px 24px;
  font-size: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 95;
}
.announcement-center {
  text-align: center;
  font-weight: 500;
  letter-spacing: 0.4px;
}

/* Video Style Clean White Header - 2-Tier Architecture */
.video-header {
  background: #ffffff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 900;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  overflow: visible;
}

.header-top-row {
  max-width: 1400px;
  margin: 0 auto;
  padding: 14px 32px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  position: relative;
  box-sizing: border-box;
}

.header-left-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-self: start;
}

.header-center-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.brand-logo-link {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-decoration: none;
}
.brand-logo-img {
  height: 42px;
  width: auto;
  object-fit: contain;
  border-radius: 6px;
  transition: transform var(--transition-fast);
}
.brand-logo-link:hover .brand-logo-img {
  transform: scale(1.04);
}
.brand-titles-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}
.brand-main-name {
  font-family: 'Cormorant', Georgia, serif;
  font-size: 26px;
  font-weight: 700;
  color: #7A1C2E;
  letter-spacing: 3.5px;
  line-height: 1;
  margin: 0;
  transition: color var(--transition-fast);
}
.brand-logo-link:hover .brand-main-name {
  color: #5F1322;
}
.brand-tagline-text {
  font-family: var(--font-sans);
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #64748B;
  text-transform: uppercase;
  margin-top: 4px;
}

.header-right-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  justify-self: end;
}

/* Authentic borderless header icon buttons (Unslop) */
.header-icon-btn {
  background: transparent !important;
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  -webkit-appearance: none !important;
  appearance: none !important;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  color: #292524;
  padding: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.header-icon-btn:hover {
  background: #F5F5F4 !important;
  color: #7A1C2E;
}
.header-icon-btn:active {
  background: #E7E5E4 !important;
}
.header-badge-count {
  position: absolute;
  top: 2px;
  right: 2px;
  background: #7A1C2E;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 600;
  min-width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  line-height: 1;
  border: 1.5px solid #FFFFFF;
}

@media (max-width: 768px) {
  .header-top-row {
    padding: 10px 16px;
    grid-template-columns: auto 1fr auto;
    gap: 10px;
  }
  .brand-main-name {
    font-size: 20px;
    letter-spacing: 3.5px;
  }
  .brand-tagline-text {
    font-size: 7.5px;
    letter-spacing: 2px;
  }
  .header-icon-label-btn span {
    display: none;
  }
  .header-icon-label-btn {
    padding: 8px;
  }
}

/* Tier 2: Dedicated Navigation Bar - Centered across screen */
.header-main-nav {
  background: rgba(255, 255, 255, 0.98);
  border-top: 1px solid var(--border-subtle);
  padding: 6px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 850;
  overflow: visible;
}

.nav-container-centered {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
  max-width: 1240px;
  margin: 0 auto;
  overflow: visible;
}

.video-nav-link {
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid transparent;
  transition: all var(--transition-base);
  background: transparent;
  cursor: pointer;
  font-family: var(--font-sans);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap !important;
  flex-shrink: 0;
  letter-spacing: 0.2px;
  box-sizing: border-box;
}
.video-nav-link:hover,
.nav-item-dropdown:hover > .video-nav-link {
  background: var(--bg-subtle);
  color: var(--accent);
  transform: translateY(-1px);
}
.video-nav-link.active,
.video-nav-link.dropdown-trigger.active,
.nav-item-dropdown.active > .video-nav-link {
  background: var(--accent-subtle);
  color: var(--accent);
  font-weight: 600;
  border-color: var(--accent-border);
}
.nav-caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: var(--text-muted);
  margin-left: 2px;
  transition: transform var(--transition-base);
  font-weight: 700;
}
.dropdown-trigger.active .nav-caret,
.nav-item-dropdown:hover .nav-caret {
  transform: rotate(180deg);
  color: var(--accent);
}

.header-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-pill);
  padding: 7px 16px;
  width: 100%;
  max-width: 380px;
  transition: all var(--transition-base);
}
.header-search-bar:focus-within {
  border-color: var(--accent);
  background: var(--surface);
  box-shadow: 0 0 0 3px var(--accent-ring);
}
.search-symbol {
  font-size: 13px;
  color: var(--text-muted);
}
.header-search-input {
  border: none;
  background: transparent;
  font-family: var(--font-sans);
  font-size: 13px;
  color: var(--text-primary);
  width: 100%;
  outline: none;
}
.header-search-input::placeholder {
  color: var(--text-muted);
  font-size: 12px;
}
.search-clear-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 12px;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition-fast);
}
.search-clear-btn:hover {
  color: var(--text-primary);
}
@media (max-width: 1100px) {
  .header-search-bar {
    max-width: 320px;
  }
}
.login-register-link {
  background: transparent;
  border: none;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  transition: all var(--transition-base);
}
.login-register-link:hover {
  color: var(--accent);
  background: var(--accent-subtle);
}

.header-admin-btn {
  background: var(--accent-subtle);
  color: var(--accent);
  border: 1px solid var(--accent-border);
  border-radius: var(--radius-pill);
  padding: 7px 16px;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: all var(--transition-base);
}
.header-admin-btn:hover {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
  transform: translateY(-1px);
}
.header-admin-btn.active {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
}

.foot-admin-link {
  background: none;
  border: none;
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  transition: color var(--transition-fast);
}
.foot-admin-link:hover {
  color: var(--accent);
}

.video-bag-btn {
  background: var(--accent);
  color: #ffffff;
  border: none;
  border-radius: var(--radius-pill);
  padding: 8px 18px;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all var(--transition-base);
  box-shadow: var(--shadow-sm);
}
.video-bag-btn:hover {
  background: var(--accent-hover);
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}
.video-bag-btn:active {
  background: var(--accent-active);
  transform: translateY(0);
}
.bag-icon {
  font-size: 14px;
}

/* User Account Profile & Dropdown */
.nav-item-dropdown, .user-account-dropdown-wrap {
  position: relative;
  display: inline-block;
}

.user-profile-badge {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  padding: 5px 14px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition: all var(--transition-base);
  font-family: var(--font-sans);
  box-shadow: var(--shadow-xs);
}
.user-profile-badge:hover, .user-profile-badge.active {
  background: var(--bg-subtle);
  border-color: var(--accent-border);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}
.user-avatar {
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
}
.user-info-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}
.user-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.2;
}
.user-role {
  font-size: 9px;
  color: var(--accent);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.badge-caret {
  font-size: 10px;
  color: var(--text-muted);
  margin-left: 2px;
  transition: transform var(--transition-base);
}
.user-profile-badge.active .badge-caret {
  transform: rotate(180deg);
}

/* Universal Dropdown Menu */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  min-width: 290px;
  max-width: calc(100vw - 32px);
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-lg);
  padding: 8px;
  z-index: 9999;
  animation: dropdownFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  box-sizing: border-box;
}

/* Invisible hover bridge to prevent mouse leaving trigger from closing menu */
.dropdown-menu::before {
  content: "";
  position: absolute;
  top: -10px;
  left: 0;
  right: 0;
  height: 12px;
}

/* Navigation Dropdowns on the Left: Align to the LEFT so they open inwards */
.nav-item-dropdown .dropdown-menu {
  left: 0;
  right: auto;
}

/* Account Dropdown on the Right: Align to the RIGHT */
.user-account-dropdown-wrap .dropdown-menu {
  right: 0;
  left: auto;
}
@keyframes dropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Dropdown Menu Header */
.dropdown-menu-header {
  padding: 8px 12px 10px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: 6px;
}
.user-menu-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: var(--bg-subtle);
  border-radius: var(--radius-md);
  margin-bottom: 8px;
  border: 1px solid var(--border-subtle);
}
.user-menu-header-clickable {
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}
.user-menu-header-clickable:hover {
  background: #F4EFEA;
  border-color: rgba(122, 28, 46, 0.35);
}
.user-header-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  color: var(--accent);
}
.user-header-text {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-align: left;
}
.user-header-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.user-header-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  font-family: var(--font-sans);
}
.user-header-role-badge {
  background: var(--accent-subtle);
  color: var(--accent);
  font-size: 9px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-pill);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 1px solid var(--accent-border);
}
.user-header-email {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 400;
  margin-top: 2px;
  word-break: break-all;
}

/* Dropdown Item */
.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 9px 12px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  text-align: left;
  font-family: var(--font-sans);
  transition: all var(--transition-fast);
  color: var(--text-primary);
  margin-bottom: 2px;
  box-sizing: border-box;
}
.dropdown-item:hover {
  background: var(--bg-subtle);
  transform: translateX(2px);
}
.dropdown-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: var(--bg-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}
.dropdown-item:hover .dropdown-icon {
  background: var(--surface);
  box-shadow: var(--shadow-xs);
}
.dropdown-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}
.dropdown-text b, .dropdown-item b {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
  line-height: 1.3;
}
.dropdown-text small, .dropdown-item small {
  display: block;
  font-size: 11px;
  font-weight: 400;
  color: var(--text-muted);
  line-height: 1.3;
}

/* Firm Badge Item */
.dropdown-item.non-clickable {
  cursor: default;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  margin-bottom: 6px;
}
.dropdown-item.non-clickable:hover {
  background: var(--bg-subtle);
  transform: none;
}

/* Highlight Admin Item */
.dropdown-item.highlight {
  background: var(--accent-subtle);
  border: 1px solid var(--accent-border);
  margin-top: 4px;
  margin-bottom: 4px;
}
.dropdown-item.highlight:hover {
  background: var(--accent-subtle-hover);
}
.dropdown-item.highlight .dropdown-icon {
  background: var(--surface);
}


/* Danger / Sign Out Item */
.dropdown-item.danger {
  color: var(--danger);
  margin-top: 4px;
}
.dropdown-item.danger .dropdown-icon {
  background: var(--danger-subtle);
}
.dropdown-item.danger:hover {
  background: var(--danger-subtle);
  color: #b91c1c;
}
.dropdown-item.danger:hover .dropdown-icon {
  background: var(--danger-border);
}
.dropdown-item.danger b {
  color: inherit;
}

/* Divider */
.dropdown-divider {
  height: 1px;
  background: var(--border-subtle);
  margin: 6px 4px;
}

/* =========================================================================
   5. PAGES & SECTIONS (Hero, Categories, Shop, Details, Footer)
   ========================================================================= */

/* Royal Ethnic Categories & SALE Medallion Strip (Authentic Unslop) */
.ethnic-categories-strip {
  width: 100%;
  background: #FFFFFF;
  border-bottom: 1px solid #E7E5E4;
  padding: 20px 0 16px;
  position: relative;
  z-index: 5;
}
.ethnic-categories-scroll {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 28px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.ethnic-categories-scroll::-webkit-scrollbar {
  display: none;
}
.ethnic-medallion-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  text-decoration: none;
  flex-shrink: 0;
  width: 96px;
  transition: transform 0.18s ease;
}
.ethnic-medallion-btn:hover {
  transform: translateY(-2px);
}
.medallion-frame-wrap {
  width: 88px;
  height: 88px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: filter 0.18s ease, transform 0.18s ease;
}
.ethnic-medallion-btn:hover .medallion-frame-wrap {
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.14));
}
.medallion-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  display: block;
}
.medallion-label {
  margin-top: 10px;
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: #44403C;
  text-align: center;
  line-height: 1.3;
  transition: color 0.15s ease;
}
.ethnic-medallion-btn:hover .medallion-label {
  color: #7A1C2E;
}
.ethnic-medallion-btn.active .medallion-label {
  color: #7A1C2E;
  font-weight: 600;
}
.ethnic-medallion-btn.sale-item:hover .medallion-frame-wrap {
  filter: drop-shadow(0 4px 12px rgba(122, 28, 46, 0.28));
}
.ethnic-medallion-btn.sale-item.active .medallion-frame-wrap {
  filter: drop-shadow(0 2px 8px rgba(122, 28, 46, 0.35));
}
.ethnic-medallion-btn.sale-item.active .medallion-label {
  color: #7A1C2E;
  font-weight: 600;
}

@media (max-width: 992px) {
  .ethnic-categories-scroll {
    justify-content: flex-start;
    gap: 16px;
    padding: 0 16px;
  }
  .ethnic-medallion-btn {
    width: 82px;
  }
  .medallion-frame-wrap {
    width: 76px;
    height: 76px;
  }
  .medallion-label {
    font-size: 10px;
    letter-spacing: 0.5px;
    margin-top: 8px;
  }
}

/* Dedicated Collection Page Breadcrumb & Header */
.collection-breadcrumb-bar {
  background: var(--bg-subtle);
  border-bottom: 1px solid var(--border-subtle);
  padding: 12px 0;
}
.collection-breadcrumb-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-family: var(--font-body);
}
.breadcrumb-link {
  background: none;
  border: none;
  padding: 0;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: color var(--transition-fast);
}
.breadcrumb-link:hover {
  color: var(--accent);
}
.breadcrumb-sep {
  color: var(--text-muted);
  font-size: 11px;
}
.breadcrumb-muted {
  color: var(--text-muted);
}
.breadcrumb-curr {
  color: var(--text-primary);
  font-weight: 600;
}

.collection-header-section {
  background: linear-gradient(180deg, var(--surface) 0%, var(--bg-subtle) 100%);
  border-bottom: 1px solid var(--border-subtle);
  padding: 36px 0 32px;
  text-align: center;
}
.collection-header-inner {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 24px;
}
.collection-eyebrow {
  display: inline-block;
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--accent);
  background: var(--accent-subtle);
  border: 1px solid var(--accent-border);
  padding: 4px 14px;
  border-radius: var(--radius-pill);
  margin-bottom: 12px;
}
.collection-eyebrow.sale-eyebrow {
  color: #BE123C;
  background: #FFE4E6;
  border-color: #FECDD3;
}
.collection-main-title {
  font-family: var(--font-serif);
  font-size: 38px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 10px;
  letter-spacing: -0.5px;
}
.collection-desc {
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0 0 20px;
}
.collection-meta-strip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}
.collection-count-badge {
  font-size: 13px;
  color: var(--text-secondary);
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  padding: 6px 16px;
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-xs);
}
.collection-count-badge b {
  color: var(--accent);
  font-weight: 700;
}
.collection-back-home-btn {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  padding: 6px 18px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-xs);
}
.collection-back-home-btn:hover {
  background: var(--surface);
  border-color: var(--accent-border);
  color: var(--accent);
}

@media (max-width: 768px) {
  .collection-header-section {
    padding: 24px 0 20px;
  }
  .collection-main-title {
    font-size: 26px;
  }
  .collection-desc {
    font-size: 13px;
    margin-bottom: 16px;
  }
  .collection-meta-strip {
    gap: 10px;
  }
}
/* Video Hero Section with 5 Arched Capsules */
.video-hero {
  background: linear-gradient(180deg, var(--surface) 0%, var(--bg-app) 100%);
  padding: 56px 24px 64px;
  text-align: center;
  border-bottom: 1px solid var(--border-subtle);
}
.video-hero-top-row {
  max-width: 1200px;
  margin: 0 auto 36px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.launch-offer-badge {
  display: flex;
  flex-direction: column;
  text-align: left;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent);
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-xs);
  transition: all var(--transition-base);
}
.launch-offer-badge:hover {
  box-shadow: var(--shadow-sm);
  border-color: var(--accent-border);
}
.launch-offer-title {
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.1;
}
.launch-offer-sub {
  font-family: var(--font-sans);
  font-size: 13px;
  font-style: normal;
  font-weight: 600;
  color: var(--accent);
  margin-top: 2px;
}
.hero-shop-now-pill {
  background: var(--accent);
  color: #ffffff;
  border: 1px solid var(--accent);
  text-decoration: none;
  padding: 10px 26px;
  border-radius: var(--radius-pill);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-base);
  box-shadow: var(--shadow-sm);
}
.hero-shop-now-pill:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}
.hero-shop-now-pill:active {
  background: var(--accent-active);
  transform: translateY(0);
}

/* 5 Arched Vertical Capsules Row */
.hero-capsules-container {
  display: flex;
  justify-content: center;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto 36px;
  overflow-x: auto;
  padding: 10px 4px;
  -webkit-overflow-scrolling: touch;
}
.hero-capsule-card {
  flex: 0 0 195px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform var(--transition-smooth);
}
.hero-capsule-card:hover {
  transform: translateY(-6px);
}
.capsule-frame {
  width: 100%;
  height: 310px;
  border-radius: 120px 120px var(--radius-lg) var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-md);
  background: var(--surface);
  transition: all var(--transition-smooth);
}
.hero-capsule-card:hover .capsule-frame {
  border-color: var(--accent-border);
  box-shadow: var(--shadow-lg);
}
.capsule-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
  display: block;
}
.hero-capsule-card:hover .capsule-img {
  transform: scale(1.06);
}
.capsule-tag {
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  text-align: center;
}

.hero-caption-area {
  margin-top: 16px;
}
.clickable-heading {
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.clickable-heading:hover {
  opacity: 0.95;
}
.clickable-heading:hover .hero-new-collection-title {
  color: var(--accent);
}
.hero-new-collection-title {
  font-family: var(--font-serif);
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 10px;
  letter-spacing: 1px;
  transition: color var(--transition-base);
}
.sparkle {
  color: var(--accent);
  font-size: 22px;
  vertical-align: middle;
  margin: 0 6px;
}
.hero-new-collection-sub {
  font-family: var(--font-sans);
  font-size: 15px;
  color: var(--text-secondary);
  margin: 0 auto;
  max-width: 650px;
  line-height: 1.6;
  font-weight: 400;
}
.view-product-link-text {
  color: var(--accent);
  font-weight: 600;
  text-decoration: underline;
  margin-left: 4px;
  cursor: pointer;
}

/* Featured Row Section: "NEW COLLECTION AT 10% OFF" */
.featured-row-section {
  padding: 64px 24px;
  max-width: 1200px;
  margin: 0 auto;
}
.featured-row-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-subtle);
}
.featured-row-header h2 {
  font-family: var(--font-serif);
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  letter-spacing: 0.5px;
}
.featured-view-all-link {
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  text-decoration: none;
  background: transparent;
  border: none;
  border-bottom: 1.5px solid var(--accent);
  padding: 0 0 2px;
  cursor: pointer;
  transition: all var(--transition-fast);
}
.featured-view-all-link:hover {
  color: var(--accent-hover);
  border-color: var(--accent-hover);
}
.featured-cards-carousel {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 20px;
}
.featured-mini-card {
  background: var(--surface);
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-xs);
  cursor: pointer;
  transition: transform var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base);
}
.featured-mini-card:hover {
  transform: translateY(-4px);
  border-color: var(--border-default);
  box-shadow: var(--shadow-md);
}
.mini-card-img-wrap {
  position: relative;
  height: 250px;
  overflow: hidden;
  background: var(--bg-subtle);
}
.ten-off-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--accent);
  color: #ffffff;
  border-radius: var(--radius-sm);
  padding: 4px 8px;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.1;
  z-index: 2;
  box-shadow: var(--shadow-xs);
}
.mini-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.featured-mini-card:hover .mini-card-img {
  transform: scale(1.06);
}
.mini-card-body {
  padding: 14px 16px;
}
.mini-card-cat {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--accent);
  letter-spacing: 0.5px;
}
.mini-card-body h4 {
  margin: 6px 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mini-card-price {
  font-size: 14px;
}
.mini-card-price b {
  color: var(--accent);
  font-weight: 700;
}
.mini-card-price s {
  color: var(--text-muted);
  font-size: 12px;
  margin-left: 6px;
}

/* Section: "Dupattas By Colors" */
.colors-section {
  background: var(--bg-subtle);
  padding: 72px 24px;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.colors-header {
  text-align: center;
  max-width: 600px;
  margin: 0 auto 40px;
}
.colors-header h2 {
  font-family: var(--font-serif);
  font-size: 38px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 10px;
  letter-spacing: 0.5px;
}
.colors-header p {
  font-size: 15px;
  color: var(--text-secondary);
  margin: 0;
}
.colors-swatches-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 16px;
  max-width: 1200px;
  margin: 0 auto 40px;
}
.color-swatch-card {
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: transform var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base);
  box-shadow: var(--shadow-xs);
  text-align: center;
  background: var(--surface);
}
.color-swatch-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent-border);
  box-shadow: var(--shadow-md);
}
.swatch-img-wrapper {
  height: 120px;
  overflow: hidden;
}
.swatch-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}
.color-swatch-card:hover .swatch-img {
  transform: scale(1.07);
}
.swatch-name-bar {
  padding: 9px 6px;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0.8px;
  text-transform: uppercase;
  background: var(--surface);
  border-top: 1px solid var(--border-subtle);
}

.heritage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
}
.heritage-card {
  position: relative;
  height: 190px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-subtle);
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}
.heritage-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
.heritage-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}
.heritage-card:hover .heritage-img {
  transform: scale(1.06);
}
.heritage-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.2) 60%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 22px;
  color: #ffffff;
}
.heritage-overlay h3 {
  font-family: var(--font-serif);
  font-size: 24px;
  margin: 0 0 4px;
  color: #ffffff;
}
.heritage-overlay span {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-border);
}

/* Process Section (Dupattastic Style) */
.process-section {
  background: var(--surface);
  padding: 72px 24px;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.process-container {
  max-width: 1200px;
  margin: 0 auto;
}
.process-header {
  text-align: center;
  max-width: 680px;
  margin: 0 auto 44px;
}
.process-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--accent);
  display: block;
  margin-bottom: 8px;
}
.process-header h2 {
  font-family: var(--font-serif);
  font-size: 36px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 12px;
  letter-spacing: 0.5px;
}
.process-sub-desc {
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}
.process-steps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 44px;
}
.process-step-card {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 28px 22px;
  position: relative;
  transition: transform var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base);
  box-shadow: var(--shadow-xs);
}
.process-step-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--accent-border);
}
.process-step-number {
  position: absolute;
  top: 18px;
  right: 18px;
  font-family: var(--font-serif);
  font-size: 26px;
  font-weight: 700;
  color: var(--border-default);
}
.process-step-icon {
  font-size: 30px;
  margin-bottom: 14px;
}
.process-step-card h3 {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px;
}
.process-step-card p {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

/* Order Flow Banner */
.order-flow-banner {
  background: #0F172A;
  color: #ffffff;
  border-radius: var(--radius-lg);
  padding: 36px 32px;
  border: 1px solid #1E293B;
  box-shadow: var(--shadow-md);
}
.order-flow-title {
  text-align: center;
  margin-bottom: 28px;
}
.order-flow-tag {
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: 700;
  color: var(--accent-border);
  display: block;
  margin-bottom: 6px;
  text-transform: uppercase;
}
.order-flow-title h3 {
  font-family: var(--font-serif);
  font-size: 28px;
  color: #ffffff;
  margin: 0;
  letter-spacing: 0.5px;
}
.order-flow-steps {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.order-flow-item {
  flex: 1;
  min-width: 200px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  padding: 18px;
  display: flex;
  flex-direction: column;
}
.flow-badge {
  background: var(--accent);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  display: inline-block;
  align-self: flex-start;
  margin-bottom: 10px;
  letter-spacing: 0.5px;
}
.order-flow-item b {
  font-size: 14px;
  color: #ffffff;
  margin-bottom: 4px;
  font-weight: 600;
}
.order-flow-item small {
  font-size: 12px;
  color: #94A3B8;
  line-height: 1.5;
}
.flow-arrow {
  color: var(--accent-border);
  font-size: 18px;
}
@media (max-width: 768px) {
  .flow-arrow {
    display: none;
  }
}

/* Methods Showcase Grid (Dupattastic Style) */
.methods-showcase-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 32px;
}
@media (max-width: 820px) {
  .methods-showcase-grid {
    grid-template-columns: 1fr;
  }
}
.method-box {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 28px;
  box-shadow: var(--shadow-xs);
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}
.method-box:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}
.method-icon-title {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-subtle);
}
.method-icon {
  font-size: 26px;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.method-icon-title h4 {
  font-family: var(--font-serif);
  font-size: 22px;
  color: var(--text-primary);
  margin: 0;
}
.method-icon-title small {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.method-list {
  list-style: none;
  padding: 0;
  margin: 0 0 18px;
}
.method-list li {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 10px;
  position: relative;
  padding-left: 18px;
}
.method-list li::before {
  content: "•";
  color: var(--accent);
  font-size: 18px;
  position: absolute;
  left: 0;
  top: -2px;
}
.pay-badges-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed var(--border-subtle);
}
.p-badge {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: var(--radius-sm);
  letter-spacing: 0.5px;
}

/* Footer Payment Strip */
.foot-payment-strip {
  margin: 24px auto 20px;
  padding: 16px 24px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  max-width: 680px;
}
.strip-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}
.foot-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}
.foot-p-pill {
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-xs);
}

/* Customer Testimonials Section */
.testimonials-section {
  padding: 72px 24px;
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}
.testimonials-header {
  margin-bottom: 40px;
}
.testimonials-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: var(--accent);
  display: block;
  margin-bottom: 8px;
}
.testimonials-header h2 {
  font-family: var(--font-serif);
  font-size: 36px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  letter-spacing: 0.5px;
}
.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  text-align: left;
}
.testimonial-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 28px 24px;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-xs);
  display: flex;
  flex-direction: column;
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}
.testimonial-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}
.t-rating {
  font-size: 15px;
  margin-bottom: 12px;
}
.t-quote {
  font-family: var(--font-serif);
  font-size: 18px;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0 0 16px;
  flex: 1;
  font-style: italic;
}
.t-author b {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.t-author small {
  font-size: 12px;
  color: var(--text-muted);
}



/* Section Labels & Headings */
.section-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: 8px;
}
.section-label::before,
.section-label::after {
  content: '';
  width: 20px;
  height: 1px;
  background: var(--gold);
  opacity: 0.6;
}

/* Shop Section */
.shop {
  max-width: 1200px;
  margin: 0 auto;
  padding: 64px 24px 72px;
}
.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}
.shop-header h2 {
  font-family: var(--font-serif);
  font-size: clamp(30px, 4vw, 42px);
  font-weight: 700;
  margin: 0 0 6px;
  color: var(--text-primary);
  line-height: 1.15;
}
.shop-header p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 15px;
}
.shop-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.item-count {
  background: var(--accent-subtle);
  color: var(--accent);
  border: 1px solid var(--accent-border);
  padding: 6px 16px;
  border-radius: var(--radius-pill);
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.3px;
}

/* Shop Top Control Bar */
.shop-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 12px 18px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-xs);
  flex-wrap: wrap;
}
.shop-top-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1 1 320px;
}
.shop-top-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

/* Filter Toggle Button */
.filter-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border-default);
  padding: 8px 18px;
  border-radius: var(--radius-pill);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}
.filter-toggle-btn:hover, .filter-toggle-btn.has-filters {
  background: var(--accent-subtle);
  color: var(--accent);
  border-color: var(--accent);
}
.filter-btn-icon {
  font-size: 15px;
}
.filter-badge {
  background: var(--accent);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Compact Search */
.search-box-compact {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 200px;
}
.search-input-compact {
  width: 100%;
  padding: 9px 36px 9px 38px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-pill);
  font-family: var(--font-sans);
  font-size: 13px;
  color: var(--text-primary);
  background: var(--bg-subtle);
  transition: all var(--transition-base);
  box-sizing: border-box;
}
.search-input-compact:focus {
  border-color: var(--accent);
  background: var(--surface);
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}

/* Compact Chips & Sort */
.chips-compact {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.chips-compact .chip {
  padding: 6px 14px;
  font-size: 12px;
  border-radius: var(--radius-pill);
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}
.chips-compact .chip.on {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
}

.sort-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sort-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}
.styled-select-compact {
  appearance: none;
  -webkit-appearance: none;
  background-color: var(--surface);
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%237A1C2E' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 10px 7px;
  padding: 8px 32px 8px 12px;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.styled-select-compact:focus {
  border-color: var(--accent);
  outline: none;
  box-shadow: 0 0 0 2px var(--accent-ring);
}

/* Active Filter Pills Bar */
.active-filters-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  background: var(--accent-subtle);
  border: 1px solid var(--accent-border);
  border-radius: var(--radius-md);
  padding: 10px 16px;
  margin-bottom: 20px;
  animation: dropdownFadeIn 0.2s ease-out;
}
.active-filters-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--accent);
  margin-right: 4px;
}
.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}
.filter-pill b {
  font-weight: 600;
  color: var(--text-primary);
}
.filter-pill button {
  background: var(--danger-subtle);
  color: var(--danger);
  border: none;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 9px;
  font-weight: 800;
  padding: 0;
  transition: all 0.15s;
}
.filter-pill button:hover {
  background: var(--danger);
  color: #ffffff;
}
.clear-all-pill-btn {
  background: var(--danger-subtle);
  color: var(--danger);
  border: 1px solid var(--danger-border);
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  margin-left: auto;
  transition: all var(--transition-fast);
}
.clear-all-pill-btn:hover {
  background: var(--danger);
  color: #ffffff;
}

/* 2-Column Shop Layout */
.shop-layout {
  display: flex;
  align-items: flex-start;
  gap: 28px;
  position: relative;
}

/* Filter Sidebar (Desktop) */
.filter-sidebar {
  width: 280px;
  flex-shrink: 0;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 22px;
  box-shadow: var(--shadow-xs);
  position: sticky;
  top: 90px;
  max-height: calc(100vh - 110px);
  overflow-y: auto;
  transition: all var(--transition-base);
  box-sizing: border-box;
}
.filter-sidebar.hidden-desktop {
  display: none;
}
.filter-sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 12px;
  margin-bottom: 18px;
}
.filter-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.filter-title-group h3 {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 22px;
  color: var(--text-primary);
  font-weight: 700;
}
.sidebar-reset-btn {
  background: var(--danger-subtle);
  color: var(--danger);
  border: none;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.sidebar-reset-btn:hover {
  background: var(--danger);
  color: #fff;
}
.drawer-close-btn {
  display: none;
  background: var(--bg-subtle);
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-secondary);
  cursor: pointer;
}

/* Filter Sections */
.filter-section {
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 18px;
  margin-bottom: 18px;
}
.filter-section:last-of-type {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0;
}
.filter-section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-primary);
  margin-bottom: 12px;
}
.filter-val-badge {
  background: var(--accent-subtle);
  color: var(--accent);
  border: 1px solid var(--accent-border);
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  font-size: 10px;
  font-weight: 700;
  text-transform: none;
}

/* Checkbox and Radio Options */
.filter-options-list, .filter-radio-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.filter-checkbox-label, .filter-radio-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  transition: color var(--transition-fast);
  user-select: none;
}
.filter-checkbox-label:hover, .filter-radio-label:hover {
  color: var(--accent);
}
.custom-checkbox, .custom-radio {
  width: 17px;
  height: 17px;
  accent-color: var(--accent);
  cursor: pointer;
  margin: 0;
}
.filter-checkbox-text, .filter-radio-text {
  flex: 1;
  font-weight: 500;
}
.filter-count {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
}

/* Price Range Slider */
.price-slider {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
  margin-bottom: 6px;
}
.slider-limits {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
  margin-bottom: 12px;
}
.price-preset-pills, .discount-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.preset-pill {
  flex: 1 1 50px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  padding: 6px 8px;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  text-align: center;
  transition: all var(--transition-fast);
  white-space: nowrap;
}
.preset-pill:hover {
  border-color: var(--accent-border);
  color: var(--accent);
}
.preset-pill.active {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
  font-weight: 600;
}
.drawer-footer-action {
  display: none;
}

/* Products Column */
.products-column {
  flex: 1;
  min-width: 0;
}
.column-results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}
.results-text {
  font-size: 13px;
  color: var(--text-secondary);
}
.results-text b {
  color: var(--text-primary);
}
.show-filters-link {
  background: none;
  border: none;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  cursor: pointer;
  text-decoration: underline;
}

/* Scrim for Mobile Filter Drawer */
.filter-scrim {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  z-index: 998;
  animation: dropdownFadeIn 0.2s ease-out;
}

/* Empty Search / Filter State */
.empty-results-box {
  background: var(--surface);
  border-radius: var(--radius-lg);
  border: 1.5px dashed var(--border-default);
  padding: 60px 24px;
  text-align: center;
  margin: 30px 0;
}
.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
  opacity: 0.8;
}
.empty-results-box h3 {
  font-family: var(--font-serif);
  font-size: 28px;
  color: var(--text-primary);
  margin: 0 0 8px;
}
.empty-results-box p {
  color: var(--text-muted);
  font-size: 14px;
  margin: 0 0 24px;
}

/* Category Filters */
.chips {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 32px;
}
.chip {
  border: 1px solid var(--border-subtle);
  background: var(--surface);
  color: var(--text-secondary);
  padding: 8px 20px;
  border-radius: var(--radius-pill);
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-xs);
}
.chip:hover {
  border-color: var(--accent-border);
  color: var(--accent);
}
.chip.on {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
  box-shadow: var(--shadow-sm);
}

/* Product Cards Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}
.card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-xs);
  transition: transform var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base);
  display: flex;
  flex-direction: column;
}
.card:hover {
  transform: translateY(-4px);
  border-color: var(--border-default);
  box-shadow: var(--shadow-md);
}

.product-img-wrapper {
  height: 270px;
  position: relative;
  overflow: hidden;
  background: var(--bg-subtle);
  cursor: pointer;
}
.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.card:hover .product-img {
  transform: scale(1.06);
}

.product-code-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(15, 23, 42, 0.88);
  backdrop-filter: blur(4px);
  color: #ffffff;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  z-index: 2;
}
.product-code-badge.inline {
  position: static;
  display: inline-block;
  margin-bottom: 10px;
}
.product-cut-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(4px);
  color: var(--text-primary);
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
  border: 1px solid var(--border-subtle);
  z-index: 2;
  box-shadow: var(--shadow-xs);
}

.product-stock-badge.out {
  position: absolute;
  top: 42px;
  left: 12px;
  background: var(--danger);
  color: #ffffff;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  z-index: 2;
  box-shadow: var(--shadow-xs);
}
.add.out-of-stock {
  background: var(--bg-muted) !important;
  color: var(--text-muted) !important;
  cursor: not-allowed !important;
  box-shadow: none !important;
}

/* Floating Actions Overlay on Product Photo */
.card-img-actions-overlay {
  position: absolute;
  bottom: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 4;
}
.card-quick-zoom-btn {
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 5px 11px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-fast);
}
.card-quick-zoom-btn:hover {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
  transform: translateY(-1px);
}
.modal-zoom-pill {
  position: absolute;
  bottom: 14px;
  right: 14px;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  color: #ffffff;
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.2);
  pointer-events: none;
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-fast);
}
.modal-img-col:hover .modal-zoom-pill {
  background: var(--accent);
  color: #ffffff;
}
.img-details-arrow {
  position: static;
  background: rgba(15, 23, 42, 0.85);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-fast);
}
.img-details-arrow .arrow-icon {
  font-size: 13px;
  transition: transform var(--transition-fast);
}
.card:hover .img-details-arrow {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
}
.card:hover .img-details-arrow .arrow-icon {
  transform: translateX(3px);
}

.card-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* Card Top Meta Row with Details Arrow Link */
.card-top-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
}
.fabric-tag {
  font-size: 11px;
  color: var(--accent);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}
.details-arrow-link {
  background: none;
  border: none;
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}
.details-arrow-link:hover {
  color: var(--accent);
  background: var(--accent-subtle);
}
.details-arrow-link .arrow-symbol {
  font-size: 14px;
  transition: transform var(--transition-fast);
  color: var(--accent);
}
.details-arrow-link:hover .arrow-symbol {
  transform: translateX(3px);
}

.card h3 {
  font-family: var(--font-serif);
  font-size: 20px;
  line-height: 1.25;
  margin: 6px 0;
  font-weight: 700;
  color: var(--text-primary);
  cursor: pointer;
  transition: color var(--transition-fast);
}
.card h3:hover {
  color: var(--accent);
}
.card-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0 0 14px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.price-row {
  margin-bottom: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}
.price {
  font-size: 17px;
}
.price b {
  color: var(--accent);
  font-weight: 700;
}
.price s {
  color: var(--text-muted);
  margin: 0 6px;
  font-size: 13px;
}
.off {
  color: var(--accent);
  font-weight: 700;
  font-size: 11px;
  background: var(--accent-subtle);
  border: 1px solid var(--accent-border);
  padding: 2px 7px;
  border-radius: var(--radius-sm);
}

.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.add {
  flex: 1;
  padding: 10px 16px;
  border: none;
  background: var(--accent);
  color: #fff;
  border-radius: var(--radius-pill);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  box-shadow: var(--shadow-xs);
  transition: all var(--transition-fast);
}
.add:hover {
  background: var(--accent-hover);
  color: #fff;
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}

/* Details Action Button with Arrow in Card */
.card-details-arrow-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: var(--surface);
  border: 1px solid var(--border-default);
  color: var(--text-primary);
  padding: 9px 14px;
  border-radius: var(--radius-pill);
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}
.card-details-arrow-btn:hover {
  background: var(--accent-subtle);
  color: var(--accent);
  border-color: var(--accent);
}
.card-details-arrow-btn .btn-arrow-icon {
  font-size: 12px;
  color: var(--accent);
  transition: transform var(--transition-fast);
}
.card-details-arrow-btn:hover .btn-arrow-icon {
  transform: translateX(3px);
}

.card-wa-btn {
  background: #25D366;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  text-decoration: none;
  font-size: 16px;
  box-shadow: var(--shadow-xs);
  transition: transform var(--transition-fast);
  flex-shrink: 0;
}
.card-wa-btn:hover {
  transform: scale(1.06);
}

/* Modal Lightbox with Navigation Arrows */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(13, 26, 68, 0.88);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

/* Floating Navigation Arrows in Modal */
.modal-nav-arrow {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--gold);
  color: var(--navy);
  font-size: 24px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
  z-index: 1020;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.modal-nav-arrow:hover {
  background: var(--navy);
  color: #ffffff;
  border-color: var(--gold-light);
  transform: translateY(-50%) scale(1.12);
}
.modal-nav-arrow.prev-arrow {
  left: 28px;
}
.modal-nav-arrow.next-arrow {
  right: 28px;
}

.modal-content {
  background: #ffffff;
  border-radius: 20px;
  max-width: 860px;
  width: 100%;
  max-height: 90vh;
  overflow: auto;
  display: flex;
  flex-wrap: wrap;
  position: relative;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.5);
  border: 2px solid var(--gold);
  animation: dropdownFade 0.25s ease-out;
}
.modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  background: #ffffff;
  border: 1.5px solid var(--gold);
  color: var(--navy);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.modal-close:hover {
  background: #fee2e2;
  color: #b91c1c;
  border-color: #b91c1c;
}
.modal-img-col {
  flex: 1 1 360px;
  background: #fdf8f0;
}
.modal-img {
  width: 100%;
  height: 100%;
  max-height: 520px;
  object-fit: cover;
  display: block;
}
.modal-info {
  flex: 1 1 360px;
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
}
.modal-badge-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.modal-item-counter {
  font-size: 11px;
  font-weight: 700;
  color: var(--gold-dark);
  text-transform: uppercase;
  letter-spacing: 1px;
}
.modal-info h3 {
  font-size: 26px;
  margin: 8px 0 10px;
  font-family: 'Cormorant', serif;
  color: var(--navy);
  line-height: 1.2;
}
.modal-specs {
  font-size: 13px;
  color: var(--navy);
  margin: 0 0 10px;
  background: #f8fafc;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
.modal-desc {
  color: #4b5563;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 16px;
}
.modal-price {
  font-size: 20px;
  margin-bottom: 18px;
  padding: 10px 0;
  border-top: 1px solid rgba(200, 150, 62, 0.2);
  border-bottom: 1px solid rgba(200, 150, 62, 0.2);
}

/* Wholesale Specs Grid in Modal */
.modal-wholesale-specs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 10px;
  margin-bottom: 22px;
}
.modal-spec-cell {
  background: #fdf8f0;
  border: 1px solid rgba(200, 150, 62, 0.35);
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
}
.spec-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b;
  letter-spacing: 0.5px;
}
.modal-spec-cell b {
  font-size: 12px;
  color: var(--navy);
  margin-top: 2px;
}
.modal-btn-row {
  display: flex;
  gap: 12px;
  margin-top: auto;
  flex-wrap: wrap;
}

/* Showroom Section */
.showroom-section {
  background: var(--surface);
  padding: 72px 24px;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}
.showroom-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 48px;
  flex-wrap: wrap;
}
.showroom-info {
  flex: 1 1 400px;
}
.showroom-info h2 {
  font-family: var(--font-serif);
  font-size: 36px;
  font-weight: 700;
  margin: 8px 0 14px;
  color: var(--text-primary);
}
.contact-details {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 14px;
  color: var(--text-secondary);
}
.contact-details a {
  color: var(--accent);
  font-weight: 600;
  text-decoration: none;
}
.contact-details a:hover {
  text-decoration: underline;
}
.showroom-map {
  flex: 1 1 400px;
  box-shadow: var(--shadow-md);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-subtle);
}

/* Footer */
.foot {
  background: var(--surface);
  color: var(--text-secondary);
  text-align: center;
  padding: 64px 24px 36px;
  border-top: 1px solid var(--border-subtle);
}
.foot-logo {
  height: 52px;
  width: auto;
  border-radius: var(--radius-sm);
  background: #fff;
  padding: 4px;
  border: 1px solid var(--border-subtle);
  margin-bottom: 14px;
  box-shadow: var(--shadow-xs);
  display: inline-block;
}
.slogan {
  color: var(--accent);
  font-weight: 700;
  letter-spacing: 2px;
  font-size: 12px;
  text-transform: uppercase;
  margin: 4px 0 6px !important;
}
.foot-brand {
  font-family: var(--font-serif);
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 4px 0;
}
.subfoot {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 24px !important;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
}
.foot-links {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.foot-links a {
  color: var(--text-secondary);
  font-weight: 500;
  text-decoration: none;
  font-size: 14px;
  transition: color var(--transition-fast);
}
.foot-links a:hover {
  color: var(--accent);
}
.copyright {
  font-size: 12px;
  color: var(--text-muted);
  margin: 16px 0 0;
}

/* Bag Drawer */
.scrim {
  position: fixed;
  inset: 0;
  background: rgba(28, 25, 23, 0.65);
  backdrop-filter: blur(4px);
  z-index: 99998;
}
.drawer {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  width: min(440px, 100%);
  background: #ffffff;
  z-index: 99999;
  padding: 24px 28px;
  transform: translateX(100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-shadow: -10px 0 35px rgba(0, 0, 0, 0.25);
}
.drawer.open {
  transform: none;
}
.dhead {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(197, 160, 89, 0.3);
}
.dhead h2 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 24px;
  font-weight: 600;
  color: #7A1C2E;
  margin: 0;
  letter-spacing: 0.5px;
}
.dhead button {
  background: #FAF8F5;
  border: 1px solid #E8E2D9;
  border-radius: 4px;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #57534E;
  transition: all 0.15s ease;
}
.dhead button:hover {
  background: #7A1C2E;
  color: #ffffff;
  border-color: #7A1C2E;
}
.bag-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 50px 16px;
  margin: auto 0;
}
.bag-empty-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #FAF8F5;
  border: 1px solid rgba(197, 160, 89, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
}
.bag-empty-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 24px;
  font-weight: 600;
  color: #1C1917;
  margin: 0 0 10px;
}
.bag-empty-sub {
  font-size: 13px;
  line-height: 1.6;
  color: #78716C;
  max-width: 290px;
  margin: 0 0 24px;
}
.bag-empty-cta {
  background: #7A1C2E;
  color: #FFFFFF;
  border: none;
  border-radius: 4px;
  padding: 12px 24px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.15s ease;
}
.bag-empty-cta:hover {
  background: #5F1322;
}
.line {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f3f4f6;
}
.mini-img {
  width: 60px;
  height: 80px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid rgba(197, 160, 89, 0.4);
}
.mini-code {
  font-size: 11px;
  font-weight: 600;
  color: #C5A059;
  letter-spacing: 0.5px;
}
.mini-name {
  font-size: 14px;
  font-weight: 500;
  color: #1C1917;
  display: block;
}
.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.info small {
  color: #6b7280;
  font-weight: 500;
}
.qty {
  display: flex;
  align-items: center;
  gap: 8px;
}
.qty button {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  border: 1px solid #E8E2D9;
  background: #FAF8F5;
  cursor: pointer;
  font-weight: bold;
  color: #1C1917;
  transition: all 0.15s ease;
}
.qty button:hover {
  background: #7A1C2E;
  color: #ffffff;
  border-color: #7A1C2E;
}
.total {
  display: flex;
  justify-content: space-between;
  padding: 20px 0;
  font-size: 19px;
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-weight: 700;
  color: #1C1917;
  border-top: 1px solid rgba(197, 160, 89, 0.3);
}
.empty {
  color: #6b7280;
  margin-top: 32px;
  text-align: center;
  line-height: 1.6;
}

/* =========================================================================
   6. RESPONSIVE BREAKPOINTS
   ========================================================================= */
@media (max-width: 992px) {
  .header-top-row {
    padding: 10px 16px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .header-center-brand {
    order: 1;
  }
  .header-right-actions {
    order: 2;
    gap: 8px;
    margin-left: auto;
  }
  .header-search-wrap {
    order: 3;
    width: 100%;
    max-width: 100%;
    margin: 4px 0 0;
  }
  .header-search-bar {
    max-width: 100%;
    display: flex;
  }
  .header-main-nav {
    overflow-x: auto;
    white-space: nowrap;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    justify-content: flex-start;
    padding: 6px 16px;
  }
  .header-main-nav::-webkit-scrollbar {
    display: none;
  }
  .nav-container-centered {
    justify-content: flex-start;
    flex-wrap: nowrap;
    gap: 6px;
    width: max-content;
  }
  .top {
    flex-wrap: wrap;
    gap: 12px;
    padding: 12px 18px;
  }
  .main-nav {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    overflow-x: auto;
    padding-bottom: 6px;
    gap: 4px;
    -webkit-overflow-scrolling: touch;
  }
  .shop-layout {
    flex-direction: column;
  }
  .filter-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 320px;
    max-width: 86vw;
    height: 100vh;
    max-height: 100vh;
    z-index: 1001;
    transform: translateX(-105%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 10px 0 40px rgba(0, 0, 0, 0.35);
    border-radius: 0 20px 20px 0;
    display: flex !important;
    flex-direction: column;
  }
  .filter-sidebar.drawer-open {
    transform: translateX(0);
  }
  .drawer-close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .drawer-footer-action {
    display: block;
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid #f1f5f9;
  }
  .shop-top-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .shop-top-left, .shop-top-right {
    width: 100%;
    justify-content: space-between;
  }
  .modal-nav-arrow {
    width: 42px;
    height: 42px;
    font-size: 18px;
  }
  .modal-nav-arrow.prev-arrow {
    left: 8px;
  }
  .modal-nav-arrow.next-arrow {
    right: 8px;
  }
}

@media (max-width: 580px) {
  .modal-nav-arrow {
    display: none;
  }
  .hero-stats-row {
    gap: 16px;
  }
  .hstat b {
    font-size: 20px;
  }
  .shop-top-right {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .sort-wrapper {
    justify-content: space-between;
  }
  .auth-header-btns .btn-auth-nav {
    padding: 6px 10px;
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .drawer { transition: none; }
  .filter-sidebar { transition: none; }
}

/* Storefront Lightbox Zoom Styles */
.pp-lightbox-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 14, 0.96);
  backdrop-filter: blur(14px);
  z-index: 999999;
  display: flex;
  flex-direction: column;
  animation: ppFadeIn 0.2s ease-out;
}
@keyframes ppFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.pp-lightbox-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.pp-lightbox-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 28px;
  background: rgba(18, 18, 22, 0.85);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  color: #ffffff;
  z-index: 10;
  flex-wrap: wrap;
  gap: 12px;
}
.pp-lightbox-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}
.pp-lightbox-badge {
  background: var(--gold, #C8963E);
  color: #111111;
  font-weight: 800;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
  letter-spacing: 1px;
}
.pp-lightbox-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.5px;
}
.pp-lightbox-subtitle {
  color: #94a3b8;
  font-size: 13px;
}
.pp-lightbox-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pp-lightbox-tool-btn {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  padding: 7px 14px;
  border-radius: 50px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}
.pp-lightbox-tool-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}
.pp-lightbox-tool-btn.reset {
  color: #cbd5e1;
}
.pp-zoom-level-badge {
  background: #1e293b;
  color: #fbbf24;
  font-weight: 800;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 50px;
  border: 1px solid rgba(251, 191, 36, 0.35);
  min-width: 52px;
  text-align: center;
}
.pp-lightbox-close-btn {
  background: #dc2626;
  border: none;
  color: #ffffff;
  font-weight: 800;
  font-size: 13px;
  padding: 8px 18px;
  border-radius: 50px;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
}
.pp-lightbox-close-btn:hover {
  background: #ef4444;
  transform: scale(1.05);
}
.pp-lightbox-stage {
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  user-select: none;
}
.pp-lightbox-img {
  max-width: 82vw;
  max-height: 78vh;
  object-fit: contain;
  border-radius: 10px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7);
  user-select: none;
}
.pp-lightbox-hint {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(18, 18, 22, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #cbd5e1;
  font-size: 12px;
  font-weight: 500;
  padding: 6px 18px;
  border-radius: 50px;
  pointer-events: none;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
}

/* =========================================================================
   SADALA CULTURE LUXURY ETHNIC E-COMMERCE STYLES
   ========================================================================= */
.header-icon-label-btn {
  background: transparent;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #1E293B;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 4px;
  transition: background 0.2s, color 0.2s;
}
.header-icon-label-btn:hover, .header-icon-label-btn.active {
  background: #F1F5F9;
  color: #0F172A;
}

.header-search-slide-bar {
  width: 100%;
  background: #FFFFFF;
  border-bottom: 1px solid #E2E8F0;
  padding: 12px 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}
.header-search-slide-inner {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
}
.header-search-slide-inner input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  font-family: inherit;
  color: #0F172A;
  background: transparent;
}
.search-close-btn {
  background: none;
  border: none;
  color: #64748B;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 8px;
}
.search-close-btn:hover {
  color: #0F172A;
}

.menu-scrim {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(2px);
  z-index: 1000;
}
.menu-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 360px;
  max-width: 88vw;
  background: #FFFFFF;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
  transform: translateX(-100%);
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.menu-drawer.open {
  transform: translateX(0);
}
.menu-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #E2E8F0;
}
.menu-drawer-title {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #0F172A;
}
.menu-drawer-close {
  background: none;
  border: none;
  font-size: 18px;
  color: #64748B;
  cursor: pointer;
  padding: 4px 8px;
}
.menu-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.menu-drawer-search {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  padding: 8px 12px;
}
.menu-drawer-search input {
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  flex: 1;
}
.menu-all-dupattas-card {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  background: linear-gradient(135deg, rgba(122, 28, 46, 0.05), rgba(197, 160, 89, 0.12));
  border: 1px solid rgba(197, 160, 89, 0.45);
  border-radius: 8px;
  padding: 12px 14px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
}
.menu-all-dupattas-card:hover {
  background: linear-gradient(135deg, rgba(122, 28, 46, 0.1), rgba(197, 160, 89, 0.2));
  border-color: #7A1C2E;
  transform: translateY(-1px);
}
.menu-all-dupattas-card.active {
  border-color: #7A1C2E;
  background: rgba(122, 28, 46, 0.08);
}
.menu-all-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}
.menu-all-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.menu-all-title {
  font-family: 'Cormorant', Georgia, serif;
  font-size: 17px;
  font-weight: 700;
  color: #7A1C2E;
  letter-spacing: 0.5px;
}
.menu-all-sub {
  font-size: 11px;
  color: #78716C;
  font-weight: 500;
}
.menu-drawer-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: #94A3B8;
  margin-bottom: 10px;
}
.menu-category-link {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: none;
  border: none;
  padding: 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: #1E293B;
  cursor: pointer;
  border-bottom: 1px solid #F1F5F9;
  transition: color 0.15s, padding-left 0.15s;
}
.menu-category-link:hover {
  color: #7A1C2E;
  padding-left: 6px;
}
.menu-category-link.sale-link {
  color: #E11D48;
  font-weight: 700;
}
.menu-category-link.active-link {
  color: #7A1C2E;
  font-weight: 700;
}
.menu-item-tag {
  font-size: 11px;
  color: #78716C;
  font-weight: 500;
}
.menu-sale-badge {
  background: #FFE4E6;
  color: #E11D48;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
}
.menu-arrow {
  color: #94A3B8;
  font-size: 16px;
}
/* Luxury Accordion in Menu Drawer */
.menu-accordion-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}
.menu-accordion-card {
  border: 1px solid #E8E5DF;
  border-radius: 10px;
  background: #FFFFFF;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
}
.menu-accordion-card:hover {
  border-color: #D6D0C4;
}
.menu-accordion-card.open {
  background: #FAF8F5;
  border-color: rgba(197, 160, 89, 0.45);
  box-shadow: 0 2px 12px rgba(122, 28, 46, 0.04);
}
.menu-accordion-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease;
}
.menu-accordion-btn:hover {
  background: rgba(122, 28, 46, 0.02);
}
.menu-accordion-title {
  font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.8px;
  color: #1C1917;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.menu-accordion-card.open .menu-accordion-title {
  color: #7A1C2E;
}
.menu-accordion-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}
.menu-accordion-badge {
  font-size: 10.5px;
  font-weight: 600;
  color: #8C7A58;
  background: rgba(197, 160, 89, 0.14);
  padding: 2px 8px;
  border-radius: 12px;
  letter-spacing: 0.3px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.menu-accordion-chevron {
  color: #8C7A58;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.2s ease;
}
.menu-accordion-card.open .menu-accordion-chevron {
  color: #7A1C2E;
  transform: rotate(180deg);
}
.menu-accordion-list {
  padding: 4px 8px 8px 8px;
  border-top: 1px solid rgba(197, 160, 89, 0.2);
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: #FAF8F5;
}
.menu-accordion-subitem {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  border: none;
  border-bottom: 1px solid rgba(197, 160, 89, 0.12);
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  transition: all 0.18s ease;
}
.menu-accordion-subitem:last-child {
  border-bottom: none;
}
.menu-accordion-subitem:hover {
  background: rgba(122, 28, 46, 0.05);
  padding-left: 15px;
}
.menu-accordion-subitem.active {
  background: rgba(122, 28, 46, 0.08);
}
.menu-subitem-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  flex: 1;
  min-width: 0;
}
.menu-subitem-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #1C1917;
  letter-spacing: 0.2px;
  line-height: 1.3;
}
.menu-accordion-subitem:hover .menu-subitem-title,
.menu-accordion-subitem.active .menu-subitem-title {
  color: #7A1C2E;
}
.menu-subitem-tag {
  font-size: 11px;
  color: #8C7A6B;
  font-weight: 400;
  line-height: 1.25;
}
.menu-subitem-arrow {
  font-size: 14px;
  color: #C5A059;
  opacity: 0.5;
  margin-left: 8px;
  flex-shrink: 0;
  transition: opacity 0.18s, transform 0.18s, color 0.18s;
}
.menu-accordion-subitem:hover .menu-subitem-arrow {
  opacity: 1;
  color: #7A1C2E;
  transform: translateX(3px);
}
.menu-drawer-footer {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #E2E8F0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.menu-footer-link {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  padding: 6px 0;
}
.menu-footer-link:hover {
  color: #0F172A;
}
.menu-showroom-contact {
  margin-top: 10px;
  padding: 12px;
  background: #F8FAFC;
  border-radius: 6px;
  font-size: 12px;
  color: #64748B;
}
.menu-showroom-contact b {
  display: block;
  color: #1E293B;
  margin-bottom: 2px;
}

/* Hero Section - Authentic Indian Boutique Editorial (Unslop) */
.sadala-hero {
  background: #231C18;
  color: #FFFFFF;
  padding: 100px 24px 84px;
  text-align: center;
  position: relative;
  overflow: hidden;
  min-height: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sadala-hero-slides-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  overflow: hidden;
}
.hero-bg-slide {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-size: cover;
  background-position: center center;
  opacity: 0;
  transform: scale(1.04);
  transition: opacity 1.2s ease-in-out, transform 4s ease-out;
  pointer-events: none;
}
.hero-bg-slide.active {
  opacity: 1;
  transform: scale(1);
}
.hero-dark-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(20, 14, 12, 0.28) 0%, rgba(20, 14, 12, 0.55) 100%);
  pointer-events: none;
}
.sadala-hero-content {
  max-width: 840px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
  padding: 0 16px;
  animation: fadeIn 0.4s ease;
}
@media (max-width: 640px) {
  .sadala-hero-content {
    padding: 0 8px;
  }
}
.hero-fabric-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.28);
  padding: 5px 14px;
  border-radius: 4px;
  margin-bottom: 18px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}
.pill-tag-name {
  color: #FDE68A;
}
.pill-counter {
  color: #E7E5E4;
  font-size: 11px;
  font-weight: 500;
  opacity: 0.85;
}
.sadala-hero-eyebrow {
  display: block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #E7E5E4;
  margin-bottom: 14px;
  text-transform: uppercase;
}
.sadala-hero-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 50px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: 0.5px;
  color: #FFFFFF;
  margin: 0 0 16px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
}
@media (max-width: 640px) {
  .sadala-hero-title {
    font-size: 34px;
  }
}
.sadala-hero-desc {
  font-size: 16px;
  line-height: 1.6;
  color: #E7E5E4;
  max-width: 640px;
  margin: 0 auto 30px;
  font-weight: 400;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
}
.sadala-hero-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}
.hero-arrow-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #FFFFFF;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  z-index: 5;
  transition: background 0.15s ease, transform 0.15s ease;
  padding: 0;
}
.hero-arrow-nav:hover {
  background: rgba(255, 255, 255, 0.28);
  transform: translateY(-50%) scale(1.05);
}
.hero-arrow-nav.prev {
  left: 20px;
}
.hero-arrow-nav.next {
  right: 20px;
}
@media (max-width: 768px) {
  .hero-arrow-nav {
    display: none;
  }
}
.hero-slide-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 6px;
}
.hero-dot {
  width: 24px;
  height: 3px;
  background: rgba(255, 255, 255, 0.35);
  border: none;
  border-radius: 2px;
  cursor: pointer;
  padding: 0;
  transition: all 0.25s ease;
}
.hero-dot:hover {
  background: rgba(255, 255, 255, 0.7);
}
.hero-dot.active {
  background: #C5A059;
  width: 36px;
}
.sadala-btn-primary {
  background: #7A1C2E;
  color: #FFFFFF;
  border: 1px solid #7A1C2E;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1.5px;
  padding: 13px 30px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}
.sadala-btn-primary:hover {
  background: #932238;
  transform: translateY(-1px);
}
.sadala-btn-sale {
  background: transparent;
  color: #FFFFFF;
  border: 1px solid rgba(255, 255, 255, 0.65);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1.5px;
  padding: 13px 28px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}
.sadala-btn-sale:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
}

/* Festive Heirloom Strip - Authentic Boutique Announcement (Unslop) */
.festive-heirloom-strip {
  background: #FAF7F2;
  border-top: 1px solid #EBE5DC;
  border-bottom: 1px solid #EBE5DC;
  padding: 20px 24px;
  margin: 0 0 32px;
}
.festive-strip-inner {
  max-width: 1240px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.festive-strip-badge {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-right: 20px;
  border-right: 1px solid #E5DFD5;
}
.festive-badge-tag {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #7A1C2E;
}
.festive-badge-offer {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 22px;
  font-weight: 700;
  color: #1C1917;
  line-height: 1;
}
.festive-strip-text-col {
  flex: 1;
  min-width: 260px;
}
.festive-strip-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 18px;
  font-weight: 600;
  color: #1C1917;
  margin: 0 0 4px;
}
.festive-strip-desc {
  font-size: 13px;
  color: #57534E;
  margin: 0;
  line-height: 1.5;
}
.festive-strip-cta {
  background: #7A1C2E;
  color: #FFFFFF;
  border: none;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  padding: 12px 24px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
  white-space: nowrap;
}
.festive-strip-cta:hover {
  background: #932238;
  transform: translateY(-1px);
}

/* Dedicated Collection Header (Unslop) */
.sadala-collection-header {
  background: #FAFAF9;
  border-bottom: 1px solid #E7E5E4;
  padding: 32px 24px 28px;
  text-align: center;
}
.collection-header-inner {
  max-width: 860px;
  margin: 0 auto;
}
.sadala-collection-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 36px;
  font-weight: 600;
  color: #1C1917;
  letter-spacing: 0.5px;
  margin: 12px 0 8px;
}
.sadala-collection-desc {
  font-size: 14px;
  color: #57534E;
  line-height: 1.6;
  margin: 0;
}

/* Sadala Catalog Top Controls Bar */
.sadala-catalog-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  margin-bottom: 24px;
  gap: 16px;
  flex-wrap: wrap;
}
.catalog-bar-left, .catalog-bar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}
.grid-switcher-group {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #F1F5F9;
  padding: 3px;
  border-radius: 4px;
}
.grid-view-btn {
  background: transparent;
  border: none;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #64748B;
  padding: 4px 8px;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.15s;
}
.grid-view-btn:hover {
  color: #0F172A;
}
.grid-view-btn.active {
  background: #FFFFFF;
  color: #0F172A;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
.catalog-results-count {
  font-size: 14px;
  color: #475569;
}
.catalog-results-count b {
  color: #0F172A;
}

/* Grid columns switcher classes */
.sadala-grid {
  display: grid;
  gap: 24px;
}
.sadala-grid.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.sadala-grid.grid-cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.sadala-grid.grid-cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
@media (max-width: 1024px) {
  .sadala-grid.grid-cols-4 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 768px) {
  .sadala-grid.grid-cols-3, .sadala-grid.grid-cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 480px) {
  .sadala-grid.grid-cols-2, .sadala-grid.grid-cols-3, .sadala-grid.grid-cols-4 {
    grid-template-columns: 1fr;
  }
}

/* Sadala Product Card */
.sadala-product-card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
}
.sadala-product-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  border-color: #CBD5E1;
}
.card-top-tag-row {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
  pointer-events: none;
}
.sadala-card-tag {
  background: #1C1917;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.8px;
  padding: 3px 8px;
  border-radius: 2px;
  text-transform: uppercase;
}
.sadala-card-tag.sale {
  background: #7A1C2E;
}
.sadala-wishlist-toggle {
  background: #FFFFFF;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  pointer-events: auto;
  transition: transform 0.15s, background 0.15s;
}
.sadala-wishlist-toggle:hover {
  transform: scale(1.1);
}
.sadala-card-img-wrap {
  width: 100%;
  aspect-ratio: 3/4;
  overflow: hidden;
  background: #F8FAFC;
  cursor: pointer;
}
.sadala-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.sadala-product-card:hover .sadala-card-img {
  transform: scale(1.04);
}
.sadala-card-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.sadala-product-name {
  font-family: 'Cormorant', Georgia, serif;
  font-size: 17px;
  font-weight: 700;
  color: #0F172A;
  letter-spacing: 0.5px;
  margin: 0 0 4px;
  cursor: pointer;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.sadala-product-name:hover {
  color: #7A1C2E;
}
.sadala-product-sub {
  font-size: 12px;
  color: #64748B;
  margin-bottom: 8px;
}
.sadala-rating-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}
.sadala-stars {
  color: #F59E0B;
  font-size: 12px;
  letter-spacing: 1px;
}
.sadala-rating-val {
  font-size: 11px;
  color: #64748B;
}
.sadala-price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 14px;
}
.sadala-curr-price {
  font-size: 18px;
  font-weight: 700;
  color: #0F172A;
}
.sadala-mrp {
  font-size: 13px;
  color: #94A3B8;
  text-decoration: line-through;
}
.sadala-discount {
  font-size: 12px;
  font-weight: 700;
  color: #E11D48;
}
.sadala-add-bag-btn {
  margin-top: auto;
  width: 100%;
  background: transparent;
  border: 1px solid #0F172A;
  color: #0F172A;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
  padding: 10px 14px;
  border-radius: 2px;
  cursor: pointer;
  transition: all 0.2s;
}
.sadala-add-bag-btn:hover {
  background: #0F172A;
  color: #FFFFFF;
}

/* 4-Column Luxury Footer */
.sadala-footer {
  background: #09090B;
  color: #E2E8F0;
  padding: 60px 24px 24px;
  margin-top: 60px;
  border-top: 1px solid #27272A;
}
.sadala-footer-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1.2fr;
  gap: 40px;
}
@media (max-width: 900px) {
  .sadala-footer-grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 600px) {
  .sadala-footer-grid {
    grid-template-columns: 1fr;
  }
}
.footer-col-title {
  font-family: 'Cormorant', Georgia, serif;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #FFFFFF;
  margin: 0 0 18px;
}
.footer-brand-p {
  font-size: 13px;
  line-height: 1.7;
  color: #A1A1AA;
  margin-bottom: 20px;
}
.newsletter-box {
  margin-top: 16px;
}
.newsletter-title {
  display: block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: #CBD5E1;
  margin-bottom: 8px;
}
.newsletter-input-wrap {
  display: flex;
  background: #18181B;
  border: 1px solid #27272A;
  border-radius: 3px;
  overflow: hidden;
}
.newsletter-input-wrap input {
  flex: 1;
  background: transparent;
  border: none;
  padding: 10px 14px;
  font-size: 13px;
  color: #FFFFFF;
  outline: none;
}
.newsletter-input-wrap button {
  background: #27272A;
  border: none;
  color: #FFFFFF;
  padding: 0 16px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
}
.newsletter-input-wrap button:hover {
  background: #7A1C2E;
}
.footer-links-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.footer-links-list a, .footer-links-list button {
  background: none;
  border: none;
  color: #A1A1AA;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  padding: 0;
  text-decoration: none;
  transition: color 0.15s;
}
.footer-links-list a:hover, .footer-links-list button:hover {
  color: #FFFFFF;
}
.footer-contact-info p {
  font-size: 13px;
  color: #A1A1AA;
  line-height: 1.6;
  margin: 0 0 8px;
}
.footer-contact-info b {
  color: #E2E8F0;
}
.footer-contact-info a {
  color: #A1A1AA;
  text-decoration: none;
}
.footer-contact-info a:hover {
  color: #FFFFFF;
}
.partner-badges-area {
  margin-top: 18px;
}
.partner-label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #71717A;
  margin-bottom: 8px;
}
.partner-pill-row {
  display: flex;
  gap: 8px;
}
.partner-pill {
  background: #18181B;
  border: 1px solid #27272A;
  color: #D4D4D8;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.8px;
  padding: 4px 10px;
  border-radius: 3px;
}
.sadala-footer-bottom {
  max-width: 1200px;
  margin: 40px auto 0;
  padding-top: 20px;
  border-top: 1px solid #18181B;
  text-align: center;
  font-size: 12px;
  color: #71717A;
}


/* =========================================================================
   AUTHENTIC HUMAN-DESIGNED EDITORIAL LAYOUT (96px rhythm, 64px hero, arches)
   ========================================================================= */

/* Section Spacing: Strict 96px Rhythm */
.editorial-hero-fullscreen {
  margin-bottom: 96px;
}
.editorial-arches-section {
  margin-bottom: 96px;
  max-width: 1360px;
  margin-left: auto;
  margin-right: auto;
  padding: 0 32px;
}
.editorial-story-band {
  margin-bottom: 96px;
}
.sadala-shop-container {
  margin-bottom: 96px;
}

/* Section Header & SVG Diamond Knot Divider */
.editorial-section-header {
  text-align: center;
  margin-bottom: 48px;
}
.editorial-eyebrow-label {
  display: block;
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2.5px;
  color: #78716C;
  text-transform: uppercase;
  margin-bottom: 8px;
}
.editorial-heading-40 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 40px;
  font-weight: 500;
  line-height: 1.15;
  color: #1C1917;
  margin: 0;
  letter-spacing: -0.01em;
}
.editorial-divider-knot-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  max-width: 280px;
  margin: 16px auto 0;
}
.knot-hairline {
  flex: 1;
  height: 1px;
  background: rgba(197, 160, 89, 0.45);
}
.knot-svg {
  flex-shrink: 0;
}

/* 1. Slim Ivory Navigation */
.editorial-nav-bar {
  background: #FAF8F5 !important;
  border-bottom: 1px solid rgba(197, 160, 89, 0.45) !important;
  padding: 10px 40px !important;
  box-shadow: none !important;
}
.editorial-nav-text-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: #1C1917;
  cursor: pointer;
  padding: 6px 10px;
  transition: color 0.15s;
}
.editorial-nav-text-btn:hover {
  color: #7A1C2E;
}
.editorial-brand-center-link {
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.editorial-nav-logo-img {
  height: 90px;
  width: auto;
  border-radius: 12px;
  border: 1px solid rgba(197, 160, 89, 0.5);
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.07);
  object-fit: contain;
  background: #FFFFFF;
  padding: 4px 36px;
  image-rendering: -webkit-optimize-contrast;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.editorial-brand-center-link:hover .editorial-nav-logo-img {
  transform: scale(1.03);
  box-shadow: 0 4px 14px rgba(122, 28, 46, 0.16);
}
@media (max-width: 768px) {
  .editorial-nav-bar {
    padding: 8px 16px !important;
  }
  .editorial-nav-logo-img {
    height: 64px;
    padding: 3px 20px;
  }
}

/* 2. Full-Screen Editorial Hero */
.editorial-hero-fullscreen {
  background: #FAF8F5;
  border-bottom: 1px solid #E8E2D9;
  padding: 40px 0 60px;
}
.editorial-hero-inner {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 40px;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  align-items: center;
  gap: 64px;
  min-height: calc(85vh - 80px);
}
@media (max-width: 900px) {
  .editorial-hero-inner {
    grid-template-columns: 1fr;
    gap: 36px;
    padding: 0 20px;
  }
}
.editorial-hero-badge {
  display: inline-block;
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #78716C;
  text-transform: uppercase;
  margin-bottom: 16px;
}
.editorial-hero-h1 {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 64px;
  line-height: 1.06;
  font-weight: 500;
  color: #1C1917;
  letter-spacing: -0.015em;
  margin: 0 0 20px;
}
@media (max-width: 768px) {
  .editorial-hero-h1 {
    font-size: 40px;
  }
}
.editorial-hero-subcopy {
  font-family: 'Montserrat', sans-serif;
  font-size: 15.5px;
  line-height: 1.65;
  color: #57534E;
  max-width: 480px;
  margin: 0 0 32px;
  font-weight: 400;
}
.editorial-hero-primary-btn {
  background: #7A1C2E;
  color: #FFFFFF;
  border: none;
  padding: 16px 36px;
  border-radius: 4px;
  font-family: 'Montserrat', sans-serif;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
.editorial-hero-primary-btn:hover {
  background: #932238;
}
.editorial-hero-portrait-frame {
  aspect-ratio: 4 / 5;
  width: 100%;
  max-height: 620px;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid rgba(197, 160, 89, 0.4);
}
.editorial-hero-main-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 3. Large Arched Category Frames (Single-Line Row) */
.editorial-arches-scroll-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 16px;
  max-width: 1360px;
  margin: 0 auto;
  padding: 8px 0 16px;
  overflow: visible;
}
@media (max-width: 960px) {
  .editorial-arches-scroll-grid {
    display: flex;
    flex-wrap: nowrap;
    gap: 14px;
    overflow-x: auto;
    padding: 8px 4px 16px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .editorial-arches-scroll-grid::-webkit-scrollbar {
    display: none;
  }
  .editorial-arches-scroll-grid .arch-item-card {
    flex: 0 0 118px;
  }
}
@media (max-width: 580px) {
  .editorial-arches-scroll-grid {
    gap: 10px;
  }
  .editorial-arches-scroll-grid .arch-item-card {
    flex: 0 0 96px;
  }
}
.arch-item-card {
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
  padding: 0;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.arch-item-card:hover {
  transform: translateY(-4px);
}
.arch-tall-frame {
  width: 100%;
  aspect-ratio: 9 / 13;
  border-radius: 60px 60px 4px 4px;
  overflow: hidden;
  border: 1px solid rgba(197, 160, 89, 0.55);
  background: #FAF8F5;
  position: relative;
  transition: border-color 0.2s;
}
.arch-item-card:hover .arch-tall-frame {
  border-color: #7A1C2E;
}
.arch-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.arch-item-card:hover .arch-photo {
  transform: scale(1.05);
}
.arch-sale-content {
  width: 100%;
  height: 100%;
  background: #7A1C2E;
  color: #FFFFFF;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 6px;
}
.arch-sale-eyebrow {
  font-size: 8.5px;
  letter-spacing: 1.5px;
  color: #C5A059;
  font-weight: 600;
}
.arch-sale-big {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 2px;
  margin: 2px 0;
}
.arch-sale-percent {
  font-size: 9px;
  color: #FAF8F5;
  letter-spacing: 0.5px;
}
.arch-label-cormorant {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 14.5px;
  font-weight: 600;
  color: #1C1917;
  margin-top: 10px;
  display: block;
  letter-spacing: 0.3px;
  line-height: 1.2;
}
@media (max-width: 580px) {
  .arch-label-cormorant {
    font-size: 12px;
    margin-top: 6px;
  }
  .arch-tall-frame {
    border-radius: 40px 40px 3px 3px;
  }
}
.arch-item-card:hover .arch-label-cormorant {
  color: #7A1C2E;
}

/* 4. Full-Width Editorial Weaving Story Band */
.editorial-story-band {
  background: #F4EFEA;
  border-top: 1px solid #E8E2D9;
  border-bottom: 1px solid #E8E2D9;
  padding: 72px 0;
}
.story-band-layout {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 40px;
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  align-items: center;
  gap: 60px;
}
@media (max-width: 900px) {
  .story-band-layout {
    grid-template-columns: 1fr;
    gap: 36px;
    padding: 0 20px;
  }
}
.story-band-media {
  aspect-ratio: 4 / 3;
  width: 100%;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid rgba(197, 160, 89, 0.4);
}
.story-band-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.story-band-eyebrow {
  display: block;
  font-family: 'Montserrat', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #78716C;
  text-transform: uppercase;
  margin-bottom: 12px;
}
.story-band-headline {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 38px;
  line-height: 1.15;
  color: #1C1917;
  font-weight: 500;
  margin: 0 0 16px;
}
.story-band-paragraph {
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  line-height: 1.7;
  color: #57534E;
  margin: 0 0 28px;
}
.story-band-stats {
  display: flex;
  gap: 32px;
  border-top: 1px solid rgba(197, 160, 89, 0.35);
  padding-top: 20px;
}
.story-stat-box .stat-number {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 28px;
  font-weight: 600;
  color: #7A1C2E;
  display: block;
  line-height: 1;
}
.story-stat-box .stat-sub {
  font-family: 'Montserrat', sans-serif;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 1px;
  color: #78716C;
  margin-top: 4px;
  display: block;
}

/* 5. Product Grid (Image-First, Tall 3:4 Cards, No Border/Shadow, Hover Action) */
.editorial-product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 36px 28px;
}
.editorial-product-grid.grid-cols-2 {
  grid-template-columns: repeat(2, 1fr);
}
.editorial-product-grid.grid-cols-3 {
  grid-template-columns: repeat(3, 1fr);
}
.editorial-product-grid.grid-cols-4 {
  grid-template-columns: repeat(4, 1fr);
}
@media (max-width: 1024px) {
  .editorial-product-grid {
    grid-template-columns: repeat(3, 1fr) !important;
  }
}
@media (max-width: 768px) {
  .editorial-product-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 24px 16px;
  }
}

.editorial-card-item {
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
  display: flex;
  flex-direction: column;
}
.editorial-media-frame {
  aspect-ratio: 3 / 4;
  width: 100%;
  position: relative;
  overflow: hidden;
  background: #FAF8F5;
  border-radius: 3px;
  cursor: pointer;
}
.editorial-3-4-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.editorial-card-item:hover .editorial-3-4-img {
  transform: scale(1.04);
}
.editorial-item-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #1C1917;
  color: #FFFFFF;
  font-size: 9.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 2px;
  letter-spacing: 0.5px;
}
.editorial-item-badge.sale {
  background: #7A1C2E;
}
.editorial-card-wishlist {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.88);
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s;
}
.editorial-card-wishlist:hover {
  transform: scale(1.1);
}

/* Quiet Hover Action Bar */
.editorial-quiet-hover-action {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  background: linear-gradient(180deg, transparent 0%, rgba(28, 25, 23, 0.75) 100%);
  transform: translateY(100%);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  display: flex;
  justify-content: center;
}
.editorial-card-item:hover .editorial-quiet-hover-action {
  transform: translateY(0);
}
.btn-quiet-add-bag {
  width: 100%;
  background: #7A1C2E;
  color: #FFFFFF;
  border: none;
  padding: 9px 12px;
  border-radius: 3px;
  font-family: 'Montserrat', sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.btn-quiet-add-bag:hover {
  background: #932238;
}

/* Card Caption */
.editorial-card-caption {
  padding-top: 12px;
  display: flex;
  flex-direction: column;
}
.editorial-fabric-sub {
  font-size: 10.5px;
  text-transform: uppercase;
  color: #78716C;
  letter-spacing: 0.5px;
  font-weight: 500;
}
.editorial-name-link {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 18px;
  font-weight: 600;
  color: #1C1917;
  margin: 3px 0 6px;
  line-height: 1.25;
  cursor: pointer;
  transition: color 0.15s;
}
.editorial-name-link:hover {
  color: #7A1C2E;
}
.editorial-price-line {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.price-bold {
  font-size: 14.5px;
  font-weight: 600;
  color: #7A1C2E;
  font-variant-numeric: tabular-nums;
}
.price-mrp-cut {
  font-size: 12px;
  color: #A8A29E;
  text-decoration: line-through;
  font-variant-numeric: tabular-nums;
}
.price-savings {
  font-size: 10.5px;
  font-weight: 500;
  color: #15803D;
  background: #F0FDF4;
  padding: 1px 5px;
  border-radius: 2px;
}

/* Alternating Featured Rhythm Card (Spans 2 columns) */
.editorial-rhythm-featured-card {
  grid-column: span 2;
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  background: #FBF8F4;
  border: 1px solid rgba(197, 160, 89, 0.4);
  border-radius: 4px;
  overflow: hidden;
}
@media (max-width: 768px) {
  .editorial-rhythm-featured-card {
    grid-column: span 2;
    grid-template-columns: 1fr;
  }
}
.rhythm-media-side {
  aspect-ratio: 3 / 4;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}
.rhythm-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.rhythm-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #C5A059;
  color: #1C1917;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 3px 8px;
  border-radius: 2px;
}
.rhythm-content-side {
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.rhythm-fabric {
  font-size: 10.5px;
  text-transform: uppercase;
  color: #78716C;
  font-weight: 600;
  letter-spacing: 1.5px;
  display: block;
  margin-bottom: 6px;
}
.rhythm-title {
  font-family: 'Cormorant Garamond', Georgia, serif;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.2;
  color: #1C1917;
  margin: 0 0 10px;
  cursor: pointer;
}
.rhythm-title:hover {
  color: #7A1C2E;
}
.rhythm-desc {
  font-size: 13px;
  line-height: 1.6;
  color: #57534E;
  margin: 0 0 18px;
}
.rhythm-btn-row {
  display: flex;
  gap: 10px;
  margin-top: 16px;
  flex-wrap: wrap;
}
.btn-rhythm-add {
  background: #7A1C2E;
  color: #FFFFFF;
  border: none;
  padding: 10px 18px;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
}
.btn-rhythm-add:hover {
  background: #932238;
}
.btn-rhythm-details {
  background: #FFFFFF;
  border: 1px solid #E8E2D9;
  color: #1C1917;
  padding: 10px 16px;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.btn-rhythm-details:hover {
  background: #F4EFEA;
}

/* =========================================================================
   SIGN OUT CONFIRMATION POPUP MODAL
   ========================================================================= */
.logout-confirm-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(28, 25, 23, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 9999;
  animation: logoutFadeIn 0.18s ease-out;
}
@keyframes logoutFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.logout-confirm-card {
  position: relative;
  width: 100%;
  max-width: 400px;
  background: #FFFFFF;
  border: 1px solid #E8E2D9;
  border-top: 3px solid #7A1C2E;
  border-radius: 10px;
  padding: 28px 26px 24px;
  text-align: center;
  box-shadow: 0 24px 60px rgba(28, 25, 23, 0.25);
  font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
  animation: logoutCardPop 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes logoutCardPop {
  from { opacity: 0; transform: translateY(10px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.logout-confirm-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid #E8E2D9;
  background: #FAF8F5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}
.logout-confirm-close:hover {
  background: #F4EFEA;
  border-color: rgba(122, 28, 46, 0.35);
}
.logout-confirm-icon {
  width: 54px;
  height: 54px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  display: flex;
  align-items: center;
  justify-content: center;
}
.logout-confirm-title {
  font-family: 'Cormorant', Georgia, serif;
  font-size: 26px;
  font-weight: 600;
  color: #1C1917;
  margin: 0 0 8px;
  line-height: 1.15;
}
.logout-confirm-desc {
  font-size: 13px;
  color: #57534E;
  line-height: 1.6;
  margin: 0 0 22px;
}
.logout-confirm-desc b {
  color: #1C1917;
  font-weight: 600;
}
.logout-confirm-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.logout-btn-cancel {
  flex: 1;
  background: #FAF8F5;
  color: #1C1917;
  border: 1px solid #E8E2D9;
  padding: 11px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.logout-btn-cancel:hover {
  background: #F4EFEA;
  border-color: #D6CEC3;
}
.logout-btn-confirm {
  flex: 1;
  background: #B91C1C;
  color: #FFFFFF;
  border: none;
  padding: 11px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: background 0.15s;
}
.logout-btn-confirm:hover {
  background: #991B1B;
}

`;
