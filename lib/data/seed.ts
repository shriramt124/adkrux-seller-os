// Reference figures taken from the AdKrux Seller OS prototype (Shalimar demo workspace).
// The generator in ./dataset.ts builds two years of day-level data that reproduces
// these totals exactly for the default comparison (26 Nov – 25 Dec 2026 vs 27 Oct – 25 Nov 2026)
// and for each SKU's lifetime sales and lifetime TACoS.

export type CategoryId = "Garbage bags" | "Food storage" | "Kitchen wraps" | "Baking paper";
export const CATEGORIES: CategoryId[] = ["Garbage bags", "Food storage", "Kitchen wraps", "Baking paper"];

export const CHANNELS = ["Amazon", "Blinkit", "Zepto"] as const;
export type ChannelName = (typeof CHANNELS)[number];
export const CHANNEL_ID_LABEL: Record<ChannelName, string> = {
  Amazon: "Amazon ASIN",
  Blinkit: "Blinkit PID",
  Zepto: "Zepto ID",
};

export interface SkuSeed {
  sku: string;
  name: string;
  category: CategoryId;
  ids: [string, string, string]; // Amazon ASIN, Blinkit PID, Zepto ID
  cur: { sales: number; units: number; spend: number };
  prior: { sales: number; units?: number; spend?: number };
  stock: [number, number, number];
  lifetime: { sales: number; tacos: number };
  /** Units sold on 25 Dec 2026 by channel — used as the channel mix for this SKU. */
  mix: [number, number, number];
}

export const SKUS: SkuSeed[] = [
  { sku: "SH-101", name: "Garbage Bags · Medium, 90 bags", category: "Garbage bags", ids: ["B07KT9Q54M", "102839", "ZP72041"],
    cur: { sales: 24316936, units: 99714, spend: 1886016 }, prior: { sales: 15782461, units: 64629, spend: 1300543 },
    stock: [6800, 1700, 952], lifetime: { sales: 296985968, tacos: 8.21 }, mix: [3056, 1254, 345] },
  { sku: "SH-102", name: "Zip Lock Bags · Assorted, 70 pcs", category: "Food storage", ids: ["B0DEMO0002", "102840", "ZP72042"],
    cur: { sales: 11721507, units: 29663, spend: 892091 }, prior: { sales: 8822215 },
    stock: [11100, 2775, 1554], lifetime: { sales: 161573020, tacos: 8.33 }, mix: [1055, 113, 144] },
  { sku: "SH-103", name: "Garbage Bags · Large, 45 bags", category: "Garbage bags", ids: ["B0DEMO0003", "102841", "ZP72043"],
    cur: { sales: 8302718, units: 31582, spend: 724840 }, prior: { sales: 7707571 },
    stock: [15100, 3775, 2114], lifetime: { sales: 144590484, tacos: 9.29 }, mix: [672, 269, 245] },
  { sku: "SH-104", name: "Aluminium Foil · 72 metres", category: "Kitchen wraps", ids: ["B0DEMO0004", "102842", "ZP72044"],
    cur: { sales: 9405955, units: 21215, spend: 847289 }, prior: { sales: 6292646 },
    stock: [5420, 1355, 759], lifetime: { sales: 120821500, tacos: 9.64 }, mix: [599, 370, 179] },
  { sku: "SH-105", name: "Press Fit Bags · Medium, 50 pcs", category: "Food storage", ids: ["B0DEMO0005", "102843", "ZP72045"],
    cur: { sales: 6002032, units: 27948, spend: 549698 }, prior: { sales: 4380050 },
    stock: [2440, 610, 342], lifetime: { sales: 84021031, tacos: 9.89 }, mix: [886, 362, 176] },
  { sku: "SH-106", name: "Baking Paper Roll · 20 metres", category: "Baking paper", ids: ["B0DEMO0006", "102844", "ZP72046"],
    cur: { sales: 8367870, units: 34450, spend: 844669 }, prior: { sales: 4378837 },
    stock: [12780, 3195, 1789], lifetime: { sales: 85698913, tacos: 10.56 }, mix: [881, 436, 244] },
  { sku: "SH-107", name: "Garbage Bags · Small, 120 bags", category: "Garbage bags", ids: ["B0DEMO0007", "102845", "ZP72047"],
    cur: { sales: 4967317, units: 25713, spend: 400814 }, prior: { sales: 3877891 },
    stock: [12240, 3060, 1714], lifetime: { sales: 71211988, tacos: 8.35 }, mix: [605, 306, 99] },
  { sku: "SH-108", name: "Cling Film · 100 metres", category: "Kitchen wraps", ids: ["B0DEMO0008", "102846", "ZP72048"],
    cur: { sales: 2708603, units: 9177, spend: 206816 }, prior: { sales: 2773260 },
    stock: [5500, 1375, 770], lifetime: { sales: 50423481, tacos: 8.33 }, mix: [247, 36, 22] },
  { sku: "SH-109", name: "Freezer Bags · Large, 30 pcs", category: "Food storage", ids: ["B0DEMO0009", "102847", "ZP72049"],
    cur: { sales: 2981020, units: 8680, spend: 253928 }, prior: { sales: 2517481 },
    stock: [2580, 645, 361], lifetime: { sales: 46374240, tacos: 9.2 }, mix: [278, 76, 88] },
  { sku: "SH-110", name: "Air Fryer Liners · 100 pcs", category: "Baking paper", ids: ["B0DEMO0010", "102848", "ZP72050"],
    cur: { sales: 3290438, units: 13542, spend: 298652 }, prior: { sales: 1822373 },
    stock: [4880, 1220, 683], lifetime: { sales: 35401587, tacos: 9.64 }, mix: [310, 192, 108] },
  { sku: "SH-111", name: "Garbage Bags · XL, 30 bags", category: "Garbage bags", ids: ["B0DEMO0011", "102849", "ZP72051"],
    cur: { sales: 2437622, units: 7508, spend: 225409 }, prior: { sales: 1748380 },
    stock: [4250, 1063, 595], lifetime: { sales: 33822022, tacos: 9.87 }, mix: [198, 92, 40] },
  { sku: "SH-112", name: "Parchment Sheets · 50 pcs", category: "Baking paper", ids: ["B0DEMO0012", "102850", "ZP72052"],
    cur: { sales: 1084116, units: 7564, spend: 108076 }, prior: { sales: 948336 },
    stock: [3250, 813, 455], lifetime: { sales: 17590517, tacos: 10.54 }, mix: [207, 90, 54] },
];

