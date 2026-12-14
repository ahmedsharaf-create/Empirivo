import type { LocalizedText } from "@/lib/game/types";

export type TryItKind = "revenueProfit" | "fixedVariable" | "margin" | "breakEven" | "pricing";

export interface Lesson {
  id: string;
  title: LocalizedText;
  explanation: LocalizedText;
  example: LocalizedText;
  question: LocalizedText;
  options: LocalizedText[];
  correct: number;
  answerExplanation: LocalizedText;
  tryIt: TryItKind;
  xp: number;
  skillPoints: number;
}

/** Academy lessons. Rewards are earned only by answering correctly — they can never be bought. */
export const LESSONS: Lesson[] = [
  {
    id: "revenue-profit",
    title: { en: "Revenue vs. Profit", ar: "الإيرادات مقابل الربح" },
    explanation: {
      en: "Revenue is all the money that comes in from sales. Profit is what is left after you pay every cost. A business can have big revenue and still lose money.",
      ar: "الإيرادات هي كل المال الذي يدخل من المبيعات. الربح هو ما يتبقى بعد دفع جميع التكاليف. قد تحقق الشركة إيرادات كبيرة ومع ذلك تخسر المال.",
    },
    example: {
      en: "Your café sells 100 cups at 4 coins: revenue = 400. Beans, milk and cups cost 150; rent and wages cost 200. Profit = 400 − 150 − 200 = 50 coins.",
      ar: "يبيع مقهاك 100 كوب بسعر 4 عملات: الإيرادات = 400. تكلفة البن والحليب والأكواب 150، والإيجار والرواتب 200. الربح = 400 − 150 − 200 = 50 عملة.",
    },
    question: {
      en: "A bakery earns 1,000 coins from sales and spends 1,200 coins on costs. What is true?",
      ar: "مخبز يحقق 1,000 عملة من المبيعات وينفق 1,200 عملة على التكاليف. ما العبارة الصحيحة؟",
    },
    options: [
      { en: "Its profit is 1,000 coins", ar: "ربحه 1,000 عملة" },
      { en: "It made a loss of 200 coins", ar: "تكبّد خسارة قدرها 200 عملة" },
      { en: "Its revenue is 200 coins", ar: "إيراداته 200 عملة" },
      { en: "It made a profit of 2,200 coins", ar: "حقق ربحًا قدره 2,200 عملة" },
    ],
    correct: 1,
    answerExplanation: {
      en: "Revenue is 1,000, but costs are 1,200. Profit = 1,000 − 1,200 = −200, which is a loss.",
      ar: "الإيرادات 1,000 لكن التكاليف 1,200. الربح = 1,000 − 1,200 = −200، أي خسارة.",
    },
    tryIt: "revenueProfit",
    xp: 50,
    skillPoints: 1,
  },
  {
    id: "fixed-variable",
    title: { en: "Fixed vs. Variable Costs", ar: "التكاليف الثابتة مقابل المتغيرة" },
    explanation: {
      en: "Fixed costs stay the same no matter how much you sell, like rent or insurance. Variable costs grow with every unit you sell, like coffee beans and paper cups.",
      ar: "التكاليف الثابتة لا تتغير مهما بعت، مثل الإيجار أو التأمين. أما التكاليف المتغيرة فتزداد مع كل وحدة تبيعها، مثل حبوب البن والأكواب الورقية.",
    },
    example: {
      en: "Rent is 300 coins a month whether you sell 10 cups or 1,000. But each cup needs 1.5 coins of ingredients, so 100 cups cost 150 coins.",
      ar: "الإيجار 300 عملة شهريًا سواء بعت 10 أكواب أو 1,000. لكن كل كوب يحتاج مكونات بقيمة 1.5 عملة، لذا تكلّف 100 كوب 150 عملة.",
    },
    question: {
      en: "Which of these is a variable cost for a coffee shop?",
      ar: "أيٌّ مما يلي يُعد تكلفة متغيرة للمقهى؟",
    },
    options: [
      { en: "Monthly rent", ar: "الإيجار الشهري" },
      { en: "Paper cups", ar: "الأكواب الورقية" },
      { en: "Shop insurance", ar: "تأمين المتجر" },
      { en: "The manager's fixed salary", ar: "الراتب الثابت للمدير" },
    ],
    correct: 1,
    answerExplanation: {
      en: "You need one more paper cup for every coffee sold, so that cost rises with sales. Rent, insurance and a fixed salary do not.",
      ar: "تحتاج كوبًا ورقيًا إضافيًا لكل قهوة تُباع، لذا ترتفع هذه التكلفة مع المبيعات. أما الإيجار والتأمين والراتب الثابت فلا تتغير.",
    },
    tryIt: "fixedVariable",
    xp: 50,
    skillPoints: 1,
  },
  {
    id: "profit-margin",
    title: { en: "Profit Margin", ar: "هامش الربح" },
    explanation: {
      en: "Profit margin shows how much of each sale you keep as profit. Margin = Profit ÷ Revenue × 100.",
      ar: "يوضح هامش الربح مقدار ما تحتفظ به كربح من كل عملية بيع. الهامش = الربح ÷ الإيرادات × 100.",
    },
    example: {
      en: "Revenue of 500 coins and profit of 100 coins gives a 20% margin: you keep 20 coins out of every 100 you sell.",
      ar: "إيرادات 500 عملة وربح 100 عملة يعطيان هامشًا قدره 20٪: تحتفظ بـ 20 عملة من كل 100 تبيعها.",
    },
    question: {
      en: "Revenue is 800 coins and profit is 200 coins. What is the profit margin?",
      ar: "الإيرادات 800 عملة والربح 200 عملة. ما هامش الربح؟",
    },
    options: [
      { en: "4%", ar: "4٪" },
      { en: "25%", ar: "25٪" },
      { en: "40%", ar: "40٪" },
      { en: "600%", ar: "600٪" },
    ],
    correct: 1,
    answerExplanation: {
      en: "200 ÷ 800 = 0.25, and 0.25 × 100 = 25%.",
      ar: "200 ÷ 800 = 0.25، و 0.25 × 100 = 25٪.",
    },
    tryIt: "margin",
    xp: 50,
    skillPoints: 1,
  },
  {
    id: "break-even",
    title: { en: "Break-even Point", ar: "نقطة التعادل" },
    explanation: {
      en: "Break-even is where revenue exactly covers all costs: no profit, no loss. Break-even units = Fixed Costs ÷ (Price − Variable Cost per unit).",
      ar: "نقطة التعادل هي حين تغطي الإيرادات جميع التكاليف تمامًا: لا ربح ولا خسارة. وحدات التعادل = التكاليف الثابتة ÷ (السعر − التكلفة المتغيرة للوحدة).",
    },
    example: {
      en: "Fixed costs are 300, the price is 4 and each cup costs 1.5 to make. Each cup contributes 2.5 coins, so you need 300 ÷ 2.5 = 120 cups to break even.",
      ar: "التكاليف الثابتة 300، والسعر 4، وتكلفة صنع الكوب 1.5. كل كوب يساهم بـ 2.5 عملة، لذا تحتاج 300 ÷ 2.5 = 120 كوبًا للوصول إلى التعادل.",
    },
    question: {
      en: "Fixed costs are 600 coins, the price is 5 and the variable cost is 2 per unit. How many units to break even?",
      ar: "التكاليف الثابتة 600 عملة، والسعر 5، والتكلفة المتغيرة 2 للوحدة. كم وحدة تحتاج للتعادل؟",
    },
    options: [
      { en: "120 units", ar: "120 وحدة" },
      { en: "200 units", ar: "200 وحدة" },
      { en: "300 units", ar: "300 وحدة" },
      { en: "600 units", ar: "600 وحدة" },
    ],
    correct: 1,
    answerExplanation: {
      en: "Each unit contributes 5 − 2 = 3 coins. 600 ÷ 3 = 200 units.",
      ar: "كل وحدة تساهم بـ 5 − 2 = 3 عملات. 600 ÷ 3 = 200 وحدة.",
    },
    tryIt: "breakEven",
    xp: 50,
    skillPoints: 1,
  },
  {
    id: "pricing-demand",
    title: { en: "Pricing and Customer Demand", ar: "التسعير وطلب العملاء" },
    explanation: {
      en: "Higher prices usually mean fewer customers. Too low and you can't cover costs; too high and nobody buys. Also remember capacity: if you can't serve more people, a lower price just gives money away.",
      ar: "الأسعار الأعلى تعني عادةً عملاء أقل. إذا كان السعر منخفضًا جدًا فلن تغطي التكاليف، وإذا كان مرتفعًا جدًا فلن يشتري أحد. وتذكّر السعة: إذا لم تستطع خدمة عدد أكبر، فخفض السعر يعني التخلي عن المال.",
    },
    example: {
      en: "At 4 coins, 130 people want coffee but you can only serve 100. Raising the price to 4.5 keeps about 100 customers: the same cups sold, more coins per cup.",
      ar: "بسعر 4 عملات يريد 130 شخصًا القهوة لكنك تخدم 100 فقط. رفع السعر إلى 4.5 يُبقي نحو 100 عميل: نفس عدد الأكواب، وعملات أكثر لكل كوب.",
    },
    question: {
      en: "Your shop is full with a long queue every day. What is the smartest first move?",
      ar: "متجرك ممتلئ وهناك طابور طويل كل يوم. ما الخطوة الأذكى أولًا؟",
    },
    options: [
      { en: "Cut prices to attract even more people", ar: "خفض الأسعار لجذب المزيد من الناس" },
      { en: "Raise the price slightly or add capacity", ar: "رفع السعر قليلًا أو زيادة السعة" },
      { en: "Buy expensive billboard advertising", ar: "شراء إعلانات لوحات باهظة" },
      { en: "Close the shop earlier", ar: "إغلاق المتجر مبكرًا" },
    ],
    correct: 1,
    answerExplanation: {
      en: "Demand is already higher than you can serve. A small price rise earns more per customer, and extra capacity lets you serve the queue. Cheaper prices or ads only make the queue longer.",
      ar: "الطلب أعلى مما تستطيع خدمته بالفعل. زيادة بسيطة في السعر تحقق ربحًا أكبر من كل عميل، والسعة الإضافية تتيح خدمة الطابور. أما خفض السعر أو الإعلانات فيطيل الطابور فقط.",
    },
    tryIt: "pricing",
    xp: 50,
    skillPoints: 1,
  },
];
