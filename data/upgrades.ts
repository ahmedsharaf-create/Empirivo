import type { BusinessId, CampaignConfig, UpgradeConfig } from "@/lib/game/types";

/**
 * Upgrade definitions per business. Effects are applied per level
 * (see lib/simulation/business.ts). Prices grow geometrically:
 * cost(level) = baseCost × costGrowth^level.
 */
export const UPGRADES: Record<BusinessId, UpgradeConfig[]> = {
  coffee: [
    {
      id: "machine",
      name: { en: "Better Coffee Machine", ar: "آلة قهوة أفضل" },
      description: {
        en: "Brew faster: +20% serving capacity per level.",
        ar: "تحضير أسرع: +20٪ من سعة الخدمة لكل مستوى.",
      },
      baseCost: 60,
      costGrowth: 1.5,
      maxLevel: 10,
      effect: { capacity: 0.2 },
    },
    {
      id: "decor",
      name: { en: "Store Decoration", ar: "ديكور المتجر" },
      description: {
        en: "A cozier shop attracts +10% more customers per level.",
        ar: "متجر أكثر دفئًا يجذب +10٪ عملاء إضافيين لكل مستوى.",
      },
      baseCost: 80,
      costGrowth: 1.5,
      maxLevel: 10,
      effect: { demand: 0.1 },
    },
    {
      id: "service",
      name: { en: "Faster Service", ar: "خدمة أسرع" },
      description: {
        en: "Train your team: each employee serves +15% more per level.",
        ar: "درّب فريقك: كل موظف يخدم +15٪ أكثر لكل مستوى.",
      },
      baseCost: 100,
      costGrowth: 1.55,
      maxLevel: 10,
      effect: { employeeEfficiency: 0.15 },
    },
    {
      id: "premium",
      name: { en: "Premium Ingredients", ar: "مكونات فاخرة" },
      description: {
        en: "Customers accept +8% higher prices, but each cup costs +4% more to make.",
        ar: "يقبل العملاء أسعارًا أعلى بنسبة 8٪، لكن تكلفة كل كوب ترتفع 4٪.",
      },
      baseCost: 150,
      costGrowth: 1.6,
      maxLevel: 8,
      effect: { priceTolerance: 0.08, unitCost: 0.04 },
    },
    {
      id: "seating",
      name: { en: "Larger Seating Area", ar: "منطقة جلوس أكبر" },
      description: {
        en: "+15% customer demand per level, but rent rises a little.",
        ar: "+15٪ من طلب العملاء لكل مستوى، مع زيادة بسيطة في الإيجار.",
      },
      baseCost: 200,
      costGrowth: 1.6,
      maxLevel: 8,
      effect: { demand: 0.15, fixedCost: 18 },
    },
  ],
  supermarket: [
    {
      id: "checkout",
      name: { en: "Self-Checkout Lanes", ar: "خطوط دفع ذاتي" },
      description: {
        en: "+20% checkout capacity per level.",
        ar: "+20٪ من سعة الدفع لكل مستوى.",
      },
      baseCost: 250,
      costGrowth: 1.5,
      maxLevel: 10,
      effect: { capacity: 0.2 },
    },
    {
      id: "layout",
      name: { en: "Smart Store Layout", ar: "تخطيط متجر ذكي" },
      description: {
        en: "Easier shopping: +10% demand per level.",
        ar: "تسوق أسهل: +10٪ من الطلب لكل مستوى.",
      },
      baseCost: 300,
      costGrowth: 1.5,
      maxLevel: 10,
      effect: { demand: 0.1 },
    },
    {
      id: "training",
      name: { en: "Staff Training", ar: "تدريب الموظفين" },
      description: {
        en: "Each employee handles +15% more shoppers per level.",
        ar: "كل موظف يخدم +15٪ متسوقين أكثر لكل مستوى.",
      },
      baseCost: 350,
      costGrowth: 1.55,
      maxLevel: 10,
      effect: { employeeEfficiency: 0.15 },
    },
    {
      id: "bulk",
      name: { en: "Bulk Suppliers", ar: "موردون بالجملة" },
      description: {
        en: "Buy in bulk: unit cost −5% per level.",
        ar: "الشراء بالجملة: تكلفة الوحدة −5٪ لكل مستوى.",
      },
      baseCost: 500,
      costGrowth: 1.6,
      maxLevel: 8,
      effect: { unitCost: -0.05 },
    },
    {
      id: "parking",
      name: { en: "Parking Lot", ar: "موقف سيارات" },
      description: {
        en: "+15% demand per level, small extra upkeep.",
        ar: "+15٪ من الطلب لكل مستوى، مع تكلفة صيانة بسيطة.",
      },
      baseCost: 650,
      costGrowth: 1.6,
      maxLevel: 8,
      effect: { demand: 0.15, fixedCost: 45 },
    },
  ],
  restaurant: [
    {
      id: "kitchen",
      name: { en: "Chef's Kitchen", ar: "مطبخ الشيف" },
      description: {
        en: "+20% meals served per level.",
        ar: "+20٪ وجبات مقدَّمة لكل مستوى.",
      },
      baseCost: 200,
      costGrowth: 1.5,
      maxLevel: 10,
      effect: { capacity: 0.2 },
    },
    {
      id: "interior",
      name: { en: "Interior Design", ar: "تصميم داخلي" },
      description: {
        en: "+10% demand per level.",
        ar: "+10٪ من الطلب لكل مستوى.",
      },
      baseCost: 240,
      costGrowth: 1.5,
      maxLevel: 10,
      effect: { demand: 0.1 },
    },
    {
      id: "waiters",
      name: { en: "Waiter Training", ar: "تدريب النادلين" },
      description: {
        en: "Each employee serves +15% more tables per level.",
        ar: "كل موظف يخدم +15٪ طاولات أكثر لكل مستوى.",
      },
      baseCost: 280,
      costGrowth: 1.55,
      maxLevel: 10,
      effect: { employeeEfficiency: 0.15 },
    },
    {
      id: "gourmet",
      name: { en: "Gourmet Menu", ar: "قائمة فاخرة" },
      description: {
        en: "Guests accept +10% higher prices; ingredients cost +5% more.",
        ar: "يقبل الضيوف أسعارًا أعلى 10٪؛ وترتفع تكلفة المكونات 5٪.",
      },
      baseCost: 400,
      costGrowth: 1.6,
      maxLevel: 8,
      effect: { priceTolerance: 0.1, unitCost: 0.05 },
    },
    {
      id: "terrace",
      name: { en: "Rooftop Terrace", ar: "تراس على السطح" },
      description: {
        en: "+15% demand per level, small extra rent.",
        ar: "+15٪ من الطلب لكل مستوى، مع إيجار إضافي بسيط.",
      },
      baseCost: 520,
      costGrowth: 1.6,
      maxLevel: 8,
      effect: { demand: 0.15, fixedCost: 36 },
    },
  ],
};

/** Marketing campaign templates (20 min, 45 min, 2 h); cost is scaled per business. */
function campaigns(scale: number): CampaignConfig[] {
  return [
    {
      id: "flyers",
      name: { en: "Street Flyers", ar: "منشورات الشارع" },
      cost: Math.round(60 * scale),
      demandBoost: 0.3,
      durationSec: 20 * 60,
    },
    {
      id: "social",
      name: { en: "Social Media Ads", ar: "إعلانات التواصل الاجتماعي" },
      cost: Math.round(200 * scale),
      demandBoost: 0.6,
      durationSec: 45 * 60,
    },
    {
      id: "billboard",
      name: { en: "City Billboard", ar: "لوحة إعلانية في المدينة" },
      cost: Math.round(600 * scale),
      demandBoost: 1.0,
      durationSec: 2 * 60 * 60,
    },
  ];
}

export const CAMPAIGNS: Record<BusinessId, CampaignConfig[]> = {
  coffee: campaigns(1),
  supermarket: campaigns(3),
  restaurant: campaigns(2.5),
};
