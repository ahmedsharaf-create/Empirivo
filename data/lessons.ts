import type { LocalizedText } from "@/lib/game/types";

export type TryItKind = "revenueProfit" | "fixedVariable" | "margin" | "breakEven" | "pricing";

export interface PracticeQuestion {
  question: LocalizedText;
  options: LocalizedText[];
  correct: number;
  explanation: LocalizedText;
}

export interface Lesson {
  id: string;
  title: LocalizedText;
  /** One-line summary shown in the lesson list. */
  summary: LocalizedText;
  /** Explanation paragraphs. */
  sections: LocalizedText[];
  keyPoints: LocalizedText[];
  formula?: LocalizedText;
  example: LocalizedText;
  /** A typical management mistake to avoid. */
  mistake: LocalizedText;
  tryIt?: TryItKind;
  /** Practice questions; the lesson is complete once all are answered correctly. */
  questions: PracticeQuestion[];
  xp: number;
  skillPoints: number;
}

/**
 * Empire Academy curriculum: business-management fundamentals.
 * Rewards are earned only by answering the practice questions — they can never be bought.
 */
export const LESSONS: Lesson[] = [
  {
    id: "revenue-profit",
    title: { en: "Revenue vs. Profit", ar: "الإيرادات مقابل الربح" },
    summary: {
      en: "Why selling a lot is not the same as making money.",
      ar: "لماذا لا يعني البيع الكثير بالضرورة كسب المال.",
    },
    sections: [
      {
        en: "Revenue (also called sales or turnover) is all the money that comes in from customers. If you sell 100 coffees at 4 coins, your revenue is 400 coins, before you pay for anything.",
        ar: "الإيرادات (وتسمى أيضًا المبيعات) هي كل المال الذي يدخل من العملاء. إذا بعت 100 قهوة بسعر 4 عملات فإيراداتك 400 عملة، قبل أن تدفع أي شيء.",
      },
      {
        en: "Profit is what remains after you pay every cost: ingredients, rent, salaries, marketing. Profit = Revenue − Total Costs. When costs are bigger than revenue, the result is negative: a loss.",
        ar: "الربح هو ما يتبقى بعد دفع كل التكاليف: المكونات والإيجار والرواتب والتسويق. الربح = الإيرادات − إجمالي التكاليف. وعندما تكون التكاليف أكبر من الإيرادات تكون النتيجة سالبة: خسارة.",
      },
      {
        en: "Managers watch both numbers. Revenue tells you whether customers want your product. Profit tells you whether the business can survive and grow. Growing revenue while profit shrinks is a warning sign.",
        ar: "يراقب المديرون الرقمين معًا. الإيرادات تخبرك هل يريد العملاء منتجك، والربح يخبرك هل يستطيع النشاط البقاء والنمو. نمو الإيرادات مع تراجع الربح علامة تحذير.",
      },
    ],
    keyPoints: [
      { en: "Revenue = money in from sales.", ar: "الإيرادات = المال الداخل من المبيعات." },
      { en: "Profit = revenue minus ALL costs.", ar: "الربح = الإيرادات ناقص كل التكاليف." },
      { en: "High revenue can still hide a loss.", ar: "الإيرادات المرتفعة قد تخفي خسارة." },
    ],
    formula: { en: "Profit = Revenue − Total Costs", ar: "الربح = الإيرادات − إجمالي التكاليف" },
    example: {
      en: "Your café sells 100 cups at 4 coins: revenue = 400. Beans, milk and cups cost 150; rent and wages cost 200. Profit = 400 − 150 − 200 = 50 coins.",
      ar: "يبيع مقهاك 100 كوب بسعر 4 عملات: الإيرادات = 400. تكلفة البن والحليب والأكواب 150، والإيجار والرواتب 200. الربح = 400 − 150 − 200 = 50 عملة.",
    },
    mistake: {
      en: "Celebrating a record sales month without checking costs. A big discount campaign can double revenue and still lose money.",
      ar: "الاحتفال بشهر مبيعات قياسي دون مراجعة التكاليف. حملة خصومات كبيرة قد تضاعف الإيرادات ومع ذلك تخسر المال.",
    },
    tryIt: "revenueProfit",
    questions: [
      {
        question: {
          en: "A bakery earns 1,000 coins from sales and spends 1,200 coins on costs. What is true?",
          ar: "مخبز يحقق 1,000 عملة من المبيعات وينفق 1,200 عملة على التكاليف. ما العبارة الصحيحة؟",
        },
        options: [
          { en: "Its profit is 1,000 coins", ar: "ربحه 1,000 عملة" },
          { en: "It made a loss of 200 coins", ar: "تكبّد خسارة قدرها 200 عملة" },
          { en: "Its revenue is 200 coins", ar: "إيراداته 200 عملة" },
        ],
        correct: 1,
        explanation: {
          en: "Profit = 1,000 − 1,200 = −200. A negative profit is a loss.",
          ar: "الربح = 1,000 − 1,200 = −200. الربح السالب يعني خسارة.",
        },
      },
      {
        question: {
          en: "A shop sells 50 items at 6 coins each. What is its revenue?",
          ar: "متجر يبيع 50 قطعة بسعر 6 عملات للقطعة. كم إيراداته؟",
        },
        options: [
          { en: "56 coins", ar: "56 عملة" },
          { en: "300 coins", ar: "300 عملة" },
          { en: "It depends on its costs", ar: "يعتمد على تكاليفه" },
        ],
        correct: 1,
        explanation: {
          en: "Revenue = units × price = 50 × 6 = 300. Costs affect profit, not revenue.",
          ar: "الإيرادات = الوحدات × السعر = 50 × 6 = 300. التكاليف تؤثر على الربح لا على الإيرادات.",
        },
      },
      {
        question: {
          en: "Shop A: revenue 2,000, costs 1,900. Shop B: revenue 800, costs 500. Which is more profitable?",
          ar: "المتجر أ: إيرادات 2,000 وتكاليف 1,900. المتجر ب: إيرادات 800 وتكاليف 500. أيهما أربح؟",
        },
        options: [
          { en: "Shop A, because it sells more", ar: "المتجر أ لأنه يبيع أكثر" },
          { en: "Shop B: 300 profit vs. 100", ar: "المتجر ب: ربح 300 مقابل 100" },
          { en: "They are equal", ar: "متساويان" },
        ],
        correct: 1,
        explanation: {
          en: "A makes 2,000 − 1,900 = 100. B makes 800 − 500 = 300. Smaller revenue, bigger profit.",
          ar: "أ يحقق 2,000 − 1,900 = 100، وب يحقق 800 − 500 = 300. إيرادات أقل لكن ربح أكبر.",
        },
      },
      {
        question: {
          en: "Revenue grew 20% this month but profit fell. What should a manager check first?",
          ar: "نمت الإيرادات 20٪ هذا الشهر لكن الربح انخفض. ماذا يراجع المدير أولًا؟",
        },
        options: [
          { en: "Nothing, revenue grew", ar: "لا شيء، الإيرادات نمت" },
          { en: "Whether costs grew faster than revenue", ar: "هل نمت التكاليف أسرع من الإيرادات" },
          { en: "Only the number of customers", ar: "عدد العملاء فقط" },
        ],
        correct: 1,
        explanation: {
          en: "If profit fell while revenue rose, costs grew faster. Find which cost (discounts, wages, ingredients) is responsible.",
          ar: "إذا انخفض الربح مع ارتفاع الإيرادات فالتكاليف نمت أسرع. ابحث عن التكلفة المسؤولة (الخصومات أو الأجور أو المكونات).",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "fixed-variable",
    title: { en: "Fixed vs. Variable Costs", ar: "التكاليف الثابتة مقابل المتغيرة" },
    summary: {
      en: "Know which costs move with sales and which never do.",
      ar: "اعرف أي التكاليف تتحرك مع المبيعات وأيها لا يتغير.",
    },
    sections: [
      {
        en: "Fixed costs stay the same no matter how much you sell in a period: rent, insurance, software subscriptions, a manager's fixed salary. You pay them even on a day with zero customers.",
        ar: "التكاليف الثابتة لا تتغير مهما بعت خلال فترة معينة: الإيجار والتأمين واشتراكات البرامج والراتب الثابت للمدير. تدفعها حتى في يوم بلا عملاء.",
      },
      {
        en: "Variable costs grow with every unit you sell: coffee beans, milk, paper cups, packaging, delivery fees, sales commissions. Sell twice as much and they roughly double.",
        ar: "التكاليف المتغيرة تزداد مع كل وحدة تبيعها: البن والحليب والأكواب الورقية والتغليف ورسوم التوصيل وعمولات المبيعات. إذا بعت الضعف تتضاعف تقريبًا.",
      },
      {
        en: "Why it matters: a business with high fixed costs needs a lot of sales before it earns anything, but every extra sale after that is very profitable. A business with high variable costs is safer when sales are low, but each sale earns less.",
        ar: "لماذا يهم ذلك: النشاط ذو التكاليف الثابتة المرتفعة يحتاج مبيعات كثيرة قبل أن يربح، لكن كل بيعة إضافية بعد ذلك مربحة جدًا. والنشاط ذو التكاليف المتغيرة المرتفعة أكثر أمانًا حين تقل المبيعات، لكن كل بيعة تربح أقل.",
      },
    ],
    keyPoints: [
      { en: "Fixed: paid even with zero sales.", ar: "الثابتة: تُدفع حتى مع صفر مبيعات." },
      { en: "Variable: rises with every unit sold.", ar: "المتغيرة: ترتفع مع كل وحدة مباعة." },
      { en: "Total costs = fixed + variable.", ar: "إجمالي التكاليف = الثابتة + المتغيرة." },
    ],
    formula: {
      en: "Total Costs = Fixed Costs + (Variable Cost per Unit × Units)",
      ar: "إجمالي التكاليف = التكاليف الثابتة + (التكلفة المتغيرة للوحدة × عدد الوحدات)",
    },
    example: {
      en: "Rent is 300 coins a month whether you sell 10 cups or 1,000. Each cup needs 1.5 coins of ingredients, so 100 cups cost 150 and 1,000 cups cost 1,500. Total for 1,000 cups = 300 + 1,500 = 1,800.",
      ar: "الإيجار 300 عملة شهريًا سواء بعت 10 أكواب أو 1,000. كل كوب يحتاج مكونات بـ 1.5 عملة، فتكلف 100 كوب 150 و1,000 كوب 1,500. الإجمالي لـ 1,000 كوب = 300 + 1,500 = 1,800.",
    },
    mistake: {
      en: "Cutting the price to attract customers without remembering that every extra cup also adds variable cost.",
      ar: "خفض السعر لجذب العملاء دون تذكّر أن كل كوب إضافي يضيف أيضًا تكلفة متغيرة.",
    },
    tryIt: "fixedVariable",
    questions: [
      {
        question: { en: "Which is a variable cost for a coffee shop?", ar: "أيٌّ مما يلي تكلفة متغيرة للمقهى؟" },
        options: [
          { en: "Monthly rent", ar: "الإيجار الشهري" },
          { en: "Paper cups", ar: "الأكواب الورقية" },
          { en: "Shop insurance", ar: "تأمين المتجر" },
        ],
        correct: 1,
        explanation: {
          en: "Each coffee sold needs one more cup, so the cost rises with sales.",
          ar: "كل قهوة تُباع تحتاج كوبًا إضافيًا، فتزداد التكلفة مع المبيعات.",
        },
      },
      {
        question: {
          en: "Rent is 500/month and each meal costs 4 to make. What are total costs for 200 meals?",
          ar: "الإيجار 500 شهريًا وتكلفة صنع الوجبة 4. كم إجمالي التكاليف لـ 200 وجبة؟",
        },
        options: [
          { en: "800", ar: "800" },
          { en: "1,300", ar: "1,300" },
          { en: "2,000", ar: "2,000" },
        ],
        correct: 1,
        explanation: {
          en: "Fixed 500 + variable (4 × 200 = 800) = 1,300.",
          ar: "الثابتة 500 + المتغيرة (4 × 200 = 800) = 1,300.",
        },
      },
      {
        question: {
          en: "A shop closes for a holiday week and sells nothing. Which costs does it still pay?",
          ar: "متجر يغلق أسبوع إجازة ولا يبيع شيئًا. أي التكاليف ما زال يدفعها؟",
        },
        options: [
          { en: "Fixed costs like rent", ar: "التكاليف الثابتة مثل الإيجار" },
          { en: "Variable costs like ingredients", ar: "التكاليف المتغيرة مثل المكونات" },
          { en: "No costs at all", ar: "لا تكاليف على الإطلاق" },
        ],
        correct: 0,
        explanation: {
          en: "Fixed costs don't depend on sales, so they are paid even with zero sales.",
          ar: "التكاليف الثابتة لا تعتمد على المبيعات، لذا تُدفع حتى مع صفر مبيعات.",
        },
      },
      {
        question: {
          en: "In Empirivo, hiring an employee adds a salary every hour, whether or not customers come. How does the game treat it?",
          ar: "في إمبريفو، التوظيف يضيف راتبًا كل ساعة سواء جاء العملاء أم لا. كيف تعامله اللعبة؟",
        },
        options: [
          { en: "As a variable cost", ar: "كتكلفة متغيرة" },
          { en: "As an operating (fixed) expense", ar: "كمصروف تشغيلي (ثابت)" },
          { en: "As revenue", ar: "كإيراد" },
        ],
        correct: 1,
        explanation: {
          en: "Salaries are paid per hour regardless of units sold, so they sit with rent in operating expenses.",
          ar: "الرواتب تُدفع بالساعة بغض النظر عن الوحدات المباعة، لذا توضع مع الإيجار في المصروفات التشغيلية.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "profit-margin",
    title: { en: "Profit Margin", ar: "هامش الربح" },
    summary: {
      en: "Measure how much of every sale you keep.",
      ar: "قِس كم تحتفظ به من كل عملية بيع.",
    },
    sections: [
      {
        en: "Profit margin shows how much of each sale you keep as profit, as a percentage. A 20% margin means that out of every 100 coins of sales, 20 coins are profit.",
        ar: "يوضح هامش الربح نسبة ما تحتفظ به كربح من كل عملية بيع. هامش 20٪ يعني أن كل 100 عملة مبيعات منها 20 عملة ربح.",
      },
      {
        en: "Margins let you compare businesses of different sizes. A huge supermarket and a small café can't be compared by profit alone, but their margins tell you which one turns sales into profit more efficiently.",
        ar: "تتيح الهوامش مقارنة أنشطة بأحجام مختلفة. لا يمكن مقارنة سوبر ماركت ضخم بمقهى صغير بالربح وحده، لكن الهامش يخبرك أيهما يحوّل المبيعات إلى ربح بكفاءة أكبر.",
      },
      {
        en: "Gross margin uses gross profit (after the cost of goods only); operating margin uses operating profit (after rent, salaries and other expenses too). Supermarkets often run on thin margins and high volume; restaurants on higher margins and fewer customers.",
        ar: "الهامش الإجمالي يستخدم إجمالي الربح (بعد تكلفة البضاعة فقط)، والهامش التشغيلي يستخدم الربح التشغيلي (بعد الإيجار والرواتب والمصروفات الأخرى أيضًا). السوبر ماركت يعمل غالبًا بهوامش ضيقة وحجم مبيعات كبير، والمطعم بهوامش أعلى وعملاء أقل.",
      },
    ],
    keyPoints: [
      { en: "Margin = profit ÷ revenue × 100.", ar: "الهامش = الربح ÷ الإيرادات × 100." },
      { en: "Use it to compare businesses of any size.", ar: "استخدمه للمقارنة بين أنشطة بأي حجم." },
      { en: "Zero revenue means the margin is undefined.", ar: "صفر إيرادات يعني أن الهامش غير معرّف." },
    ],
    formula: { en: "Profit Margin % = (Profit ÷ Revenue) × 100", ar: "هامش الربح ٪ = (الربح ÷ الإيرادات) × 100" },
    example: {
      en: "Revenue of 500 coins and profit of 100 coins gives a 20% margin. If next month revenue is 1,000 and profit 150, profit grew but the margin fell to 15%: you are keeping less of each sale.",
      ar: "إيرادات 500 عملة وربح 100 عملة يعطيان هامشًا 20٪. إذا كانت الإيرادات الشهر التالي 1,000 والربح 150، فالربح نما لكن الهامش انخفض إلى 15٪: أنت تحتفظ بأقل من كل بيعة.",
    },
    mistake: {
      en: "Looking only at total profit. Falling margins often reveal rising costs or too many discounts before profit itself drops.",
      ar: "النظر إلى إجمالي الربح فقط. الهوامش المتراجعة تكشف غالبًا ارتفاع التكاليف أو كثرة الخصومات قبل أن ينخفض الربح نفسه.",
    },
    tryIt: "margin",
    questions: [
      {
        question: { en: "Revenue is 800 and profit is 200. What is the margin?", ar: "الإيرادات 800 والربح 200. ما الهامش؟" },
        options: [
          { en: "4%", ar: "4٪" },
          { en: "25%", ar: "25٪" },
          { en: "40%", ar: "40٪" },
        ],
        correct: 1,
        explanation: { en: "200 ÷ 800 = 0.25 → 25%.", ar: "200 ÷ 800 = 0.25 ← 25٪." },
      },
      {
        question: {
          en: "Café: revenue 400, profit 80. Supermarket: revenue 5,000, profit 250. Which has the higher margin?",
          ar: "مقهى: إيرادات 400 وربح 80. سوبر ماركت: إيرادات 5,000 وربح 250. أيهما هامشه أعلى؟",
        },
        options: [
          { en: "The café (20% vs. 5%)", ar: "المقهى (20٪ مقابل 5٪)" },
          { en: "The supermarket, it earns more", ar: "السوبر ماركت لأنه يربح أكثر" },
          { en: "They are the same", ar: "متساويان" },
        ],
        correct: 0,
        explanation: {
          en: "Café: 80 ÷ 400 = 20%. Supermarket: 250 ÷ 5,000 = 5%. Bigger profit, smaller margin.",
          ar: "المقهى: 80 ÷ 400 = 20٪. السوبر ماركت: 250 ÷ 5,000 = 5٪. ربح أكبر لكن هامش أصغر.",
        },
      },
      {
        question: {
          en: "You want a 30% margin on 1,000 coins of revenue. What profit do you need?",
          ar: "تريد هامش 30٪ على إيرادات 1,000 عملة. كم ربحًا تحتاج؟",
        },
        options: [
          { en: "30", ar: "30" },
          { en: "300", ar: "300" },
          { en: "700", ar: "700" },
        ],
        correct: 1,
        explanation: { en: "30% × 1,000 = 300. Costs must stay at or below 700.", ar: "30٪ × 1,000 = 300. يجب ألا تتجاوز التكاليف 700." },
      },
      {
        question: {
          en: "Your margin dropped from 25% to 15% while sales stayed the same. What most likely happened?",
          ar: "انخفض هامشك من 25٪ إلى 15٪ بينما بقيت المبيعات كما هي. ما الذي حدث غالبًا؟",
        },
        options: [
          { en: "Costs went up or prices went down", ar: "ارتفعت التكاليف أو انخفضت الأسعار" },
          { en: "You gained more customers", ar: "حصلت على عملاء أكثر" },
          { en: "Nothing, margins move randomly", ar: "لا شيء، الهوامش تتحرك عشوائيًا" },
        ],
        correct: 0,
        explanation: {
          en: "With the same sales, a lower margin means each sale keeps less: higher costs or lower prices.",
          ar: "مع ثبات المبيعات، الهامش الأقل يعني أن كل بيعة تحتفظ بأقل: تكاليف أعلى أو أسعار أقل.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "break-even",
    title: { en: "Break-even Point", ar: "نقطة التعادل" },
    summary: {
      en: "How many sales you need before you start earning.",
      ar: "كم مبيعة تحتاج قبل أن تبدأ في الربح.",
    },
    sections: [
      {
        en: "Break-even is the sales level where revenue exactly covers all costs: no profit, no loss. Below it you lose money; above it every sale adds profit.",
        ar: "نقطة التعادل هي مستوى المبيعات الذي تغطي فيه الإيرادات كل التكاليف تمامًا: لا ربح ولا خسارة. تحتها تخسر، وفوقها كل بيعة تضيف ربحًا.",
      },
      {
        en: "Each unit sold earns a 'contribution margin': price minus variable cost. That contribution first pays the fixed costs. Once fixed costs are covered, contributions become profit.",
        ar: "كل وحدة مباعة تحقق 'هامش مساهمة': السعر ناقص التكلفة المتغيرة. هذه المساهمة تسدد أولًا التكاليف الثابتة، وبعد تغطيتها تصبح المساهمات ربحًا.",
      },
      {
        en: "Managers use break-even to judge risk before opening a shop, hiring or raising rent: 'How many more customers do I need to pay for this?' If price is at or below variable cost, break-even is impossible.",
        ar: "يستخدم المديرون نقطة التعادل لتقدير المخاطر قبل فتح متجر أو التوظيف أو قبول إيجار أعلى: 'كم عميلًا إضافيًا أحتاج لتغطية ذلك؟' وإذا كان السعر مساويًا للتكلفة المتغيرة أو أقل فالتعادل مستحيل.",
      },
    ],
    keyPoints: [
      { en: "Contribution per unit = price − variable cost.", ar: "المساهمة لكل وحدة = السعر − التكلفة المتغيرة." },
      { en: "Break-even units = fixed costs ÷ contribution.", ar: "وحدات التعادل = التكاليف الثابتة ÷ المساهمة." },
      { en: "Higher fixed costs push break-even up.", ar: "التكاليف الثابتة الأعلى ترفع نقطة التعادل." },
    ],
    formula: {
      en: "Break-even Units = Fixed Costs ÷ (Price − Variable Cost per Unit)",
      ar: "وحدات التعادل = التكاليف الثابتة ÷ (السعر − التكلفة المتغيرة للوحدة)",
    },
    example: {
      en: "Fixed costs are 300, the price is 4 and each cup costs 1.5 to make. Each cup contributes 2.5, so you need 300 ÷ 2.5 = 120 cups to break even. Cup number 121 is your first profit.",
      ar: "التكاليف الثابتة 300، والسعر 4، وتكلفة الكوب 1.5. كل كوب يساهم بـ 2.5، فتحتاج 300 ÷ 2.5 = 120 كوبًا للتعادل. الكوب رقم 121 هو أول ربح.",
    },
    mistake: {
      en: "Hiring or moving to a bigger shop without recalculating break-even. Every new fixed cost means more customers are needed just to stay even.",
      ar: "التوظيف أو الانتقال لمتجر أكبر دون إعادة حساب نقطة التعادل. كل تكلفة ثابتة جديدة تعني الحاجة إلى عملاء أكثر فقط لتجنب الخسارة.",
    },
    tryIt: "breakEven",
    questions: [
      {
        question: {
          en: "Fixed costs 600, price 5, variable cost 2. How many units to break even?",
          ar: "التكاليف الثابتة 600، والسعر 5، والتكلفة المتغيرة 2. كم وحدة للتعادل؟",
        },
        options: [
          { en: "120", ar: "120" },
          { en: "200", ar: "200" },
          { en: "300", ar: "300" },
        ],
        correct: 1,
        explanation: { en: "Contribution 5 − 2 = 3. 600 ÷ 3 = 200.", ar: "المساهمة 5 − 2 = 3. و600 ÷ 3 = 200." },
      },
      {
        question: {
          en: "Rent rises by 150 and contribution per unit is 3. How many extra units do you need to stay at break-even?",
          ar: "ارتفع الإيجار 150 والمساهمة لكل وحدة 3. كم وحدة إضافية تحتاج للبقاء عند التعادل؟",
        },
        options: [
          { en: "50", ar: "50" },
          { en: "150", ar: "150" },
          { en: "450", ar: "450" },
        ],
        correct: 0,
        explanation: { en: "150 ÷ 3 = 50 extra units.", ar: "150 ÷ 3 = 50 وحدة إضافية." },
      },
      {
        question: {
          en: "Price is 2 and variable cost is 2.5. What is the break-even point?",
          ar: "السعر 2 والتكلفة المتغيرة 2.5. ما نقطة التعادل؟",
        },
        options: [
          { en: "0 units", ar: "0 وحدة" },
          { en: "It can never be reached", ar: "لا يمكن الوصول إليها أبدًا" },
          { en: "Half of the fixed costs", ar: "نصف التكاليف الثابتة" },
        ],
        correct: 1,
        explanation: {
          en: "Each unit loses 0.5. More sales mean bigger losses, so break-even is impossible: raise the price or cut unit cost.",
          ar: "كل وحدة تخسر 0.5. المزيد من المبيعات يعني خسارة أكبر، فالتعادل مستحيل: ارفع السعر أو اخفض تكلفة الوحدة.",
        },
      },
      {
        question: {
          en: "Which change LOWERS the break-even point?",
          ar: "أي تغيير يخفض نقطة التعادل؟",
        },
        options: [
          { en: "Hiring another full-time employee", ar: "توظيف موظف آخر بدوام كامل" },
          { en: "Getting cheaper ingredients", ar: "الحصول على مكونات أرخص" },
          { en: "Moving to a pricier location", ar: "الانتقال إلى موقع أغلى" },
        ],
        correct: 1,
        explanation: {
          en: "Cheaper ingredients raise contribution per unit, so fewer units cover the fixed costs.",
          ar: "المكونات الأرخص ترفع المساهمة لكل وحدة، فتكفي وحدات أقل لتغطية التكاليف الثابتة.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "pricing-demand",
    title: { en: "Pricing and Customer Demand", ar: "التسعير وطلب العملاء" },
    summary: {
      en: "Find the price that earns the most, not the most customers.",
      ar: "ابحث عن السعر الذي يحقق أكبر ربح، لا أكبر عدد عملاء.",
    },
    sections: [
      {
        en: "Demand is how many customers want to buy at a given price. Usually, higher prices mean fewer customers and lower prices mean more. How strongly customers react is called price sensitivity.",
        ar: "الطلب هو عدد العملاء الراغبين في الشراء عند سعر معين. عادةً تعني الأسعار الأعلى عملاء أقل والأسعار الأقل عملاء أكثر. ومدى استجابة العملاء يسمى الحساسية للسعر.",
      },
      {
        en: "The best price is not the one with the most customers. Too low and each sale barely covers its cost; too high and few people buy. Profit peaks somewhere in between.",
        ar: "أفضل سعر ليس الذي يجلب أكثر العملاء. إذا كان منخفضًا جدًا فكل بيعة بالكاد تغطي تكلفتها، وإذا كان مرتفعًا جدًا فقلة يشترون. والربح يبلغ ذروته في مكان ما بينهما.",
      },
      {
        en: "Capacity matters too. If you can't serve more people, lowering the price only gives money away. If people are queuing, a small price increase or more capacity usually earns more.",
        ar: "السعة مهمة أيضًا. إذا لم تستطع خدمة عدد أكبر فخفض السعر يعني التخلي عن المال. وإذا كان الناس في طابور، فزيادة بسيطة في السعر أو سعة أكبر تحقق ربحًا أكثر عادةً.",
      },
    ],
    keyPoints: [
      { en: "Higher price → usually fewer customers.", ar: "سعر أعلى ← عملاء أقل عادةً." },
      { en: "Aim for maximum profit, not maximum sales.", ar: "استهدف أقصى ربح لا أقصى مبيعات." },
      { en: "At full capacity, cutting prices wastes money.", ar: "عند السعة الكاملة، خفض السعر إهدار للمال." },
    ],
    formula: {
      en: "Units Sold = min(Demand at your price, Capacity)",
      ar: "الوحدات المباعة = الأقل بين (الطلب عند سعرك، السعة)",
    },
    example: {
      en: "At 4 coins, 130 people want coffee but you can only serve 100. Raising the price to 4.5 keeps about 100 customers: the same cups, more coins per cup.",
      ar: "بسعر 4 عملات يريد 130 شخصًا القهوة لكنك تخدم 100 فقط. رفع السعر إلى 4.5 يُبقي نحو 100 عميل: نفس الأكواب، وعملات أكثر لكل كوب.",
    },
    mistake: {
      en: "Matching a competitor's discount automatically. If your shop is already full, a lower price only reduces your profit.",
      ar: "تقليد خصم المنافس تلقائيًا. إذا كان متجرك ممتلئًا بالفعل، فالسعر الأقل يقلل ربحك فقط.",
    },
    tryIt: "pricing",
    questions: [
      {
        question: {
          en: "Your shop is full with a long queue every day. What is the smartest first move?",
          ar: "متجرك ممتلئ وهناك طابور طويل كل يوم. ما الخطوة الأذكى أولًا؟",
        },
        options: [
          { en: "Cut prices to attract more people", ar: "خفض الأسعار لجذب المزيد" },
          { en: "Raise the price slightly or add capacity", ar: "رفع السعر قليلًا أو زيادة السعة" },
          { en: "Buy expensive advertising", ar: "شراء إعلانات باهظة" },
        ],
        correct: 1,
        explanation: {
          en: "Demand already exceeds what you can serve. Earn more per customer or serve more customers.",
          ar: "الطلب يفوق ما تستطيع خدمته بالفعل. اربح أكثر من كل عميل أو اخدم عملاء أكثر.",
        },
      },
      {
        question: {
          en: "At 5 coins you sell 100 units (cost 2 each). At 4 coins you sell 120. Which price gives more gross profit?",
          ar: "بسعر 5 تبيع 100 وحدة (تكلفة الوحدة 2). وبسعر 4 تبيع 120. أي سعر يحقق إجمالي ربح أكبر؟",
        },
        options: [
          { en: "5 coins: 300 vs. 240", ar: "5 عملات: 300 مقابل 240" },
          { en: "4 coins, more customers", ar: "4 عملات، عملاء أكثر" },
          { en: "Both give the same", ar: "كلاهما متساويان" },
        ],
        correct: 0,
        explanation: {
          en: "(5 − 2) × 100 = 300. (4 − 2) × 120 = 240. Fewer customers, more profit.",
          ar: "(5 − 2) × 100 = 300. و(4 − 2) × 120 = 240. عملاء أقل وربح أكبر.",
        },
      },
      {
        question: {
          en: "Your shop is half empty and you have spare staff. What could a small price cut do?",
          ar: "متجرك نصف فارغ ولديك موظفون غير مشغولين. ماذا قد يفعل خفض بسيط في السعر؟",
        },
        options: [
          { en: "Nothing, price never matters", ar: "لا شيء، السعر لا يهم أبدًا" },
          { en: "Bring customers that your spare capacity can serve", ar: "يجلب عملاء تستطيع سعتك الفائضة خدمتهم" },
          { en: "Always cause a loss", ar: "يسبب خسارة دائمًا" },
        ],
        correct: 1,
        explanation: {
          en: "With unused capacity, extra customers can be served, so a lower price may raise profit if each sale still covers its cost.",
          ar: "مع سعة غير مستغلة يمكن خدمة عملاء إضافيين، فقد يرفع السعر الأقل الربح طالما تغطي كل بيعة تكلفتها.",
        },
      },
      {
        question: {
          en: "A unit costs 3 to make. Which price can NEVER be profitable?",
          ar: "تكلفة صنع الوحدة 3. أي سعر لا يمكن أن يكون مربحًا أبدًا؟",
        },
        options: [
          { en: "2.5", ar: "2.5" },
          { en: "4", ar: "4" },
          { en: "6", ar: "6" },
        ],
        correct: 0,
        explanation: {
          en: "Selling below the variable cost loses money on every unit, however many you sell.",
          ar: "البيع بأقل من التكلفة المتغيرة يخسر المال في كل وحدة مهما بعت.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "capacity-productivity",
    title: { en: "Staff Productivity & Capacity", ar: "إنتاجية الموظفين والسعة" },
    summary: {
      en: "Hire when customers are waiting, not before.",
      ar: "وظّف عندما ينتظر العملاء، لا قبل ذلك.",
    },
    sections: [
      {
        en: "Capacity is the maximum number of customers your team and equipment can serve in an hour. You can never sell more than your capacity, no matter how strong demand is.",
        ar: "السعة هي أقصى عدد من العملاء يستطيع فريقك ومعداتك خدمتهم في الساعة. لا يمكنك أبدًا بيع أكثر من سعتك مهما كان الطلب قويًا.",
      },
      {
        en: "Utilization = units sold ÷ capacity. Near 100% means customers are probably waiting and you may be losing sales. Very low utilization means you are paying for staff and equipment that sit idle.",
        ar: "نسبة الاستغلال = الوحدات المباعة ÷ السعة. الاقتراب من 100٪ يعني أن العملاء ينتظرون غالبًا وقد تخسر مبيعات. والاستغلال المنخفض جدًا يعني أنك تدفع لموظفين ومعدات بلا عمل.",
      },
      {
        en: "Good managers add capacity in the cheapest way: better equipment, training, or a new hire, and only when demand is waiting. An extra employee adds salary every hour; it pays off only if the extra customers served bring more profit than that salary.",
        ar: "المدير الجيد يزيد السعة بأرخص طريقة: معدات أفضل أو تدريب أو موظف جديد، وفقط عندما ينتظر الطلب. الموظف الإضافي يضيف راتبًا كل ساعة، ولا يكون مجديًا إلا إذا حقق العملاء الإضافيون ربحًا أكبر من هذا الراتب.",
      },
    ],
    keyPoints: [
      { en: "Sales can't exceed capacity.", ar: "المبيعات لا تتجاوز السعة." },
      { en: "Utilization = units sold ÷ capacity.", ar: "الاستغلال = الوحدات المباعة ÷ السعة." },
      { en: "A hire pays off only if extra profit > salary.", ar: "التوظيف مجدٍ فقط إذا كان الربح الإضافي > الراتب." },
    ],
    formula: { en: "Utilization % = (Units Sold ÷ Capacity) × 100", ar: "نسبة الاستغلال ٪ = (الوحدات المباعة ÷ السعة) × 100" },
    example: {
      en: "Your café serves 300 customers/hour but 390 want coffee. A new barista adds 135 capacity for 90 coins/hour in salary. Serving 90 more customers at 2.5 contribution each earns 225/hour, so the hire adds about 135/hour of profit.",
      ar: "مقهاك يخدم 300 عميل في الساعة بينما يريد القهوة 390. باريستا جديد يضيف سعة 135 مقابل راتب 90 عملة في الساعة. خدمة 90 عميلًا إضافيًا بمساهمة 2.5 لكل منهم تحقق 225 في الساعة، فيضيف التوظيف نحو 135 ربحًا في الساعة.",
    },
    mistake: {
      en: "Hiring because the team 'feels busy' without checking whether customers are actually being turned away.",
      ar: "التوظيف لأن الفريق 'يبدو مشغولًا' دون التحقق من أن العملاء يُردّون فعلًا.",
    },
    questions: [
      {
        question: {
          en: "Demand is 200 customers/hour and capacity is 150. How many can you sell?",
          ar: "الطلب 200 عميل في الساعة والسعة 150. كم تستطيع أن تبيع؟",
        },
        options: [
          { en: "150", ar: "150" },
          { en: "200", ar: "200" },
          { en: "350", ar: "350" },
        ],
        correct: 0,
        explanation: { en: "Units sold = the smaller of demand and capacity.", ar: "الوحدات المباعة = الأقل بين الطلب والسعة." },
      },
      {
        question: {
          en: "You sell 120 units/hour with a capacity of 400. What does this tell you?",
          ar: "تبيع 120 وحدة في الساعة بسعة 400. ماذا يخبرك ذلك؟",
        },
        options: [
          { en: "Hire more staff now", ar: "وظّف المزيد الآن" },
          { en: "Utilization is 30%: work on demand, not capacity", ar: "الاستغلال 30٪: اعمل على الطلب لا السعة" },
          { en: "Everything is perfect", ar: "كل شيء مثالي" },
        ],
        correct: 1,
        explanation: {
          en: "120 ÷ 400 = 30%. Most capacity is idle; attract customers with marketing, decoration or pricing instead.",
          ar: "120 ÷ 400 = 30٪. معظم السعة معطلة؛ اجذب العملاء بالتسويق أو الديكور أو التسعير بدلًا من ذلك.",
        },
      },
      {
        question: {
          en: "A hire costs 100/hour in salary and lets you serve 30 more customers, each contributing 3. Is it worth it?",
          ar: "موظف يكلّف 100 في الساعة ويتيح خدمة 30 عميلًا إضافيًا، كل منهم يساهم بـ 3. هل يستحق؟",
        },
        options: [
          { en: "No: 90 extra profit < 100 salary", ar: "لا: ربح إضافي 90 < راتب 100" },
          { en: "Yes: more customers is always better", ar: "نعم: عملاء أكثر أفضل دائمًا" },
          { en: "Yes: 3 × 100 = 300", ar: "نعم: 3 × 100 = 300" },
        ],
        correct: 0,
        explanation: { en: "30 × 3 = 90 extra contribution, but the salary is 100: profit falls by 10/hour.", ar: "30 × 3 = 90 مساهمة إضافية لكن الراتب 100: ينخفض الربح 10 في الساعة." },
      },
      {
        question: {
          en: "Which usually raises capacity without adding a salary?",
          ar: "أيهما يرفع السعة عادةً دون إضافة راتب؟",
        },
        options: [
          { en: "A faster machine or staff training", ar: "آلة أسرع أو تدريب الموظفين" },
          { en: "A marketing campaign", ar: "حملة تسويقية" },
          { en: "Raising the price", ar: "رفع السعر" },
        ],
        correct: 0,
        explanation: {
          en: "Equipment and training make the same team serve more people. Marketing and pricing change demand, not capacity.",
          ar: "المعدات والتدريب تجعل نفس الفريق يخدم عددًا أكبر. التسويق والتسعير يغيّران الطلب لا السعة.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "marketing-roi",
    title: { en: "Marketing ROI", ar: "العائد على التسويق" },
    summary: {
      en: "Judge every campaign by the profit it brings back.",
      ar: "احكم على كل حملة بالربح الذي تعيده.",
    },
    sections: [
      {
        en: "Marketing costs money today in the hope of more customers tomorrow. A campaign is only successful if the extra profit it creates is larger than what it cost.",
        ar: "التسويق يكلّف المال اليوم أملًا في عملاء أكثر غدًا. والحملة ناجحة فقط إذا كان الربح الإضافي الذي تحققه أكبر من تكلفتها.",
      },
      {
        en: "ROI (Return on Investment) measures this: (extra profit − cost) ÷ cost × 100. A positive ROI means the campaign paid for itself; a negative ROI means you lost money on it.",
        ar: "العائد على الاستثمار يقيس ذلك: (الربح الإضافي − التكلفة) ÷ التكلفة × 100. العائد الموجب يعني أن الحملة غطّت تكلفتها، والسالب يعني أنك خسرت عليها.",
      },
      {
        en: "Use extra PROFIT, not extra revenue. And remember capacity: if your shop is already full, new customers can't be served, so the campaign can't pay back.",
        ar: "استخدم الربح الإضافي لا الإيرادات الإضافية. وتذكّر السعة: إذا كان متجرك ممتلئًا بالفعل فلن يُخدم العملاء الجدد، ولن تستطيع الحملة استرداد تكلفتها.",
      },
    ],
    keyPoints: [
      { en: "Success = extra profit > campaign cost.", ar: "النجاح = ربح إضافي > تكلفة الحملة." },
      { en: "Measure profit, not just revenue or clicks.", ar: "قِس الربح لا الإيرادات أو النقرات فقط." },
      { en: "Fix capacity before buying more demand.", ar: "عالج السعة قبل شراء طلب إضافي." },
    ],
    formula: { en: "ROI % = (Extra Profit − Cost) ÷ Cost × 100", ar: "العائد ٪ = (الربح الإضافي − التكلفة) ÷ التكلفة × 100" },
    example: {
      en: "Social ads cost 200 and bring 500 extra revenue. Those sales cost 150 to make, so extra profit = 350. ROI = (350 − 200) ÷ 200 = 75%.",
      ar: "إعلانات التواصل تكلّف 200 وتجلب 500 إيرادات إضافية. تكلفة صنع تلك المبيعات 150، فالربح الإضافي = 350. العائد = (350 − 200) ÷ 200 = 75٪.",
    },
    mistake: {
      en: "Calling a campaign a success because it brought lots of visitors or revenue, without subtracting its cost and the cost of the goods sold.",
      ar: "اعتبار الحملة ناجحة لأنها جلبت زوارًا أو إيرادات كثيرة، دون طرح تكلفتها وتكلفة البضاعة المباعة.",
    },
    questions: [
      {
        question: {
          en: "A campaign costs 100 and creates 160 extra profit. What is its ROI?",
          ar: "حملة تكلّف 100 وتحقق 160 ربحًا إضافيًا. ما عائدها؟",
        },
        options: [
          { en: "60%", ar: "60٪" },
          { en: "160%", ar: "160٪" },
          { en: "−40%", ar: "−40٪" },
        ],
        correct: 0,
        explanation: { en: "(160 − 100) ÷ 100 = 0.6 → 60%.", ar: "(160 − 100) ÷ 100 = 0.6 ← 60٪." },
      },
      {
        question: {
          en: "A billboard costs 600 and brings 900 extra revenue with 400 cost of goods. Was it worth it?",
          ar: "لوحة إعلانية تكلّف 600 وتجلب 900 إيرادات إضافية بتكلفة بضاعة 400. هل كانت مجدية؟",
        },
        options: [
          { en: "Yes, 900 is more than 600", ar: "نعم، 900 أكبر من 600" },
          { en: "No: extra profit 500 < cost 600", ar: "لا: ربح إضافي 500 < تكلفة 600" },
          { en: "Can't tell", ar: "لا يمكن المعرفة" },
        ],
        correct: 1,
        explanation: { en: "Extra profit = 900 − 400 = 500, below the 600 cost: a loss of 100.", ar: "الربح الإضافي = 900 − 400 = 500، أقل من التكلفة 600: خسارة 100." },
      },
      {
        question: {
          en: "Your café is at full capacity with a queue. Why might a marketing campaign fail?",
          ar: "مقهاك بكامل طاقته مع طابور. لماذا قد تفشل حملة تسويقية؟",
        },
        options: [
          { en: "Extra customers can't be served", ar: "لا يمكن خدمة العملاء الإضافيين" },
          { en: "Marketing never works for cafés", ar: "التسويق لا ينجح مع المقاهي أبدًا" },
          { en: "Customers dislike ads", ar: "العملاء يكرهون الإعلانات" },
        ],
        correct: 0,
        explanation: {
          en: "Units sold can't exceed capacity, so new demand adds no sales. Add capacity first.",
          ar: "الوحدات المباعة لا تتجاوز السعة، فالطلب الجديد لا يضيف مبيعات. زِد السعة أولًا.",
        },
      },
      {
        question: {
          en: "Two campaigns: A costs 50 and earns 100 extra profit; B costs 500 and earns 600. Which has the better ROI?",
          ar: "حملتان: أ تكلّف 50 وتحقق 100 ربحًا إضافيًا، وب تكلّف 500 وتحقق 600. أيهما عائدها أفضل؟",
        },
        options: [
          { en: "A: 100% vs. 20%", ar: "أ: 100٪ مقابل 20٪" },
          { en: "B: it earns more", ar: "ب: تحقق أكثر" },
          { en: "Equal", ar: "متساويتان" },
        ],
        correct: 0,
        explanation: {
          en: "A: (100 − 50) ÷ 50 = 100%. B: (600 − 500) ÷ 500 = 20%. A turns each coin into more profit.",
          ar: "أ: (100 − 50) ÷ 50 = 100٪. ب: (600 − 500) ÷ 500 = 20٪. أ تحوّل كل عملة إلى ربح أكبر.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
  {
    id: "cash-flow",
    title: { en: "Cash Flow vs. Profit", ar: "التدفق النقدي مقابل الربح" },
    summary: {
      en: "Profitable businesses still fail when they run out of cash.",
      ar: "الأنشطة الرابحة قد تفشل إذا نفد منها النقد.",
    },
    sections: [
      {
        en: "Profit is calculated over a period. Cash is the money you actually have right now. They are not the same: you may earn a profit this month but pay suppliers before customers pay you.",
        ar: "الربح يُحسب على مدى فترة، أما النقد فهو المال الموجود معك فعلًا الآن. وهما ليسا الشيء نفسه: قد تحقق ربحًا هذا الشهر لكنك تدفع للموردين قبل أن يدفع لك العملاء.",
      },
      {
        en: "Big purchases (new equipment, opening a branch) take cash out immediately but only pay back over time. If you spend all your cash, you can't handle a slow week or a surprise bill.",
        ar: "المشتريات الكبيرة (معدات جديدة، افتتاح فرع) تسحب النقد فورًا لكنها تسترد قيمتها مع الوقت. وإذا أنفقت كل نقدك فلن تستطيع مواجهة أسبوع ضعيف أو فاتورة مفاجئة.",
      },
      {
        en: "Managers plan cash: they keep a reserve, compare an investment's cost with how fast it pays back (payback period), and prefer investments that return their cost quickly.",
        ar: "المديرون يخططون للنقد: يحتفظون باحتياطي، ويقارنون تكلفة الاستثمار بسرعة استرداده (فترة الاسترداد)، ويفضّلون الاستثمارات التي تسترد تكلفتها بسرعة.",
      },
    ],
    keyPoints: [
      { en: "Profit ≠ cash in the bank.", ar: "الربح ≠ النقد في الحساب." },
      { en: "Keep a cash reserve for surprises.", ar: "احتفظ باحتياطي نقدي للمفاجآت." },
      { en: "Payback period = cost ÷ extra profit per period.", ar: "فترة الاسترداد = التكلفة ÷ الربح الإضافي لكل فترة." },
    ],
    formula: { en: "Payback Period = Investment Cost ÷ Extra Profit per Hour", ar: "فترة الاسترداد = تكلفة الاستثمار ÷ الربح الإضافي في الساعة" },
    example: {
      en: "A coffee machine costs 600 and adds 150 profit per hour. Payback = 600 ÷ 150 = 4 hours. After 4 hours the machine has paid for itself and everything after is extra profit.",
      ar: "آلة قهوة تكلّف 600 وتضيف 150 ربحًا في الساعة. فترة الاسترداد = 600 ÷ 150 = 4 ساعات. بعد 4 ساعات تكون الآلة قد غطّت تكلفتها وكل ما بعدها ربح إضافي.",
    },
    mistake: {
      en: "Spending every coin on expansion. One slow period then leaves no money for salaries or rent.",
      ar: "إنفاق كل عملة على التوسع. فترة ضعيفة واحدة بعد ذلك لا تترك مالًا للرواتب أو الإيجار.",
    },
    questions: [
      {
        question: {
          en: "An upgrade costs 300 and adds 100 profit per hour. What is its payback period?",
          ar: "تطوير يكلّف 300 ويضيف 100 ربحًا في الساعة. ما فترة استرداده؟",
        },
        options: [
          { en: "3 hours", ar: "3 ساعات" },
          { en: "30 hours", ar: "30 ساعة" },
          { en: "Immediately", ar: "فورًا" },
        ],
        correct: 0,
        explanation: { en: "300 ÷ 100 = 3 hours.", ar: "300 ÷ 100 = 3 ساعات." },
      },
      {
        question: {
          en: "Which investment should a cash-tight manager choose first?",
          ar: "أي استثمار يختاره أولًا مدير لديه نقد محدود؟",
        },
        options: [
          { en: "Cost 200, adds 100/hour (2h payback)", ar: "تكلفة 200 ويضيف 100/ساعة (استرداد ساعتان)" },
          { en: "Cost 1,000, adds 150/hour (≈6.7h payback)", ar: "تكلفة 1,000 ويضيف 150/ساعة (استرداد ≈6.7 ساعات)" },
          { en: "The most expensive one", ar: "الأغلى" },
        ],
        correct: 0,
        explanation: {
          en: "The faster payback returns cash sooner, which can then fund the next investment.",
          ar: "الاسترداد الأسرع يعيد النقد مبكرًا، فيموّل الاستثمار التالي.",
        },
      },
      {
        question: {
          en: "A shop is profitable on paper but can't pay this week's salaries. What is the problem?",
          ar: "متجر رابح على الورق لكنه لا يستطيع دفع رواتب هذا الأسبوع. ما المشكلة؟",
        },
        options: [
          { en: "A cash-flow problem", ar: "مشكلة في التدفق النقدي" },
          { en: "Its prices are too high", ar: "أسعاره مرتفعة جدًا" },
          { en: "It has too many customers", ar: "لديه عملاء كثيرون جدًا" },
        ],
        correct: 0,
        explanation: {
          en: "Profit was earned, but the cash isn't available yet (spent or not received). That's cash flow.",
          ar: "الربح تحقق لكن النقد غير متاح بعد (أُنفق أو لم يُحصَّل). هذه مشكلة تدفق نقدي.",
        },
      },
      {
        question: {
          en: "You have 1,000 coins. What is the safest plan?",
          ar: "لديك 1,000 عملة. ما الخطة الأكثر أمانًا؟",
        },
        options: [
          { en: "Spend all 1,000 on one big upgrade", ar: "إنفاق الـ 1,000 كلها على تطوير كبير واحد" },
          { en: "Invest in fast-payback upgrades and keep a reserve", ar: "الاستثمار في تطويرات سريعة الاسترداد والاحتفاظ باحتياطي" },
          { en: "Never invest anything", ar: "عدم استثمار أي شيء أبدًا" },
        ],
        correct: 1,
        explanation: {
          en: "Growth needs investment, but a reserve protects you from surprises. Prefer quick paybacks.",
          ar: "النمو يحتاج استثمارًا، لكن الاحتياطي يحميك من المفاجآت. فضّل الاسترداد السريع.",
        },
      },
    ],
    xp: 60,
    skillPoints: 1,
  },
];
