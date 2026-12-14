import type { GameState, LocalizedText } from "@/lib/game/types";
import { LESSONS } from "./lessons";

export interface AchievementConfig {
  id: string;
  icon: "wrench" | "user" | "book" | "coins" | "store" | "megaphone" | "graduation" | "trophy" | "coffee" | "crown";
  title: LocalizedText;
  description: LocalizedText;
  gems: number;
  /** Unlocks when this returns true. Checked after every action and tick. */
  check: (s: GameState) => boolean;
}

export const ACHIEVEMENTS: AchievementConfig[] = [
  {
    id: "first-upgrade",
    icon: "wrench",
    title: { en: "First Upgrade", ar: "أول تطوير" },
    description: { en: "Buy your first upgrade.", ar: "اشترِ أول تطوير لك." },
    gems: 2,
    check: (s) => s.stats.upgradesBought >= 1,
  },
  {
    id: "first-employee",
    icon: "user",
    title: { en: "First Employee", ar: "أول موظف" },
    description: { en: "Hire your first employee.", ar: "وظّف أول موظف لديك." },
    gems: 2,
    check: (s) => s.stats.employeesHired >= 1,
  },
  {
    id: "first-lesson",
    icon: "book",
    title: { en: "First Lesson", ar: "أول درس" },
    description: { en: "Complete an Academy lesson.", ar: "أكمل درسًا في الأكاديمية." },
    gems: 2,
    check: (s) => s.stats.lessonsCompleted >= 1,
  },
  {
    id: "coins-1000",
    icon: "coins",
    title: { en: "First 1,000 Coins", ar: "أول 1,000 عملة" },
    description: { en: "Earn 1,000 Coins in total.", ar: "اكسب 1,000 عملة إجمالًا." },
    gems: 3,
    check: (s) => s.stats.coinsEarned >= 1000,
  },
  {
    id: "first-campaign",
    icon: "megaphone",
    title: { en: "Making Noise", ar: "صنع الضجة" },
    description: { en: "Launch your first marketing campaign.", ar: "أطلق أول حملة تسويقية." },
    gems: 2,
    check: (s) => s.stats.campaignsLaunched >= 1,
  },
  {
    id: "coffee-5",
    icon: "coffee",
    title: { en: "Coffee Mogul", ar: "ملك القهوة" },
    description: { en: "Raise the Coffee Shop to level 5.", ar: "ارفع المقهى إلى المستوى 5." },
    gems: 4,
    check: (s) => s.businesses.coffee.level >= 5,
  },
  {
    id: "business-owner",
    icon: "store",
    title: { en: "Business Owner", ar: "صاحب أعمال" },
    description: { en: "Own two businesses.", ar: "امتلك نشاطين تجاريين." },
    gems: 5,
    check: (s) => Object.values(s.businesses).filter((b) => b.unlocked).length >= 2,
  },
  {
    id: "challenger",
    icon: "trophy",
    title: { en: "Problem Solver", ar: "حلّال المشكلات" },
    description: { en: "Complete a business challenge.", ar: "أكمل تحديًا تجاريًا." },
    gems: 3,
    check: (s) => s.stats.challengesCompleted >= 1,
  },
  {
    id: "scholar",
    icon: "graduation",
    title: { en: "Business Scholar", ar: "باحث الأعمال" },
    description: { en: "Complete every Academy lesson.", ar: "أكمل جميع دروس الأكاديمية." },
    gems: 5,
    check: (s) => LESSONS.every((l) => s.lessons[l.id]?.completed),
  },
  {
    id: "tycoon",
    icon: "crown",
    title: { en: "Rising Tycoon", ar: "قطب صاعد" },
    description: { en: "Earn 25,000 Coins in total.", ar: "اكسب 25,000 عملة إجمالًا." },
    gems: 10,
    check: (s) => s.stats.coinsEarned >= 25000,
  },
];
