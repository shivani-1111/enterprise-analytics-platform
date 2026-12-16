import type { DailyTraffic, Dataset, Order, OrderStatus } from "@/types";
import { addDays, diffDays } from "@/lib/date";

/**
 * Deterministic demo dataset (seeded PRNG) so server and client renders match and
 * every number in the UI is reproducible. Two years of history lets the 12-month
 * view compare against a fully covered previous period.
 */

const END_DATE = "2026-11-15";
const TOTAL_DAYS = 730;
const START_DATE = addDays(END_DATE, -(TOTAL_DAYS - 1));

interface Product {
  name: string;
  price: number;
}

const CATALOG: Record<string, Product[]> = {
  Electronics: [
    { name: "Wireless Earbuds Pro", price: 129 },
    { name: "27\" 4K Monitor", price: 349 },
    { name: "Mechanical Keyboard", price: 149 },
    { name: "USB-C Dock", price: 89 },
    { name: "Noise-Cancelling Headphones", price: 279 },
  ],
  Apparel: [
    { name: "Merino Crew Sweater", price: 98 },
    { name: "Waterproof Shell Jacket", price: 189 },
    { name: "Everyday Chinos", price: 68 },
    { name: "Performance Running Tee", price: 34 },
    { name: "Leather Belt", price: 45 },
  ],
  "Home & Living": [
    { name: "Ceramic Pour-Over Set", price: 54 },
    { name: "Linen Duvet Cover", price: 139 },
    { name: "Smart LED Lamp", price: 79 },
    { name: "Cast Iron Skillet", price: 59 },
    { name: "HEPA Air Purifier", price: 219 },
  ],
  Beauty: [
    { name: "Vitamin C Serum", price: 38 },
    { name: "Daily SPF 50", price: 26 },
    { name: "Hair Repair Mask", price: 32 },
    { name: "Fragrance Discovery Set", price: 65 },
  ],
  Sports: [
    { name: "Yoga Mat Pro", price: 72 },
    { name: "Adjustable Dumbbells", price: 299 },
    { name: "Trail Running Shoes", price: 145 },
    { name: "Insulated Bottle", price: 35 },
  ],
  Books: [
    { name: "Data Strategy Handbook", price: 42 },
    { name: "Design Systems in Practice", price: 38 },
    { name: "The Analytics Playbook", price: 35 },
    { name: "Leadership Field Notes", price: 24 },
  ],
};

const CATEGORY_NAMES = Object.keys(CATALOG);

/** Base weights plus a linear drift over time: Electronics grows, Books declines. */
const CATEGORY_WEIGHT: Record<string, (t: number) => number> = {
  Electronics: (t) => 0.15 * (0.85 + 0.4 * t),
  Apparel: () => 0.2,
  "Home & Living": () => 0.18,
  Beauty: (t) => 0.12 * (0.9 + 0.2 * t),
  Sports: () => 0.14,
  Books: (t) => 0.12 * (1.3 - 0.75 * t),
};

const FIRST_NAMES = [
  "Olivia", "Liam", "Emma", "Noah", "Ava", "Ethan", "Sophia", "Mason", "Isabella", "Lucas",
  "Mia", "Aiden", "Amelia", "Elijah", "Harper", "James", "Evelyn", "Benjamin", "Abigail", "Henry",
  "Priya", "Arjun", "Mei", "Hiroshi", "Fatima", "Omar", "Sofia", "Mateo", "Chloe", "Daniel",
  "Zara", "Leo", "Nora", "Samuel", "Aisha", "Gabriel", "Hannah", "Ravi", "Elena", "Kai",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Patel", "Garcia", "Chen", "Williams", "Brown", "Nguyen", "Martinez", "Kim",
  "Davis", "Lopez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee",
  "Sharma", "Clark", "Lewis", "Walker", "Hall", "Young", "Allen", "Wright", "Scott", "Green",
  "Baker", "Adams", "Nelson", "Hill", "Campbell", "Mitchell", "Roberts", "Carter", "Phillips", "Evans",
];

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildCustomerPool(size: number): string[] {
  return Array.from({ length: size }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(Math.floor(i / FIRST_NAMES.length) + (i % FIRST_NAMES.length) * 3) % LAST_NAMES.length];
    return `${first} ${last}`;
  });
}

const SEASONALITY: Record<number, number> = { 1: 0.85, 2: 0.9, 11: 1.3, 12: 1.45 };

function pickWeighted<T>(items: readonly T[], weights: readonly number[], r: number): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < items.length; i++) {
    acc += weights[i] / total;
    if (r <= acc) return items[i];
  }
  return items[items.length - 1];
}

function pickStatus(daysFromEnd: number, r: number): OrderStatus {
  if (daysFromEnd <= 2) return r < 0.35 ? "Pending" : r < 0.75 ? "Processing" : "Shipped";
  if (daysFromEnd <= 9) return r < 0.1 ? "Processing" : r < 0.5 ? "Shipped" : "Completed";
  return r < 0.935 ? "Completed" : r < 0.97 ? "Refunded" : "Cancelled";
}

export function generateDemoDataset(): Dataset {
  const rand = mulberry32(20261115);
  const customers = buildCustomerPool(1400);
  let nextNewCustomer = 0;
  let orderNumber = 100_000;
  const orders: Order[] = [];
  const traffic: DailyTraffic[] = [];

  for (let d = 0; d < TOTAL_DAYS; d++) {
    const date = addDays(START_DATE, d);
    const t = d / (TOTAL_DAYS - 1);
    const month = Number(date.slice(5, 7));
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const weekdayFactor = weekday === 0 || weekday === 6 ? 1.15 : weekday === 1 ? 0.9 : 1;
    // A deliberate softer August 2026 so the insights engine has a real dip to detect.
    const dip = date.startsWith("2026-08") ? 0.78 : 1;
    const expected = 2.3 * (1 + 0.9 * t) * weekdayFactor * (SEASONALITY[month] ?? 1) * dip;
    const count = Math.max(0, Math.round(expected * (0.75 + rand() * 0.5)));

    const conversion = 0.026 + 0.006 * t + (rand() - 0.5) * 0.004;
    traffic.push({ date, sessions: Math.max(60, Math.round(expected / conversion)) });

    const weights = CATEGORY_NAMES.map((c) => CATEGORY_WEIGHT[c](t));
    const daysFromEnd = diffDays(date, END_DATE);

    for (let i = 0; i < count; i++) {
      const newProbability = 0.45 - 0.15 * t;
      const isNew = nextNewCustomer === 0 || (rand() < newProbability && nextNewCustomer < customers.length);
      const customer = isNew
        ? customers[nextNewCustomer++]
        : customers[Math.floor(rand() * nextNewCustomer)];

      const category = pickWeighted(CATEGORY_NAMES, weights, rand());
      const products = CATALOG[category];
      const product = products[Math.floor(rand() * products.length)];
      const qr = rand();
      const quantity = qr < 0.8 ? 1 : qr < 0.95 ? 2 : 3;
      const discount = rand() < 0.2 ? 0.85 : 1;

      orders.push({
        id: `IF-${++orderNumber}`,
        date,
        customer,
        product: product.name,
        category,
        quantity,
        amount: Math.round(product.price * quantity * discount * 100) / 100,
        status: pickStatus(daysFromEnd, rand()),
      });
    }
  }

  return {
    id: "demo",
    name: "Northwind Retail (demo)",
    source: "demo",
    importedAt: `${END_DATE}T09:00:00.000Z`,
    orders,
    traffic,
  };
}

export const DEMO_DATASET: Dataset = generateDemoDataset();