/** Totals for the prior window (27 Oct – 25 Nov 2026) that are not broken out by SKU. */
export const PRIOR_TOTALS = { units: 224799, spend: 5525000 };
export const PRIOR_CHANNEL_SALES: [number, number, number] = [40629101, 13629000, 6793400];

/**
 * Current window, one row per day from 26 Nov 2026 to 25 Dec 2026:
 * [Amazon sales, Amazon spend, Blinkit sales, Blinkit spend, Zepto sales, Zepto spend, units, prior-day sales]
 */
export const CURRENT_DAYS: number[][] = [
  [1165238, 70542, 492866, 53657, 225313, 29164, 6983, 2009980],
  [1488303, 96822, 617101, 67798, 284324, 36502, 8902, 2076581],
  [1328351, 72206, 545407, 60333, 244963, 31236, 7889, 2159960],
  [1705894, 122406, 688349, 75138, 313304, 39609, 10073, 1908475],
  [1250018, 85809, 497001, 53172, 228555, 28795, 7326, 2311504],
  [1350042, 109325, 525191, 55035, 248722, 31416, 7825, 1651276],
  [1384387, 102486, 531487, 55134, 261827, 33346, 8019, 2095385],
  [1883033, 131072, 705486, 72376, 355151, 45383, 10800, 1503144],
  [1596729, 104488, 597704, 61510, 307699, 39582, 9218, 2113206],
  [1566497, 89305, 583245, 60141, 303451, 39350, 9007, 1960168],
  [1761716, 119306, 672106, 70504, 353647, 46103, 10241, 2349524],
  [1881861, 117922, 732518, 77966, 388700, 50866, 11001, 2401279],
  [1814533, 143640, 721548, 77473, 386937, 50241, 10702, 2092293],
  [1356175, 95545, 547718, 59092, 295964, 37971, 8083, 2296123],
  [1730932, 134978, 709626, 76478, 381485, 48125, 10377, 1679900],
  [1773420, 118797, 738519, 78622, 390829, 48281, 10752, 2214852],
  [1881361, 123661, 804494, 83849, 413859, 49954, 11466, 1663211],
  [1925522, 122930, 829271, 83771, 416096, 49709, 11791, 2191518],
  [2194452, 132883, 961255, 94389, 469077, 55885, 13436, 1708552],
  [1900782, 136799, 819697, 79600, 398674, 48283, 11607, 1911206],
  [1722498, 115011, 745745, 71908, 353515, 43417, 10502, 1847072],
  [2074846, 168534, 886691, 86581, 416977, 52024, 12626, 1899068],
  [1550245, 107508, 657466, 65606, 301708, 38202, 9401, 2426415],
  [1897402, 143130, 792898, 81630, 360208, 45926, 11402, 2101150],
  [1900619, 117646, 772395, 81560, 355546, 45097, 11310, 2721413],
  [2042773, 128188, 812067, 87206, 376586, 47483, 11984, 1916312],
  [2170237, 135607, 842030, 90332, 403768, 50514, 12675, 2302119],
  [2144615, 138438, 815151, 87880, 389839, 48642, 12365, 1660356],
  [2539316, 196060, 958476, 102158, 468129, 58435, 14659, 1995219],
  [2509456, 180990, 937374, 98622, 459146, 57202, 14334, 1884240],
];

export const WORKSPACE = {
  brand: "Shalimar",
  country: "India",
  owner: "Shubham Tiwari",
  initials: "ST",
  company: "AdKrux Growth Technologies",
};
