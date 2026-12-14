import type { CounterKey, LocalizedText } from "@/lib/game/types";

export interface MissionConfig {
  id: string;
  title: LocalizedText;
  instructions: LocalizedText;
  counter: CounterKey;
  target: number;
  reward: { coins: number; xp: number; gems: number };
}

/**
 * Daily missions. Progress counts actions since the last reset.
 * Reset strategy (demo only): missions reset when the player's LOCAL calendar date changes
 * (checked on load and every game tick). There is no server; a player could change their
 * device clock to reset early. That is acceptable for an offline demo.
 */
export const MISSIONS: MissionConfig[] = [
  {
    id: "upgrade",
    title: { en: "Upgrade a business", ar: "طوّر نشاطًا تجاريًا" },
    instructions: {
      en: "Open the Coffee Shop → Upgrades and buy any upgrade.",
      ar: "افتح المقهى ← التطويرات واشترِ أي تطوير.",
    },
    counter: "upgradesBought",
    target: 1,
    reward: { coins: 50, xp: 10, gems: 0 },
  },
  {
    id: "hire",
    title: { en: "Hire one employee", ar: "وظّف موظفًا واحدًا" },
    instructions: {
      en: "Open a business → Team and hire a new employee.",
      ar: "افتح نشاطًا تجاريًا ← الفريق ووظّف موظفًا جديدًا.",
    },
    counter: "employeesHired",
    target: 1,
    reward: { coins: 80, xp: 15, gems: 0 },
  },
  {
    id: "lesson",
    title: { en: "Complete an Academy lesson", ar: "أكمل درسًا في الأكاديمية" },
    instructions: {
      en: "Go to Academy, read a lesson and answer its question correctly.",
      ar: "اذهب إلى الأكاديمية، اقرأ درسًا وأجب عن سؤاله إجابة صحيحة.",
    },
    counter: "lessonsCompleted",
    target: 1,
    reward: { coins: 0, xp: 10, gems: 2 },
  },
  {
    id: "earn",
    title: { en: "Earn 100 Coins", ar: "اكسب 100 عملة" },
    instructions: {
      en: "Let your businesses run. Profit counts toward this goal.",
      ar: "دع أنشطتك التجارية تعمل. الأرباح تُحتسب ضمن هذا الهدف.",
    },
    counter: "coinsEarned",
    target: 100,
    reward: { coins: 30, xp: 10, gems: 0 },
  },
  {
    id: "report",
    title: { en: "Review the financial report", ar: "راجع التقرير المالي" },
    instructions: {
      en: "Open a business → Report to see your profit and loss.",
      ar: "افتح نشاطًا تجاريًا ← التقرير لرؤية الأرباح والخسائر.",
    },
    counter: "reportsViewed",
    target: 1,
    reward: { coins: 20, xp: 10, gems: 0 },
  },
  {
    id: "price",
    title: { en: "Adjust a price", ar: "عدّل سعرًا" },
    instructions: {
      en: "Open a business → Pricing and change the product price.",
      ar: "افتح نشاطًا تجاريًا ← التسعير وغيّر سعر المنتج.",
    },
    counter: "pricesChanged",
    target: 1,
    reward: { coins: 20, xp: 5, gems: 0 },
  },
  {
    id: "marketing",
    title: { en: "Launch a marketing campaign", ar: "أطلق حملة تسويقية" },
    instructions: {
      en: "Open a business → Marketing and start any campaign.",
      ar: "افتح نشاطًا تجاريًا ← التسويق وابدأ أي حملة.",
    },
    counter: "campaignsLaunched",
    target: 1,
    reward: { coins: 0, xp: 15, gems: 1 },
  },
];
