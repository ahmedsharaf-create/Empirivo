import type { LocalizedText } from "@/lib/game/types";

export type ChallengeControl = "price" | "staff" | "marketing" | "supplier";
export type ChallengeMetric = "profit" | "served" | "quality" | "expenses" | "margin" | "revenue";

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

/** Per-challenge changes to the shared daily scenario (a competitor, higher rent, a rush...). */
export type MarketConditions = Partial<
  Pick<typeof SCENARIO, "baseCustomers" | "referencePrice" | "ownerCapacity" | "capacityPerStaff" | "salary" | "rent">
>;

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
  market?: MarketConditions;
  /** Academy lesson that teaches the idea behind this challenge. */
  lesson?: string;
  difficulty: 1 | 2 | 3;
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
    lesson: "revenue-profit",
    difficulty: 1,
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
    lesson: "pricing-demand",
    difficulty: 1,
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
    lesson: "fixed-variable",
    difficulty: 2,
  },
  {
    id: "competitor",
    title: { en: "A Competitor Opens Next Door", ar: "منافس يفتح بجوارك" },
    story: {
      en: "A new chain café opened across the street and took a third of your customers. Your old plan no longer works.",
      ar: "افتتح مقهى تابع لسلسلة كبيرة في الجهة المقابلة وأخذ ثلث عملائك. خطتك القديمة لم تعد تنفع.",
    },
    goal: {
      en: "Get back to a daily profit of at least 150 coins with fewer customers in the market.",
      ar: "استعد ربحًا يوميًا لا يقل عن 150 عملة مع عدد أقل من العملاء في السوق.",
    },
    hint: {
      en: "With less demand, an idle team is expensive. Match staff to the customers you really have, then test whether marketing pays back.",
      ar: "مع طلب أقل يصبح الفريق غير المشغول مكلفًا. اجعل عدد الموظفين مناسبًا لعملائك الفعليين، ثم اختبر هل يسترد التسويق تكلفته.",
    },
    start: { price: 4, staff: 5, marketing: 0, supplier: 1 },
    controls: ["price", "staff", "marketing"],
    objectives: [{ metric: "profit", kind: "min", target: 150 }],
    reward: { coins: 400, xp: 100, gems: 3 },
    market: { baseCustomers: 200 },
    lesson: "capacity-productivity",
    difficulty: 2,
  },
  {
    id: "rent-increase",
    title: { en: "The Rent Went Up", ar: "الإيجار ارتفع" },
    story: {
      en: "The landlord raised the rent from 150 to 350 coins a day. The café was barely profitable before.",
      ar: "رفع المالك الإيجار من 150 إلى 350 عملة يوميًا، وكان المقهى بالكاد يربح قبل ذلك.",
    },
    goal: {
      en: "Earn at least 150 coins a day and keep service quality at 70% or higher.",
      ar: "حقق 150 عملة يوميًا على الأقل مع الحفاظ على جودة خدمة 70٪ أو أكثر.",
    },
    hint: {
      en: "A higher fixed cost raises your break-even point. You need more contribution from each cup, more cups, or both.",
      ar: "التكلفة الثابتة الأعلى ترفع نقطة التعادل. تحتاج مساهمة أكبر من كل كوب أو أكوابًا أكثر أو الاثنين معًا.",
    },
    start: { price: 3.5, staff: 3, marketing: 0, supplier: 1 },
    controls: ["price", "staff", "marketing", "supplier"],
    objectives: [
      { metric: "profit", kind: "min", target: 150 },
      { metric: "quality", kind: "min", target: 70 },
    ],
    reward: { coins: 450, xp: 110, gems: 4 },
    market: { rent: 350 },
    lesson: "break-even",
    difficulty: 3,
  },
  {
    id: "premium-brand",
    title: { en: "Build a Premium Brand", ar: "ابنِ علامة فاخرة" },
    story: {
      en: "Investors want Café Velvet to become the upscale spot in town: excellent coffee, great service and healthy margins.",
      ar: "يريد المستثمرون أن يصبح مقهى فيلفت المكان الراقي في المدينة: قهوة ممتازة وخدمة رائعة وهوامش ربح جيدة.",
    },
    goal: {
      en: "Reach a profit margin of at least 30% with service quality of 90% or higher.",
      ar: "حقق هامش ربح لا يقل عن 30٪ مع جودة خدمة 90٪ أو أكثر.",
    },
    hint: {
      en: "Premium ingredients cost more per cup, so the price must carry that cost. Serve everyone who comes, but don't overstaff.",
      ar: "المكونات الفاخرة أغلى لكل كوب، لذا يجب أن يغطي السعر هذه التكلفة. اخدم كل من يأتي لكن دون زيادة الموظفين.",
    },
    start: { price: 4, staff: 2, marketing: 0, supplier: 1 },
    controls: ["price", "supplier", "staff"],
    objectives: [
      { metric: "margin", kind: "min", target: 30 },
      { metric: "quality", kind: "min", target: 90 },
    ],
    reward: { coins: 500, xp: 120, gems: 4 },
    lesson: "profit-margin",
    difficulty: 2,
  },
  {
    id: "holiday-rush",
    title: { en: "Holiday Rush", ar: "زحمة الأعياد" },
    story: {
      en: "It's the holiday season and the street is packed. Demand is almost double, but your small team can't keep up.",
      ar: "إنه موسم الأعياد والشارع مزدحم. الطلب تضاعف تقريبًا لكن فريقك الصغير لا يستطيع المواكبة.",
    },
    goal: {
      en: "Serve at least 450 customers and earn at least 550 coins in one day.",
      ar: "اخدم 450 عميلًا على الأقل وحقق 550 عملة على الأقل في يوم واحد.",
    },
    hint: {
      en: "When customers are queuing, capacity is the limit, not demand. Add staff until the extra customers stop paying for the extra salary.",
      ar: "عندما يقف العملاء في طابور تكون السعة هي القيد لا الطلب. أضف موظفين حتى يتوقف العملاء الإضافيون عن تغطية الراتب الإضافي.",
    },
    start: { price: 4, staff: 2, marketing: 0, supplier: 1 },
    controls: ["staff", "price", "marketing"],
    objectives: [
      { metric: "served", kind: "min", target: 450 },
      { metric: "profit", kind: "min", target: 550 },
    ],
    reward: { coins: 500, xp: 120, gems: 4 },
    market: { baseCustomers: 560 },
    lesson: "capacity-productivity",
    difficulty: 2,
  },
  {
    id: "lean-budget",
    title: { en: "Lean Budget", ar: "ميزانية محدودة" },
    story: {
      en: "The bank will only extend your loan if daily spending stays under control. You must still turn a profit.",
      ar: "لن يمدد البنك قرضك إلا إذا بقي الإنفاق اليومي تحت السيطرة، ومع ذلك يجب أن تحقق ربحًا.",
    },
    goal: {
      en: "Keep total daily expenses at or below 550 coins while earning at least 250 coins profit.",
      ar: "اجعل إجمالي المصروفات اليومية 550 عملة أو أقل مع تحقيق ربح لا يقل عن 250 عملة.",
    },
    hint: {
      en: "Every cup sold adds ingredient cost, so selling more also spends more. Earn more per cup instead of selling as many as possible.",
      ar: "كل كوب يُباع يضيف تكلفة مكونات، فالبيع أكثر يعني إنفاقًا أكثر. اربح أكثر من كل كوب بدلًا من بيع أكبر عدد ممكن.",
    },
    start: { price: 3, staff: 4, marketing: 1, supplier: 1 },
    controls: ["price", "staff", "marketing", "supplier"],
    objectives: [
      { metric: "expenses", kind: "max", target: 550 },
      { metric: "profit", kind: "min", target: 250 },
    ],
    reward: { coins: 500, xp: 120, gems: 4 },
    lesson: "cash-flow",
    difficulty: 3,
  },
  {
    id: "wage-rise",
    title: { en: "Minimum Wage Rise", ar: "رفع الحد الأدنى للأجور" },
    story: {
      en: "A new law raises staff pay from 60 to 95 coins a day. You want to keep your customers happy without losing money.",
      ar: "قانون جديد يرفع أجر الموظف من 60 إلى 95 عملة يوميًا. تريد الحفاظ على رضا عملائك دون أن تخسر.",
    },
    goal: {
      en: "Serve at least 250 customers and earn at least 200 coins a day.",
      ar: "اخدم 250 عميلًا على الأقل وحقق 200 عملة يوميًا على الأقل.",
    },
    hint: {
      en: "Each employee is now more expensive, so check what each one adds in contribution. A small price change can cover higher wages.",
      ar: "كل موظف أصبح أغلى، فراجع كم يضيف كل منهم من مساهمة. تغيير بسيط في السعر قد يغطي الأجور الأعلى.",
    },
    start: { price: 3.5, staff: 5, marketing: 0, supplier: 1 },
    controls: ["price", "staff", "marketing"],
    objectives: [
      { metric: "served", kind: "min", target: 250 },
      { metric: "profit", kind: "min", target: 200 },
    ],
    reward: { coins: 450, xp: 110, gems: 4 },
    market: { salary: 95 },
    lesson: "pricing-demand",
    difficulty: 3,
  },
  {
    id: "market-leader",
    title: { en: "Become the Market Leader", ar: "كن رائد السوق" },
    story: {
      en: "The final test: run the best café in the city. You control every decision, and the targets are tough.",
      ar: "الاختبار الأخير: أدِر أفضل مقهى في المدينة. أنت تتحكم في كل القرارات والأهداف صعبة.",
    },
    goal: {
      en: "Earn at least 300 coins, serve at least 350 customers and keep quality at 85% or higher.",
      ar: "حقق 300 عملة على الأقل واخدم 350 عميلًا على الأقل وحافظ على جودة 85٪ أو أكثر.",
    },
    hint: {
      en: "Balance everything you learned: quality brings customers, marketing must pay back, and capacity must match demand.",
      ar: "وازن بين كل ما تعلمته: الجودة تجلب العملاء، والتسويق يجب أن يسترد تكلفته، والسعة يجب أن تناسب الطلب.",
    },
    start: { price: 3, staff: 2, marketing: 0, supplier: 0 },
    controls: ["price", "staff", "marketing", "supplier"],
    objectives: [
      { metric: "profit", kind: "min", target: 300 },
      { metric: "served", kind: "min", target: 350 },
      { metric: "quality", kind: "min", target: 85 },
    ],
    reward: { coins: 800, xp: 200, gems: 6 },
    lesson: "marketing-roi",
    difficulty: 3,
  },
];
