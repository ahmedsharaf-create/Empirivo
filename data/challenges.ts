import type { LocalizedText } from "@/lib/game/types";

export type ChallengeControl = "price" | "staff" | "marketing" | "supplier";
export type ChallengeMetric = "profit" | "served" | "quality" | "expenses";

export interface ChallengeDecisions {
  price: number;
  staff: number;
  marketing: number; // 0 none, 1 flyers, 2 social, 3 billboard
  supplier: number; // 0 budget, 1 standard, 2 premium
}

export interface ChallengeObjective {
  metric: ChallengeMetric;
  /** "min": value must be ≥ target. "max": value must be ≤ target. */
  kind: "min" | "max";
  target: number;
}

export interface ChallengeConfig {
  id: string;
  title: LocalizedText;
  story: LocalizedText;
  goal: LocalizedText;
  hint: LocalizedText;
  start: ChallengeDecisions;
  controls: ChallengeControl[];
  objectives: ChallengeObjective[];
  reward: { coins: number; xp: number; gems: number };
}

/**
 * Daily scenario parameters shared by every challenge (see lib/simulation/challenge.ts).
 * Kept separate from the idle game so challenges are fair and repeatable.
 */
export const SCENARIO = {
  baseCustomers: 300, // per day at the reference price
  referencePrice: 4,
  ownerCapacity: 80, // customers the owner serves per day
  capacityPerStaff: 60,
  salary: 60, // per staff member per day
  rent: 150, // per day
  minPrice: 1,
  maxPrice: 10,
  priceStep: 0.5,
  maxStaff: 8,
  marketing: [
    { cost: 0, boost: 0 },
    { cost: 50, boost: 0.15 },
    { cost: 120, boost: 0.35 },
    { cost: 250, boost: 0.6 },
  ],
  supplier: [
    { unitCost: 1.0, quality: 0.4 },
    { unitCost: 1.5, quality: 0.85 },
    { unitCost: 2.2, quality: 1.0 },
  ],
};

export const CHALLENGES: ChallengeConfig[] = [
  {
    id: "increase-profit",
    title: { en: "Increase Profit", ar: "زيادة الربح" },
    story: {
      en: "Café Sunrise is busy all day but still loses money. The previous owner priced coffee very low and hired too many people.",
      ar: "مقهى الشروق مزدحم طوال اليوم لكنه ما زال يخسر. المالك السابق سعّر القهوة منخفضة جدًا ووظّف عددًا كبيرًا من الموظفين.",
    },
    goal: {
      en: "Reach a daily profit of at least 250 coins.",
      ar: "حقق ربحًا يوميًا لا يقل عن 250 عملة.",
    },
    hint: {
      en: "Check whether the extra staff are actually needed, and whether customers would accept a fairer price.",
      ar: "تحقق مما إذا كان الموظفون الإضافيون ضروريين فعلًا، وهل سيقبل العملاء سعرًا أكثر عدلًا.",
    },
    start: { price: 2.5, staff: 6, marketing: 0, supplier: 1 },
    controls: ["price", "staff"],
    objectives: [{ metric: "profit", kind: "min", target: 250 }],
    reward: { coins: 300, xp: 80, gems: 3 },
  },
  {
    id: "improve-demand",
    title: { en: "Improve Customer Demand", ar: "تحسين طلب العملاء" },
    story: {
      en: "Bean There Café is quiet. Prices are high and nobody in the neighborhood knows it exists.",
      ar: "مقهى بين ذير هادئ جدًا. الأسعار مرتفعة ولا أحد في الحي يعرف بوجوده.",
    },
    goal: {
      en: "Serve at least 300 customers a day while keeping profit at 100 coins or more.",
      ar: "اخدم 300 عميل يوميًا على الأقل مع الحفاظ على ربح لا يقل عن 100 عملة.",
    },
    hint: {
      en: "Demand responds to both price and marketing, but you also need enough staff to serve everyone.",
      ar: "يتأثر الطلب بالسعر والتسويق معًا، لكنك تحتاج أيضًا إلى موظفين كافين لخدمة الجميع.",
    },
    start: { price: 6, staff: 4, marketing: 0, supplier: 1 },
    controls: ["price", "marketing", "staff"],
    objectives: [
      { metric: "served", kind: "min", target: 300 },
      { metric: "profit", kind: "min", target: 100 },
    ],
    reward: { coins: 350, xp: 80, gems: 3 },
  },
  {
    id: "control-expenses",
    title: { en: "Control Expenses", ar: "التحكم في المصروفات" },
    story: {
      en: "Grand Brew spends on everything: premium suppliers, a huge team and a billboard. Customers love it, but profit is tiny.",
      ar: "مقهى جراند برو ينفق على كل شيء: موردون فاخرون وفريق ضخم ولوحة إعلانية. العملاء يحبونه لكن الربح ضئيل.",
    },
    goal: {
      en: "Reach a daily profit of 250 coins while keeping service quality at 75% or higher.",
      ar: "حقق ربحًا يوميًا قدره 250 عملة مع الحفاظ على جودة خدمة 75٪ أو أكثر.",
    },
    hint: {
      en: "Cutting every cost is not the answer: the cheapest supplier hurts quality. Find the expenses that don't bring enough value.",
      ar: "خفض كل التكاليف ليس هو الحل: أرخص مورد يضر بالجودة. ابحث عن المصروفات التي لا تحقق قيمة كافية.",
    },
    start: { price: 4, staff: 7, marketing: 3, supplier: 2 },
    controls: ["staff", "marketing", "supplier", "price"],
    objectives: [
      { metric: "profit", kind: "min", target: 250 },
      { metric: "quality", kind: "min", target: 75 },
    ],
    reward: { coins: 400, xp: 100, gems: 4 },
  },
];
