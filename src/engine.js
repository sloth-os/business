import {
  createSimulation,
  simulationFixedCost,
  marketOutlook,
  districtStats,
  positions,
  simulateOperations,
  settleSimulation,
  validateSimulation,
} from "./simulation.js";
import {
  countries,
  getCountry,
  countryReadiness,
  governmentSummary,
  indirectRate,
  taxReserve,
  availableCash,
} from "./countries.js";

export {
  countries,
  getCountry,
  countryReadiness,
  governmentSummary,
  indirectRate,
  taxReserve,
  availableCash,
};

export const SAVE_KEY = "foundry.venture.v1";
export const MAX_WEEKS = 12;
export const ACTIONS_PER_WEEK = 2;
export const COUNTRY_RULES_VERSION = 1;

function governmentState(countryId, week = 1, legacy = false) {
  return {
    countryId: getCountry(countryId).id,
    countryRulesVersion: COUNTRY_RULES_VERSION,
    taxes: {
      startedWeek: week,
      taxableIncome: 0,
      incomeAccrued: 0,
      incomePaid: 0,
      indirectBalance: 0,
      indirectCollected: 0,
      indirectCredits: 0,
      indirectPaid: 0,
    },
    compliance: {
      launch: { completedWeek: null },
      privacy: { completedWeek: null },
      employment: { completedWeek: null },
      workforceSince: null,
      graceUntilWeek: legacy ? Math.min(MAX_WEEKS, week + 1) : 0,
      breaches: [],
      penaltiesPaid: 0,
    },
    grants: {
      applications: [],
      costRecords: [],
      eligibleSpend: 0,
      totalReceived: 0,
    },
  };
}

// Added fields for imported reports are zero, never recomputed retroactively.
const governmentReportDefaults = () => ({
  grossSales: 0,
  grantIncome: 0,
  grantDecisions: [],
  tax: 0,
  taxPaid: 0,
  incomeTaxPaid: 0,
  indirectTaxCollected: 0,
  indirectTaxCredits: 0,
  indirectTaxPaid: 0,
  indirectTaxBalance: 0,
  taxReserve: 0,
  taxCredit: 0,
  taxableIncome: 0,
  taxableIncomeToDate: 0,
  incomeTaxAccruedToDate: 0,
  incomeTaxPaidToDate: 0,
  penalties: 0,
  enforcement: [],
  afterTaxProfit: 0,
  availableCash: 0,
});

export const ventures = [
  {
    id: "morrow",
    name: "Morrow",
    category: "Food & sustainability",
    description: "Rescue surplus produce. Deliver a little goodness.",
    detail:
      "A weekly box of rescued seasonal produce for busy, planet-conscious households.",
    price: 24,
    unitCost: 10,
    icon: "Sprout",
    color: "green",
    segment: "Busy households who want affordable, sustainable groceries",
    problem:
      "Good produce goes to waste while sustainable groceries feel expensive",
    proposition: "A convenient weekly box of rescued produce, at a fair price",
    channel: "Neighborhood partnerships and word of mouth",
  },
  {
    id: "taskbird",
    name: "Taskbird",
    category: "Software & productivity",
    description: "Less admin. More room for meaningful work.",
    detail:
      "A simple weekly subscription that helps independent creatives manage projects and invoices.",
    price: 12,
    unitCost: 2,
    icon: "Bird",
    color: "purple",
    segment: "Independent creatives juggling several client projects",
    problem: "Administrative work takes time away from paid creative work",
    proposition: "Projects, invoices, and client updates in one calm workspace",
    channel: "Creative communities and useful educational content",
  },
  {
    id: "loop",
    name: "Loop Goods",
    category: "Everyday essentials",
    description: "Everyday refills. A smaller footprint.",
    detail:
      "A weekly household essentials subscription with reusable containers and neighborhood refills.",
    price: 18,
    unitCost: 7,
    icon: "Recycle",
    color: "orange",
    segment: "Urban households trying to reduce single-use packaging",
    problem: "Low-waste shopping is inconvenient and hard to maintain",
    proposition: "Everyday essentials refilled on your doorstep",
    channel: "Local refill partners and neighborhood ambassadors",
  },
];

export function initialState(ventureId = "morrow", name, countryId = "us") {
  const venture = ventures.find((v) => v.id === ventureId) || ventures[0];
  return {
    version: 1,
    simulation: createSimulation(venture.id),
    ...governmentState(countryId),
    ventureId: venture.id,
    name: name?.trim().slice(0, 30) || venture.name,
    week: 1,
    cash: 25000,
    price: venture.price,
    customers: 0,
    fit: 12,
    quality: 8,
    awareness: 4,
    trust: 75,
    morale: 80,
    team: 0,
    overhead: 500,
    costReduction: 0,
    retention: 0,
    leads: 0,
    equity: 100,
    funding: 0,
    launched: false,
    funded: false,
    actionsLeft: 2,
    weekActions: [],
    spend: 0,
    weeklyFunding: 0,
    log: [],
    notes: [],
    passedLessons: [],
    canvas: {
      segments: venture.segment,
      problem: venture.problem,
      proposition: venture.proposition,
      channels: venture.channel,
      relationships: "Personal onboarding and a feedback loop",
      revenue: "A recurring weekly subscription",
      resources: "Founder time, supplier relationships, and an early prototype",
      activities: "Customer discovery, fulfillment, and product experiments",
      partners: "Local suppliers and community partners",
      costs: "Product costs, operations, and customer acquisition",
    },
    history: [
      {
        ...governmentReportDefaults(),
        week: 0,
        cash: 25000,
        availableCash: 25000,
        revenue: 0,
        expenses: 0,
        profit: 0,
        net: 0,
        customers: 0,
        financing: 0,
        experiments: 0,
        variableCosts: 0,
        fixedCosts: 0,
        newCustomers: 0,
        churned: 0,
        fit: 12,
      },
    ],
    pendingEvent: null,
    finished: false,
    lastReport: null,
  };
}

export const money = (number, compact = false) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    ...(compact ? { notation: "compact" } : {}),
  }).format(number);
const clamp = (value, low = 0, high = 100) =>
  Math.max(low, Math.min(high, value));
const round = (value) => Math.round(value * 100) / 100;
export const getVenture = (state) =>
  ventures.find((v) => v.id === state.ventureId) || ventures[0];
export const unitCost = (state) =>
  round(getVenture(state).unitCost * (1 - state.costReduction));
export const netPrice = (state) =>
  round(state.price / (1 + indirectRate(state)));
export const contribution = (state) => round(netPrice(state) - unitCost(state));
export const fixedCost = (state) =>
  Math.max(250, state.overhead) + simulationFixedCost(state);
export const breakEven = (state) =>
  contribution(state) > 0
    ? Math.ceil(
        Math.round(fixedCost(state) * 100) /
          Math.round(contribution(state) * 100),
      )
    : Infinity;
export const currentStage = (state) =>
  state.week <= 2
    ? "Discovery"
    : state.week <= 4
      ? "Validation"
      : state.week <= 6
        ? "Building"
        : state.week <= 9
          ? "Finding traction"
          : "Growing wisely";
export function runway(state) {
  const history = state.history.filter((h) => h.week > 0).slice(-3);
  const burn = history.length
    ? history.reduce((sum, h) => sum - h.net, 0) / history.length
    : fixedCost(state);
  return burn <= 0 ? Infinity : Math.max(0, availableCash(state) / burn);
}

export const actions = [
  {
    id: "interview",
    title: "Talk to your customers",
    short: "Good businesses start with good questions.",
    icon: "MessagesSquare",
    category: "Discovery",
    lesson: "discovery",
    minWeek: 1,
    options: [
      {
        id: "focused",
        title: "Five focused conversations",
        description:
          "Talk to people in your target segment about the last time they faced this problem. Listen before pitching.",
        cost: 350,
        effect: { fit: 12, trust: 3, awareness: 2, leads: 5 },
        signal: "+12 customer insight",
        feedback:
          "Four interviewees described a recent, specific struggle. You now have a clearer problem to solve.",
        learning:
          "Past behavior is more reliable than a promise to buy. A small, relevant sample can teach more than a large, unfocused one.",
      },
      {
        id: "broad",
        title: "A big, open survey",
        description:
          "Ask a broad audience whether they like your idea. Fast and inexpensive, but your sample may be a poor match.",
        cost: 100,
        effect: { fit: 4, awareness: 5, leads: 8 },
        signal: "+4 customer insight",
        feedback:
          "The responses are encouraging, but most respondents have never faced the problem you described.",
        learning:
          "Positive opinions are weak evidence of demand. Recruitment bias and hypothetical questions can create false confidence.",
      },
      {
        id: "observe",
        title: "Spend a day in their shoes",
        description:
          "Observe real workarounds and ask what people already spend to solve the problem.",
        cost: 650,
        effect: { fit: 16, quality: 3, trust: 2 },
        signal: "+16 customer insight",
        feedback:
          "You spotted a workaround people repeat every week. It reveals a useful, narrow first customer segment.",
        learning:
          "A job-to-be-done includes the context, struggle, and desired progress. Existing workarounds reveal urgency and alternatives.",
      },
    ],
  },
  {
    id: "experiment",
    title: "Test the appetite",
    short: "Find out if interest turns into intention.",
    icon: "FlaskConical",
    category: "Validation",
    lesson: "validation",
    minWeek: 1,
    options: [
      {
        id: "landing",
        title: "An honest landing page",
        description:
          "Describe the offer and collect early-access signups. Set a target of 20 qualified signups before you start.",
        cost: 450,
        effect: { fit: 8, awareness: 8, leads: 28 },
        signal: "+28 interested leads",
        feedback:
          "Your page attracted 28 qualified signups. That clears your learning threshold, but a signup is not a paying customer.",
        learning:
          "Define a falsifiable hypothesis and a threshold before running an experiment. Track commitments, not just page views.",
      },
      {
        id: "concierge",
        title: "Deliver it by hand",
        description:
          "Serve a small group manually. Learn what creates value before investing in a scalable system.",
        cost: 850,
        effect: { fit: 14, quality: 10, trust: 5, leads: 12 },
        signal: "+14 insight · +10 product quality",
        feedback:
          "Twelve people tried the manual service. The experience revealed a surprising pain point in onboarding.",
        learning:
          "A concierge MVP tests the customer experience without automating everything. Manual delivery can be an efficient way to learn.",
      },
      {
        id: "ads",
        title: "Test a paid campaign",
        description:
          "Compare two messages with a wider audience. You get reach quickly, but clicks alone cannot establish demand.",
        cost: 1200,
        effect: { fit: 5, awareness: 18, leads: 48 },
        signal: "+48 interested leads",
        feedback:
          "One message earned more clicks. Your audience is bigger, but you still need to test willingness to pay.",
        learning:
          "A message test answers a narrow question. Do not mistake a high click-through rate for product-market fit.",
      },
    ],
  },
  {
    id: "prototype",
    title: "Build a tiny prototype",
    short: "Make the smallest thing that teaches you.",
    icon: "Blocks",
    category: "Product",
    lesson: "mvp",
    minWeek: 1,
    options: [
      {
        id: "lean",
        title: "One problem, one useful feature",
        description:
          "Build only the core experience. It is enough to put something real in a customer’s hands.",
        cost: 1800,
        effect: { quality: 24, fit: 4, morale: 3 },
        signal: "+24 product quality",
        feedback:
          "Your core experience works. It is not polished, but customers can now show you where it succeeds or fails.",
        learning:
          "An MVP maximizes learning per unit of effort. “Minimum” refers to the experiment, while “viable” means it can test a meaningful hypothesis.",
      },
      {
        id: "nocode",
        title: "Stitch together existing tools",
        description:
          "Use spreadsheets and off-the-shelf services. Low cost, with some friction for early users.",
        cost: 650,
        effect: { quality: 14, fit: 5, morale: 2 },
        signal: "+14 product quality",
        feedback:
          "The scrappy workflow gets the job done. It gives you a cheap way to learn, with manual work behind the scenes.",
        learning:
          "Early operating work can be manual. Avoid building infrastructure before you know which customer outcome matters.",
      },
      {
        id: "full",
        title: "Build the complete vision",
        description:
          "Invest in a polished, feature-rich product. It can improve quality, but commits significant cash before validation.",
        cost: 6000,
        effect: { quality: 38, morale: -5 },
        signal: "+38 quality · a bigger commitment",
        feedback:
          "The product looks impressive. Your team is tired, and a large part of your budget is now tied to untested assumptions.",
        learning:
          "Opportunity cost matters. A beautiful product still fails when it solves a low-priority problem or consumes cash needed for discovery.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Find a price that works",
    short: "Balance customer value with healthy margins.",
    icon: "Tag",
    category: "Economics",
    lesson: "economics",
    minWeek: 3,
    options: [
      {
        id: "value",
        title: "Test a sustainable price",
        description:
          "Start at the venture’s reference price and compare value against the customer’s current alternative.",
        cost: 300,
        effect: { fit: 8, trust: 3 },
        priceFactor: 1,
        signal: "Reference price · clear contribution",
        feedback:
          "Customers can explain why the offer is worth its price. You have a useful starting point for further testing.",
        learning:
          "Price should reflect value and cover variable costs. Contribution per customer helps pay fixed costs; it is not the same as profit.",
      },
      {
        id: "discount",
        title: "Lead with a 30% lower price",
        description:
          "Lower the barrier to adoption. More people may try it, but each customer contributes less to overhead.",
        cost: 300,
        effect: { awareness: 10, fit: 4 },
        priceFactor: 0.7,
        signal: "Lower margin · higher demand",
        feedback:
          "The offer is easier to try. Check how many more customers you now need to cover your weekly fixed costs.",
        learning:
          "Discounts can increase volume and still reduce profit. Compare the incremental contribution, not just sales growth.",
      },
      {
        id: "premium",
        title: "Charge for a premium experience",
        description:
          "Raise the reference price by 35%. Fewer customers may convert, so strong differentiation is essential.",
        cost: 500,
        effect: { fit: 6, trust: -3 },
        priceFactor: 1.35,
        signal: "Higher margin · lower demand",
        feedback:
          "Some prospects hesitate. Others value the specialist experience. Your contribution improves while conversion slows.",
        learning:
          "Price elasticity links price and demand. A premium positioning needs a segment with willingness to pay and a reason to choose you.",
      },
    ],
  },
  {
    id: "launch",
    title: "Open your doors",
    short: "Your first real customers are waiting.",
    icon: "Rocket",
    category: "Launch",
    lesson: "mvp",
    minWeek: 3,
    requiresQuality: 20,
    once: true,
    options: [
      {
        id: "small",
        title: "A small, honest beta",
        description:
          "Invite early adopters and be clear about what is ready. Stay close to their experience.",
        cost: 900,
        effect: { awareness: 15, quality: 3, trust: 3, leads: 15 },
        launch: true,
        signal: "Start earning weekly revenue",
        feedback:
          "The doors are open. You will acquire and retain customers each week, based on your offer, price, reach, and quality.",
        learning:
          "A launch begins a learning loop. Transparent expectations protect trust while an early product improves.",
      },
      {
        id: "big",
        title: "Make a splash",
        description:
          "Launch with a polished campaign. It creates reach, but an unready product may disappoint a larger audience.",
        cost: 3000,
        effect: { awareness: 30, quality: 7, trust: -3, leads: 30 },
        launch: true,
        signal: "More reach · more expectations",
        feedback:
          "People are talking about your launch. Now the product needs to live up to the promise at a larger scale.",
        learning:
          "Marketing amplifies the product experience. Early reach is useful only if customers find enough value to stay.",
      },
      {
        id: "community",
        title: "Launch with a local partner",
        description:
          "A trusted community partner introduces the offer to a smaller, relevant audience.",
        cost: 1400,
        effect: { awareness: 18, quality: 4, trust: 8, leads: 20 },
        launch: true,
        signal: "A trusted first audience",
        feedback:
          "Your partner introduces you to customers who already trust them. The audience is smaller, but better matched.",
        learning:
          "Channels have different acquisition costs and customer quality. Relevance can matter more than raw reach.",
      },
    ],
  },
  {
    id: "marketing",
    title: "Bring the right people in",
    short: "Find a repeatable path to your customers.",
    icon: "Megaphone",
    category: "Growth",
    lesson: "growth",
    minWeek: 4,
    requiresLaunch: true,
    options: [
      {
        id: "content",
        title: "Teach something useful",
        description:
          "Make practical content for your niche and share it where your customers spend time.",
        cost: 750,
        effect: { awareness: 13, trust: 4, leads: 20 },
        signal: "+20 leads · slower, trusted growth",
        feedback:
          "Useful content brought in a small, relevant group. This is a channel you can develop over time.",
        learning:
          "Organic acquisition still costs time and money. Measure the cost per acquired customer, not just the advertising bill.",
      },
      {
        id: "paid",
        title: "Buy targeted reach",
        description:
          "Run a larger campaign. It can bring customers quickly, but watch acquisition cost and retention.",
        cost: 2500,
        effect: { awareness: 30, leads: 65 },
        signal: "+65 leads · higher acquisition spend",
        feedback:
          "Traffic rises quickly. Compare this campaign’s cost with the contribution of the customers who actually convert.",
        learning:
          "Customer acquisition cost is acquisition spend divided by new customers in a matching period. A channel must pay back before cash runs out.",
      },
      {
        id: "referral",
        title: "Give people a reason to share",
        description:
          "Create a simple referral experience for customers who already like the product.",
        cost: 1000,
        effect: { awareness: 17, trust: 7, leads: 32 },
        signal: "+32 leads · stronger relationships",
        feedback:
          "Happy customers introduce a few friends. Your customer experience now works as part of your distribution.",
        learning:
          "Referrals work best when people already receive value. Incentives cannot compensate for a product people do not want to recommend.",
      },
    ],
  },
  {
    id: "retention",
    title: "Give customers a reason to stay",
    short: "Listen to the people who almost left.",
    icon: "HeartHandshake",
    category: "Retention",
    lesson: "growth",
    minWeek: 5,
    requiresLaunch: true,
    options: [
      {
        id: "listen",
        title: "Fix the biggest friction",
        description:
          "Interview customers who canceled and improve the first-week experience.",
        cost: 700,
        effect: { fit: 8, trust: 10, quality: 6 },
        retention: 0.005,
        signal: "Better retention · better insight",
        feedback:
          "You removed a recurring frustration. More customers now get to their first useful moment.",
        learning:
          "Churn is the share of existing customers lost in a period. Track cohorts to understand whether the experience is improving.",
      },
      {
        id: "loyalty",
        title: "Reward loyal customers",
        description:
          "Invest in a loyalty experience and a useful welcome-back benefit. This experiment’s modeled cost is a one-time $1,200.",
        cost: 1200,
        effect: { trust: 12, awareness: 5 },
        retention: 0.009,
        signal: "Lower churn · stronger trust",
        feedback:
          "Long-time customers feel recognized. Retention improves. In a real business, keep measuring the cost of maintaining the benefit.",
        learning:
          "Retention can improve customer value, but the full cost of a loyalty program must also be counted. This game models the upfront experiment cost only.",
      },
      {
        id: "roadmap",
        title: "Ship the most requested improvement",
        description:
          "Build a frequent customer request while keeping the core experience simple.",
        cost: 1600,
        effect: { quality: 17, fit: 4, trust: 4 },
        signal: "+17 product quality",
        feedback:
          "The improvement removes a clear pain point. Keep checking whether use and retention improve after release.",
        learning:
          "Requests are inputs, not a roadmap by themselves. Prioritize outcomes for your target segment over the loudest request.",
      },
    ],
  },
  {
    id: "team",
    title: "Build a team with intention",
    short: "More capacity comes with new commitments.",
    icon: "UsersRound",
    category: "Team",
    lesson: "team",
    minWeek: 4,
    options: [
      {
        id: "contractor",
        title: "Bring in a specialist",
        description:
          "A contractor adds capacity and quality. Weekly fixed costs rise by $400.",
        cost: 1000,
        effect: { team: 1, quality: 10, morale: 10, overhead: 400 },
        signal: "+1 teammate · +$400 weekly costs",
        feedback:
          "Your specialist improves delivery. The additional capacity is useful, and the weekly commitment raises break-even.",
        learning:
          "Hiring changes your cost structure. Match a role to a current bottleneck and account for recurring costs, not just onboarding.",
      },
      {
        id: "cofounder",
        title: "Find a complementary cofounder",
        description:
          "Share responsibility with a partner. You grant 15 percentage points of ownership and add $150 in weekly costs.",
        cost: 300,
        effect: {
          team: 1,
          quality: 12,
          morale: 14,
          overhead: 150,
          equity: -15,
        },
        signal: "+1 teammate · share ownership",
        feedback:
          "A complementary partner shares the work. Your ownership is smaller, and the team is more capable.",
        learning:
          "Equity aligns long-term incentives but permanently shares control and upside. Roles, vesting, and decision rights deserve explicit agreement.",
      },
      {
        id: "systems",
        title: "Document before you hire",
        description:
          "Create checklists and a repeatable workflow. Lower overhead by $75 per week, without adding a teammate.",
        cost: 650,
        effect: { quality: 5, morale: 6, overhead: -75 },
        signal: "A calmer, leaner operation",
        feedback:
          "A few repeatable processes remove avoidable work. You have more clarity about which role to hire next.",
        learning:
          "A process can remove a bottleneck before a hire is necessary. Good operating routines also make future onboarding easier.",
      },
    ],
  },
  {
    id: "operations",
    title: "Make the economics healthier",
    short: "A better business, one process at a time.",
    icon: "Settings2",
    category: "Operations",
    lesson: "economics",
    minWeek: 5,
    options: [
      {
        id: "supplier",
        title: "Negotiate with a reliable supplier",
        description:
          "Commit time to a better process and reduce the original variable cost by 10 percentage points.",
        cost: 1200,
        effect: { quality: 3, trust: 2 },
        costReduction: 0.1,
        signal: "Lower variable cost · better margin",
        feedback:
          "A better supplier agreement improves contribution on every subscription you deliver.",
        learning:
          "A small contribution improvement compounds with volume. Keep quality and supplier resilience in view when reducing costs.",
      },
      {
        id: "automate",
        title: "Automate repetitive work",
        description:
          "Invest now to lower fixed costs by $100 per week and improve product consistency.",
        cost: 2200,
        effect: { quality: 9, overhead: -100, morale: 5 },
        signal: "Lower fixed costs · cash spent now",
        feedback:
          "The workflow runs more consistently. The saving is real, but it takes time to recover the investment.",
        learning:
          "Payback period is upfront investment divided by periodic savings. A good long-term investment can still be wrong when runway is short.",
      },
      {
        id: "cheap",
        title: "Choose the cheapest available inputs",
        description:
          "Reduce the original variable cost by 18 percentage points, with a meaningful quality and trust tradeoff.",
        cost: 400,
        effect: { quality: -12, trust: -10, morale: -3 },
        costReduction: 0.18,
        signal: "Bigger margin · weaker experience",
        feedback:
          "Costs fall. Some customers notice the lower quality, putting retention and your reputation under pressure.",
        learning:
          "Cost cutting can destroy the value people pay for. Judge savings alongside refunds, churn, quality, and long-term trust.",
      },
    ],
  },
  {
    id: "funding",
    title: "Choose your capital path",
    short: "Money is a means. Keep the mission in view.",
    icon: "Landmark",
    category: "Capital",
    lesson: "funding",
    minWeek: 7,
    once: true,
    options: [
      {
        id: "bootstrap",
        title: "Keep building with your own revenue",
        description:
          "Preserve ownership and focus on a viable operating model. No new cash enters the business.",
        cost: 0,
        effect: { morale: 5, trust: 3 },
        fund: true,
        signal: "100% of current ownership retained",
        feedback:
          "You choose to grow within your means. Focus on contribution, cash discipline, and the pace your business can support.",
        learning:
          "Bootstrapping preserves control but limits the speed and size of experiments. External capital is useful only when it serves your business model.",
      },
      {
        id: "angel",
        title: "Accept a small angel round",
        description:
          "Receive $15,000 and issue 15% new investor ownership. Your current stake is multiplied by 85%.",
        cost: 600,
        effect: { morale: 4 },
        funding: 15000,
        dilution: 0.15,
        fund: true,
        signal: "+$15,000 financing · 15% dilution",
        feedback:
          "Your runway improves. Investor capital is financing, not revenue or evidence that customers want your product.",
        learning:
          "Issuing 15% post-money equity leaves existing holders with 85% of their previous stakes. More cash brings expectations and shared control.",
      },
      {
        id: "accelerator",
        title: "Join a focused accelerator",
        description:
          "Receive $10,000, mentoring, and introductions in exchange for 7% new ownership.",
        cost: 800,
        effect: { fit: 8, awareness: 5, morale: 5 },
        funding: 10000,
        dilution: 0.07,
        fund: true,
        signal: "+$10,000 · support · 7% dilution",
        feedback:
          "You gain capital and a support network. The program takes time, so keep serving customers while you participate.",
        learning:
          "Compare capital offers on dilution, terms, network, fit, and obligations. A headline valuation is only part of the decision.",
      },
    ],
  },
  {
    id: "compliance",
    title: "Build your operating licence to grow",
    short: "The right to trade is part of the business model.",
    icon: "ShieldCheck",
    category: "Law & responsibility",
    lesson: "responsibility",
    minWeek: 1,
    options: [
      {
        id: "launch",
        title: "Prepare the launch & safety file",
        description:
          "Spend $450 and one action on registration, permits and product/food-safety checks. Required before launch. Actual permissions and lead times vary by country; this is a teaching abstraction.",
        cost: 450,
        compliance: "launch",
        effect: { trust: 3, quality: 2 },
        signal: "Unlock launch · clear the operating-file obligation",
        feedback:
          "Your simulated launch file is complete. You have mapped the permissions and safety checks required for your country and venture.",
        learning:
          "Company registration and permission to carry out an activity are different questions. Food safety, local permits, and product rules can apply before the first sale. Real fees and lead times are not modeled by this $450 action.",
      },
      {
        id: "privacy",
        title: "Protect customers & their information",
        description:
          "Spend $350 and one action on lawful data practices, clear recurring terms, cancellations, refunds and supplier agreements. Resolve open simulated privacy breaches.",
        cost: 350,
        compliance: "privacy",
        effect: { trust: 6, morale: 2 },
        signal: "Close the privacy/consumer obligation · restore eligibility",
        feedback:
          "The customer-protection file is complete. Open simulated privacy breaches are remediated; already incurred fines and lost trust are not erased.",
        learning:
          "A privacy notice is not permission for every use of data. Lawful processing, data minimization, secure handling, clear prices and cancellation rights belong in the actual operating process.",
      },
      {
        id: "employment",
        title: "Review worker status & employment terms",
        description:
          "Spend $400 and one action reviewing employee/contractor status, written terms, payroll responsibilities and safe working routines. Complete before or soon after your first teammate joins.",
        cost: 400,
        compliance: "employment",
        effect: { morale: 6, quality: 2 },
        signal: "Close the employment obligation · protect team capacity",
        feedback:
          "You have documented roles, terms and classification checks. The team has a clearer basis for sustainable work.",
        learning:
          "Calling someone a contractor or cofounder does not settle every legal obligation. Actual employment, payroll, social-insurance and work-permission rules depend on the relationship and country; these are not fully calculated in the game.",
      },
    ],
  },
  {
    id: "grant",
    title: "Apply for conditional public support",
    short: "Evidence, eligible costs, and time come before an award.",
    icon: "Landmark",
    category: "Government & subsidies",
    lesson: "funding",
    minWeek: 2,
    options: [
      {
        id: "innovation",
        title: "Simulation: innovation challenge",
        description:
          "Pay a $150 application cost. Demonstrate customer evidence, then document new prototype/testing expenditure during review. Country-specific fictional awards require matching costs and complete legal files; payment is conditional.",
        cost: 150,
        grant: "innovation",
        effect: {},
        signal: "Apply now · evidence and reimbursement come later",
        feedback:
          "Your application is pending, with no award cash recognized. The government panel will review new eligible project spending, customer evidence and compliance at the stated deadline.",
        learning:
          "This invented award teaches conditional reimbursement. It is not an application to SBIR, Innovate UK, EXIST, EDG, KOSGEB or another actual scheme. Eligibility, eligible expenditure, application-before-start rules and cash timing must be checked for each real programme.",
      },
      {
        id: "green",
        title: "Simulation: circular-economy challenge",
        description:
          "A $150 application for Morrow or Loop Goods. Meet the fictional matching/evidence conditions with new operations and testing expenditure. Review takes several weeks; cash is not guaranteed.",
        cost: 150,
        grant: "green",
        effect: {},
        signal: "Conditional support · new project costs need funding first",
        feedback:
          "Your circular-economy application is pending. You must finance eligible work before the review, and approval depends on meeting every scenario condition.",
        learning:
          "A sustainability story alone does not establish grant eligibility. Match the real call's applicants, activities, costs, dates, milestones, reporting duties and repayability rules before relying on public money.",
      },
    ],
  },
];

export function grantProgram(state, id) {
  if (!["innovation", "green"].includes(id)) return null;
  const country = getCountry(state);
  const rules = country.scenario;
  const award = id === "innovation" ? rules.innovationAward : rules.greenAward;
  return {
    id,
    title:
      id === "innovation"
        ? "Innovation challenge"
        : "Circular-economy challenge",
    simulated: true,
    countryId: country.id,
    award,
    publicShare: rules.publicShare,
    requiredMatch: round((award * (1 - rules.publicShare)) / rules.publicShare),
    requiredProjectSpend: round(award / rules.publicShare),
    reviewWeeks: rules.reviewWeeks,
    decisionWeek: state.week + rules.reviewWeeks,
    minimumFit: rules.minimumFit,
    minimumQuality: rules.minimumQuality,
    evidenceRequired: rules.evidenceRequired,
    qualifyingActions:
      id === "innovation"
        ? ["prototype", "experiment"]
        : ["operations", "experiment"],
    eligibleVentures:
      id === "green" ? ["morrow", "loop"] : ventures.map((item) => item.id),
    realProgrammeDisclaimer:
      "Invented USD scenario. Official programme links are research references; none promises this award or eligibility.",
    references: country.references.filter((item) =>
      item.id.endsWith("-grants"),
    ),
  };
}

const customerEvidence = (state) =>
  state.log.filter(
    (entry) =>
      entry.type === "experiment" &&
      ["interview", "experiment"].includes(entry.actionId),
  ).length;

function grantReason(state, id) {
  const program = grantProgram(state, id);
  if (!program.eligibleVentures.includes(state.ventureId))
    return "This simulated sustainability call is for Morrow or Loop Goods";
  if (
    state.grants?.applications.some(
      (application) => application.programId === id,
    )
  )
    return "Already applied to this simulated programme";
  if (
    state.grants?.applications.some(
      (application) => application.status === "pending",
    )
  )
    return "Finish the pending application first; costs cannot support two simultaneous claims";
  if (program.decisionWeek > MAX_WEEKS)
    return "Not enough weeks remain for the review";
  if (state.fit < program.minimumFit || state.quality < program.minimumQuality)
    return `Build ${program.minimumFit} customer insight and ${program.minimumQuality} product quality first`;
  if (customerEvidence(state) < program.evidenceRequired)
    return `Complete ${program.evidenceRequired} customer interview or validation experiments first`;
  if (!countryReadiness(state).canLaunch)
    return "Complete your launch/legal file before applying";
  return null;
}

export function actionAvailability(state, action) {
  if (state.finished) return "Your season is complete";
  if (state.pendingEvent) return "Resolve your founder moment first";
  if (state.week < action.minWeek) return `Opens in week ${action.minWeek}`;
  if (action.requiresQuality && state.quality < action.requiresQuality)
    return `Build product quality to ${action.requiresQuality} first`;
  if (action.requiresLaunch && !state.launched)
    return "Launch your venture first";
  if (
    action.once &&
    ((action.id === "launch" && state.launched) ||
      (action.id === "funding" && state.funded))
  )
    return "Already completed";
  if (action.id === "launch" && !countryReadiness(state).canLaunch)
    return "Complete the launch & safety compliance file first";
  if (state.weekActions.includes(action.id)) return "Completed this week";
  if (!state.actionsLeft) return "Your week is full";
  return null;
}

export function optionAvailability(state, option) {
  if (availableCash(state) < option.cost)
    return "Above your available cash balance after tax reserves";
  if (
    option.compliance &&
    state.compliance?.[option.compliance]?.completedWeek &&
    !(state.compliance.breaches || []).some(
      (entry) => entry.topic === option.compliance && entry.status === "open",
    )
  )
    return "This compliance file is already complete";
  if (option.grant) {
    const reason = grantReason(state, option.grant);
    if (reason) return reason;
  }
  if (option.effect?.equity < 0 && state.equity < -option.effect.equity)
    return `This commitment requires at least ${-option.effect.equity}% ownership to grant`;
  return null;
}

export function recommendedActions(state) {
  let ids =
    state.week <= 2
      ? ["interview", "prototype", "experiment"]
      : !state.launched
        ? ["experiment", "pricing", "launch", "prototype", "interview"]
        : state.week <= 6
          ? ["marketing", "retention", "pricing", "team", "interview"]
          : !state.funded
            ? ["funding", "operations", "retention", "marketing"]
            : ["operations", "retention", "marketing", "interview"];
  const readiness = countryReadiness(state);
  if (
    !readiness.canLaunch ||
    readiness.overdue.length ||
    readiness.obligations.some(
      (item) =>
        item.required &&
        item.status === "due" &&
        item.dueWeek <= state.week + 1,
    )
  )
    ids = ["compliance", ...ids];
  const candidates = ids.map((id) => actions.find((a) => a.id === id));
  return [
    ...candidates.filter((a) => state.weekActions.includes(a.id)),
    ...candidates.filter((a) => !state.weekActions.includes(a.id)),
  ].slice(0, 3);
}

function applyEffects(state, option) {
  const next = { ...state };
  for (const [key, value] of Object.entries(option.effect || {}))
    next[key] = (next[key] || 0) + value;
  for (const key of ["fit", "quality", "trust", "morale"])
    next[key] = clamp(next[key]);
  next.awareness = clamp(next.awareness, 0, 240);
  next.equity = clamp(next.equity);
  next.overhead = Math.max(250, next.overhead);
  if (option.costReduction)
    next.costReduction = clamp(
      next.costReduction + option.costReduction,
      0,
      0.5,
    );
  if (option.retention)
    next.retention = clamp(next.retention + option.retention, 0, 0.04);
  if (option.priceFactor)
    next.price = round(getVenture(next).price * option.priceFactor);
  if (option.launch) next.launched = true;
  if (option.fund) next.funded = true;
  if (option.dilution) next.equity = round(next.equity * (1 - option.dilution));
  return next;
}

export function performAction(state, actionId, optionId) {
  state = withGovernment(state);
  const action = actions.find((a) => a.id === actionId);
  const option = action?.options.find((o) => o.id === optionId);
  if (!action || !option) throw new Error("Choose a valid experiment.");
  const unavailable = actionAvailability(state, action);
  if (unavailable) throw new Error(unavailable);
  const optionReason = optionAvailability(state, option);
  if (optionReason) throw new Error(optionReason);
  let next = applyEffects(state, option);
  next.cash = round(next.cash - option.cost + (option.funding || 0));
  next.funding += option.funding || 0;
  next.spend = round(next.spend + option.cost);
  next.weeklyFunding += option.funding || 0;
  next.actionsLeft -= 1;
  next.weekActions = [...next.weekActions, action.id];
  if (option.compliance) {
    next.compliance = {
      ...state.compliance,
      [option.compliance]: { completedWeek: state.week },
      breaches: state.compliance.breaches.map((breach) =>
        breach.topic === option.compliance && breach.status === "open"
          ? { ...breach, status: "resolved", resolvedWeek: state.week }
          : breach,
      ),
    };
  }
  if (
    actionId === "team" &&
    option.effect?.team > 0 &&
    state.compliance.workforceSince === null
  ) {
    next.compliance = { ...next.compliance, workforceSince: state.week };
  }
  if (["prototype", "experiment", "operations"].includes(actionId)) {
    next.grants = {
      ...state.grants,
      eligibleSpend: round(state.grants.eligibleSpend + option.cost),
      applications: state.grants.applications.map((application) =>
        application.status === "pending" &&
        grantProgram(state, application.programId).qualifyingActions.includes(
          actionId,
        )
          ? {
              ...application,
              qualifyingSpend: round(application.qualifyingSpend + option.cost),
            }
          : application,
      ),
      costRecords: [
        ...state.grants.costRecords,
        {
          id: `cost-${state.week}-${actionId}`,
          week: state.week,
          actionId,
          amount: option.cost,
        },
      ],
    };
  }
  if (option.grant) {
    const program = grantProgram(state, option.grant);
    next.grants = {
      ...state.grants,
      applications: [
        ...state.grants.applications,
        {
          id: `grant-${state.countryId}-${option.grant}`,
          countryId: state.countryId,
          programId: option.grant,
          status: "pending",
          simulated: true,
          submittedWeek: state.week,
          decisionWeek: program.decisionWeek,
          paidWeek: null,
          award: program.award,
          requiredMatch: program.requiredMatch,
          requiredProjectSpend: program.requiredProjectSpend,
          qualifyingSpend: 0,
          costRecordStart: state.grants.costRecords.length,
          evidenceRequired: program.evidenceRequired,
          evidenceAtApplication: customerEvidence(state),
          reason:
            "Awaiting the simulated review; no receivable or cash is guaranteed.",
        },
      ],
    };
  }
  const entry = {
    id: `action-${state.week}-${action.id}`,
    type: "experiment",
    week: state.week,
    actionId,
    title: option.title,
    category: action.category,
    cost: option.cost,
    funding: option.funding || 0,
    feedback: option.grant
      ? `${option.feedback} Review: week ${grantProgram(state, option.grant).decisionWeek}. Required eligible project spend: ${money(grantProgram(state, option.grant).requiredProjectSpend)}; conditional reimbursement: ${money(grantProgram(state, option.grant).award)}.`
      : option.feedback,
    learning: option.learning,
    lesson: action.lesson,
  };
  next.log = [entry, ...state.log];
  return { state: next, result: entry };
}

export const events = {
  2: {
    id: "polite",
    title: "“I love it!” But will they buy?",
    eyebrow: "The evidence gap",
    description:
      "A friendly audience praises your concept. One advisor wants to treat that as validation. Another asks for a real commitment.",
    lesson: "validation",
    options: [
      {
        id: "commitment",
        title: "Test a concrete commitment",
        description:
          "Spend $300 to run a transparent, no-charge reservation test.",
        cost: 300,
        effect: { fit: 10, leads: 12, trust: 3 },
        feedback:
          "Fewer people reserve than praise the idea. That is useful evidence: you can now improve the actual offer.",
        learning:
          "Evidence has different strengths. Observed behavior and meaningful commitments usually tell you more than compliments.",
      },
      {
        id: "confidence",
        title: "Take the encouragement and move on",
        description:
          "Keep the cash and gain awareness, while leaving the demand assumption unresolved.",
        cost: 0,
        effect: { awareness: 8, morale: 4 },
        feedback:
          "The encouragement energizes you, but the willingness-to-pay question is still open.",
        learning:
          "Confidence and validation are different. Record which assumptions remain untested before committing more resources.",
      },
    ],
  },
  4: {
    id: "privacy",
    title: "A shortcut with a long shadow.",
    eyebrow: "Trust is part of the business model",
    description:
      "A data broker offers $4,000 for identifiable early-customer information. Your customers did not agree to this use.",
    lesson: "responsibility",
    options: [
      {
        id: "protect",
        title: "Protect the relationship",
        description:
          "Decline and spend $250 to improve consent and data practices.",
        cost: 250,
        effect: { trust: 11, morale: 5 },
        feedback:
          "Your customers remain in control of their information. The team sees that your stated values guide real decisions.",
        learning:
          "Data practices create obligations to customers. Consent, purpose limitation, and minimization protect people and reduce avoidable business risk.",
      },
      {
        id: "sell",
        title: "Take the short-term cash",
        description:
          "Gain $4,000, with a severe loss of customer trust and team morale. No consent means real legal and ethical exposure.",
        cost: 0,
        cash: 4000,
        effect: { trust: -32, morale: -15, fit: -5 },
        feedback:
          "Customers discover the sale and feel betrayed. Cash improves, but trust and retention suffer.",
        learning:
          "Revenue that depends on violating customer expectations can destroy business value. Actual legal consequences depend on the facts and applicable law; this game models a trust penalty.",
      },
    ],
  },
  6: {
    id: "supplier",
    title: "Your supplier misses a beat.",
    eyebrow: "Resilience over wishful thinking",
    description:
      "A critical supplier faces disruption. You can invest in a backup or accept a rough week while you wait.",
    lesson: "responsibility",
    options: [
      {
        id: "backup",
        title: "Build a reliable backup",
        description:
          "Spend $1,100 to preserve quality and communicate the plan.",
        cost: 1100,
        effect: { quality: 5, trust: 6, morale: 2 },
        feedback:
          "The backup costs cash, but the experience stays consistent. Customers appreciate a clear explanation.",
        learning:
          "Operational resilience has a cost. Identify single points of failure and match contingency spending to the harm a disruption could cause.",
      },
      {
        id: "wait",
        title: "Save cash and communicate the delay",
        description:
          "Protect liquidity, but accept lower product quality and a modest trust setback.",
        cost: 0,
        effect: { quality: -9, trust: -5, morale: -3 },
        feedback:
          "You preserve cash and tell customers what happened. Some leave after the interruption.",
        learning:
          "Transparency helps, but does not remove the impact of service failure. Cash and reliability are sometimes in tension.",
      },
    ],
  },
  8: {
    id: "growth",
    title: "A big audience is within reach.",
    eyebrow: "Growth has a cost",
    description:
      "A high-profile creator offers to feature your venture. It could accelerate growth, but your current service may feel the strain.",
    lesson: "growth",
    options: [
      {
        id: "sprint",
        title: "Buy the spotlight",
        description:
          "Spend $2,400 for 70 leads and broader awareness. Product quality falls under the sudden load.",
        cost: 2400,
        effect: { awareness: 28, leads: 70, quality: -7, morale: -6 },
        feedback:
          "The feature brings a surge of interest. Delivering a good experience at this volume will test your operation.",
        learning:
          "Growth can expose capacity limits. Acquisition spending should be considered with contribution, retention, and the ability to fulfill the promise.",
      },
      {
        id: "steady",
        title: "Grow at a pace you can serve",
        description:
          "Decline the feature and spend $400 strengthening the experience.",
        cost: 400,
        effect: { quality: 7, trust: 5, morale: 5 },
        feedback:
          "You trade a burst of visibility for a stronger operating base. Your next growth experiment can build on that.",
        learning:
          "A slower path can be rational when operations or unit economics are not ready. Sustainable growth depends on both demand and delivery.",
      },
    ],
  },
  10: {
    id: "team",
    title: "The pace is starting to show.",
    eyebrow: "The human side of building",
    description:
      "Long weeks have worn down your founding team. There is more work than attention. How will you respond?",
    lesson: "team",
    options: [
      {
        id: "focus",
        title: "Cut the scope and protect recovery",
        description:
          "Spend $500 on a lighter week and clearer priorities. Build quality and restore morale.",
        cost: 500,
        effect: { morale: 17, quality: 6, trust: 2 },
        feedback:
          "The team returns with better focus. A smaller list of commitments makes the work more consistent.",
        learning:
          "Capacity is finite. Sustainable work, role clarity, and honest prioritization protect execution over time.",
      },
      {
        id: "push",
        title: "Push through for more reach",
        description:
          "Keep spending low and gain awareness, with a serious morale and quality cost.",
        cost: 0,
        effect: { morale: -22, quality: -8, awareness: 12 },
        feedback:
          "You gain visibility, but fatigue increases mistakes. The extra reach now depends on an exhausted team.",
        learning:
          "Short-term output can conceal human costs. Watch whether a repeated sprint is eroding the capability the business depends on.",
      },
    ],
  },
};

function reviewGrants(state) {
  const decisions = state.grants.applications
    .filter(
      (application) =>
        application.status === "pending" &&
        application.decisionWeek <= state.week,
    )
    .map((application) => {
      const program = grantProgram(state, application.programId);
      const qualifyingSpend = round(
        state.grants.costRecords
          .slice(application.costRecordStart)
          .filter((record) =>
            program.qualifyingActions.includes(record.actionId),
          )
          .reduce((total, record) => total + record.amount, 0),
      );
      const failures = [];
      if (qualifyingSpend < application.requiredProjectSpend)
        failures.push(
          `Eligible new project expenditure ${money(qualifyingSpend)} is below ${money(application.requiredProjectSpend)}; the ${money(application.requiredMatch)} company match is not established`,
        );
      if (
        customerEvidence(state) < application.evidenceRequired ||
        state.fit < program.minimumFit ||
        state.quality < program.minimumQuality
      )
        failures.push(
          "Customer evidence or product-readiness condition was not maintained",
        );
      if (!countryReadiness(state).ready)
        failures.push("Required legal/compliance files are incomplete");
      return {
        ...application,
        qualifyingSpend,
        status: failures.length ? "declined" : "paid",
        paidWeek: failures.length ? null : state.week,
        reason: failures.length
          ? failures.join(". ")
          : "All fictional evidence, new eligible expenditure, matching and compliance conditions were met. Reimbursement paid to the company.",
      };
    });
  return {
    decisions,
    income: round(
      decisions
        .filter((application) => application.status === "paid")
        .reduce((sum, application) => sum + application.award, 0),
    ),
  };
}

export function projectWeek(state) {
  state = withGovernment(state);
  const country = getCountry(state);
  const readiness = countryReadiness(state);
  const enforcement = readiness.overdue
    .filter((item) => item.id !== "launch" || state.launched)
    .map((item) => ({
      topic: item.id,
      title: item.title,
      dueWeek: item.dueWeek,
      amount: item.penaltyPerWeek,
      simulated: true,
      reason:
        "Fictional weekly enforcement/remediation cost for an overdue operating obligation; not a statutory fine schedule.",
    }));
  const penalties = round(
    enforcement.reduce((sum, item) => sum + item.amount, 0),
  );
  const employmentOverdue = enforcement.some(
    (item) => item.topic === "employment",
  );
  const salesSuspended = state.launched && !readiness.canLaunch;
  const churnRate = state.launched
    ? clamp(
        0.145 -
          state.fit * 0.00065 -
          state.trust * 0.00055 -
          state.retention +
          (state.simulation
            ? (positions.find((p) => p.id === state.simulation.position)
                ?.churn || 0) -
              state.simulation.assignments.support * 0.004
            : 0),
        0.015,
        0.18,
      )
    : 0;
  const churned = Math.round(state.customers * churnRate);
  const priceEffect = Math.pow(getVenture(state).price / state.price, 1.35);
  const rawDemand =
    (state.awareness * 0.2 + state.leads * 0.2 + 3) *
      (0.35 + state.fit / 100) *
      (0.4 + state.quality / 100) *
      priceEffect *
      (0.65 + state.trust / 200) *
      marketOutlook(state).factor +
    districtStats(state).demandBonus;
  const baseCapacity = Math.round(
    (25 + state.quality * 1.35 + state.team * 40) *
      (!state.simulation && employmentOverdue ? 0.8 : 1),
  );
  const simStats = districtStats(state);
  const capacity = state.simulation
    ? Math.floor(
        Math.min(baseCapacity, simStats.production, simStats.logistics) *
          (employmentOverdue ? 0.8 : 1),
      )
    : baseCapacity;
  const newCustomers =
    state.launched && !salesSuspended
      ? Math.max(
          0,
          Math.min(
            Math.round(rawDemand),
            capacity - (state.customers - churned),
          ),
        )
      : 0;
  const customers = Math.max(0, state.customers - churned + newCustomers);
  const operations = simulateOperations(state, customers, baseCapacity);
  const billableCustomers = operations
    ? operations.served
    : salesSuspended
      ? 0
      : customers;
  const grossSales = round(
    billableCustomers * state.price + (operations?.contractGross || 0),
  );
  const vatRate = indirectRate(state);
  const indirectTaxCollected = round(grossSales - grossSales / (1 + vatRate));
  const revenue = round(grossSales - indirectTaxCollected);
  const variableCosts = operations
    ? round(operations.goodsCost + operations.lossCost)
    : round(billableCustomers * unitCost(state));
  const indirectTaxCredits = round(
    (operations ? operations.procurement : variableCosts) * vatRate,
  );
  const operatingCharges = operations?.contractPenalties || 0;
  const fixedCosts = fixedCost(state);
  const profit = round(revenue - variableCosts - fixedCosts - operatingCharges);
  const grantReview = reviewGrants(state);
  const grantIncome = grantReview.income;
  // Experiments are expensed in this simplified model. Government fines are
  // not deductible; financing and VAT are never taxable sales or grant income.
  const taxableIncome = round(profit - state.spend + grantIncome);
  const taxableIncomeToDate = round(state.taxes.taxableIncome + taxableIncome);
  const incomeTaxAccruedToDate = round(
    Math.max(0, taxableIncomeToDate) * country.scenario.incomeTaxRate,
  );
  const tax = round(incomeTaxAccruedToDate - state.taxes.incomeAccrued);
  const incomeTaxPaid = country.scenario.incomePaymentWeeks.includes(state.week)
    ? round(Math.max(0, incomeTaxAccruedToDate - state.taxes.incomePaid))
    : 0;
  const incomeTaxPaidToDate = round(state.taxes.incomePaid + incomeTaxPaid);
  const indirectBeforePayment = round(
    state.taxes.indirectBalance + indirectTaxCollected - indirectTaxCredits,
  );
  const indirectTaxPaid = country.scenario.indirectPaymentWeeks.includes(
    state.week,
  )
    ? Math.max(0, indirectBeforePayment)
    : 0;
  const indirectTaxBalance = round(indirectBeforePayment - indirectTaxPaid);
  const reserved = round(
    Math.max(0, incomeTaxAccruedToDate - incomeTaxPaidToDate) +
      Math.max(0, indirectTaxBalance),
  );
  const expenses = round(
    variableCosts +
      fixedCosts +
      operatingCharges +
      state.spend +
      penalties +
      incomeTaxPaid,
  );
  // VAT collections/input credits/remittances are balance-sheet cash flows,
  // not income or operating expenses. Spending and financing paid during the
  // open week are already in state.cash and must not be applied twice.
  const net = round(
    revenue +
      grantIncome -
      expenses +
      indirectTaxCollected -
      indirectTaxCredits -
      indirectTaxPaid +
      (operations?.cashBridge || 0),
  );
  const cash = round(
    state.cash +
      profit +
      grantIncome -
      penalties -
      incomeTaxPaid +
      indirectTaxCollected -
      (operations ? 0 : indirectTaxCredits) -
      indirectTaxPaid +
      (operations ? operations.goodsCost + operations.lossCost : 0),
  );
  return {
    week: state.week,
    operations,
    inventoryCashAdjustment: operations?.cashBridge || 0,
    operatingCharges,
    customers,
    newCustomers,
    churned,
    churnRate,
    capacity,
    salesSuspended,
    billableCustomers,
    grossSales,
    revenue,
    grantIncome,
    grantDecisions: grantReview.decisions,
    variableCosts,
    fixedCosts,
    experiments: state.spend,
    expenses,
    profit,
    afterTaxProfit: round(profit - state.spend + grantIncome - penalties - tax),
    net,
    financing: state.weeklyFunding,
    cash,
    availableCash: round(cash - reserved),
    tax,
    taxPaid: round(incomeTaxPaid + indirectTaxPaid),
    incomeTaxPaid,
    indirectTaxCollected,
    indirectTaxCredits,
    indirectTaxPaid,
    indirectTaxBalance,
    taxableIncome,
    taxableIncomeToDate,
    incomeTaxAccruedToDate,
    incomeTaxPaidToDate,
    taxReserve: reserved,
    taxCredit: round(Math.max(0, incomeTaxPaidToDate - incomeTaxAccruedToDate)),
    penalties,
    enforcement,
    fit: state.fit,
  };
}

export function endWeek(state) {
  state = withGovernment(state);
  if (state.finished) throw new Error("This season is complete.");
  if (state.pendingEvent) throw new Error("Resolve your founder moment first.");
  const report = projectWeek(state);
  const finished = state.week >= MAX_WEEKS || report.availableCash <= 0;
  const decisions = new Map(
    report.grantDecisions.map((application) => [application.id, application]),
  );
  const governmentLog = report.grantDecisions.map((application) => ({
    id: `review-${application.id}`,
    type: "government",
    week: state.week,
    title:
      application.status === "paid"
        ? `Simulation grant received: ${money(application.award)}`
        : "Simulation grant declined",
    category: "Government & subsidies",
    cost: 0,
    grantIncome: application.status === "paid" ? application.award : 0,
    feedback: application.reason,
    learning:
      "Public support is conditional and timing matters. An application is not cash, and a reimbursement is company grant income rather than customer demand or equity financing.",
    lesson: "funding",
  }));
  const next = {
    ...state,
    week: state.week + 1,
    cash: report.cash,
    customers: report.customers,
    leads: Math.round(state.leads * 0.35),
    awareness: Math.max(2, Math.round(state.awareness * 0.94)),
    morale: clamp(
      state.morale -
        (state.launched ? 2 : 1) -
        (report.enforcement.some((item) => item.topic === "employment")
          ? 4
          : 0),
    ),
    trust: clamp(
      state.trust -
        (report.enforcement.some((item) => item.topic === "privacy") ? 4 : 0),
    ),
    taxes: {
      ...state.taxes,
      taxableIncome: report.taxableIncomeToDate,
      incomeAccrued: report.incomeTaxAccruedToDate,
      incomePaid: report.incomeTaxPaidToDate,
      indirectBalance: report.indirectTaxBalance,
      indirectCollected: round(
        state.taxes.indirectCollected + report.indirectTaxCollected,
      ),
      indirectCredits: round(
        state.taxes.indirectCredits + report.indirectTaxCredits,
      ),
      indirectPaid: round(state.taxes.indirectPaid + report.indirectTaxPaid),
    },
    compliance: {
      ...state.compliance,
      penaltiesPaid: round(state.compliance.penaltiesPaid + report.penalties),
    },
    grants: {
      ...state.grants,
      totalReceived: round(state.grants.totalReceived + report.grantIncome),
      applications: state.grants.applications.map(
        (application) => decisions.get(application.id) || application,
      ),
    },
    log: [...governmentLog, ...state.log],
    actionsLeft: 2,
    weekActions: [],
    spend: 0,
    weeklyFunding: 0,
    history: [...state.history, report],
    lastReport: report,
    finished,
    pendingEvent:
      !finished && events[state.week] ? events[state.week].id : null,
  };
  return { state: settleSimulation(next, report, state), result: report };
}

export function getEvent(state) {
  return Object.values(events).find((e) => e.id === state.pendingEvent);
}
export function resolveEvent(state, optionId) {
  state = withGovernment(state);
  const event = getEvent(state);
  const option = event?.options.find((o) => o.id === optionId);
  if (!event || !option)
    throw new Error("Choose a response to this founder moment.");
  if (availableCash(state) < option.cost)
    throw new Error(
      "There is not enough available cash after tax reserves for that response.",
    );
  const next = applyEffects(state, option);
  next.cash = round(next.cash - option.cost + (option.cash || 0));
  // Events belong to the next open week, so their costs reconcile with its cash flow.
  next.spend = round(next.spend + option.cost - (option.cash || 0));
  next.pendingEvent = null;
  if (event.id === "privacy" && option.id === "sell") {
    next.compliance = {
      ...state.compliance,
      privacy: { completedWeek: null },
      breaches: [
        ...state.compliance.breaches,
        {
          id: `privacy-sale-${state.week}`,
          topic: "privacy",
          openedWeek: state.week,
          dueWeek: Math.min(MAX_WEEKS, state.week + 1),
          status: "open",
          reason:
            "Customer information used outside the agreed purpose; review and remediation required.",
        },
      ],
    };
  }
  const entry = {
    id: `event-${state.week}-${event.id}`,
    type: "moment",
    week: state.week,
    title: option.title,
    category: "Founder moment",
    cost: option.cost,
    feedback: option.feedback,
    learning: option.learning,
    lesson: event.lesson,
  };
  next.log = [entry, ...state.log];
  return { state: next, result: entry };
}

export function milestones(state) {
  const did = (id) => state.log.some((l) => l.actionId === id);
  return [
    {
      id: "discover",
      title: "Find a problem worth solving",
      subtitle: "Reach 30 customer insight",
      icon: "Search",
      complete: state.fit >= 30,
      lesson: "discovery",
    },
    {
      id: "validate",
      title: "Trade assumptions for evidence",
      subtitle: "Run a demand experiment",
      icon: "FlaskConical",
      complete: did("experiment"),
      lesson: "validation",
    },
    {
      id: "build",
      title: "Make something useful",
      subtitle: "Reach 30 product quality",
      icon: "Blocks",
      complete: state.quality >= 30,
      lesson: "mvp",
    },
    {
      id: "price",
      title: "Make the numbers work",
      subtitle: "Run a pricing experiment",
      icon: "Calculator",
      complete: did("pricing"),
      lesson: "economics",
    },
    {
      id: "launch",
      title: "Meet your first customers",
      subtitle: "Launch and earn your first revenue",
      icon: "Rocket",
      complete: state.launched && state.customers > 0,
      lesson: "growth",
    },
    {
      id: "grow",
      title: "Build a little momentum",
      subtitle: "Serve 40 active customers",
      icon: "TrendingUp",
      complete: state.customers >= 40,
      lesson: "growth",
    },
    {
      id: "capital",
      title: "Choose your own capital path",
      subtitle: "Make a funding decision",
      icon: "Landmark",
      complete: state.funded,
      lesson: "funding",
    },
    {
      id: "sustain",
      title: "Build a business that can last",
      subtitle:
        "Positive operating profit, 65 trust, and complete operating files",
      icon: "Sprout",
      complete:
        (state.history.at(-1)?.profit || 0) > 0 &&
        state.trust >= 65 &&
        countryReadiness(state).ready,
      lesson: "responsibility",
    },
  ];
}

export function assessment(state) {
  const totalRevenue = state.history.reduce((sum, h) => sum + h.revenue, 0);
  const completed = milestones(state).filter((m) => m.complete).length;
  const coverage = new Set(
    state.log.filter((l) => l.actionId).map((l) => l.actionId),
  ).size;
  const stewardship = Math.round((state.trust + state.morale) / 2);
  const score = Math.round(
    clamp(
      state.fit * 0.18 +
        state.quality * 0.12 +
        Math.min(100, state.customers * 1.25) * 0.15 +
        Math.min(
          100,
          Math.max(0, (availableCash(state) - state.funding) / 250),
        ) *
          0.12 +
        stewardship * 0.18 +
        (completed / 8) * 100 * 0.15 +
        Math.min(100, (coverage / 9) * 100) * 0.1,
    ),
  );
  return {
    score,
    totalRevenue,
    totalGrantIncome: state.grants?.totalReceived || 0,
    taxPaid: round(
      (state.taxes?.incomePaid || 0) + (state.taxes?.indirectPaid || 0),
    ),
    taxReserved: taxReserve(state),
    penalties: state.compliance?.penaltiesPaid || 0,
    completed,
    coverage,
    stewardship,
    title:
      availableCash(state) <= 0
        ? "A hard lesson. A new beginning."
        : score >= 75
          ? "A thoughtful founder in the making."
          : score >= 50
            ? "Real progress. More possibilities."
            : "Every experiment has something to teach.",
    advice: [
      state.fit < 55
        ? "Go deeper into customer discovery. Choose one narrow segment and test its most urgent problem."
        : "Your customer insight is a strength. Keep testing it as you reach new segments.",
      !state.launched
        ? "Your next step is a small, honest launch. Learn from real use before adding features."
        : state.history.at(-1)?.profit <= 0
          ? `Work toward weekly operating break-even: about ${Number.isFinite(breakEven(state)) ? breakEven(state) : "more"} customers at the current price and costs.`
          : "You have positive weekly operating contribution after fixed costs. Check acquisition spending before calling the whole business profitable.",
      state.trust < 65 || state.morale < 50
        ? "Rebuild trust and team health. A fragile relationship or exhausted team limits durable growth."
        : "Protect the trust and team health you built as the operation becomes more complex.",
    ],
  };
}

function validateCoreSave(value) {
  const record = (item) =>
    !!item && typeof item === "object" && !Array.isArray(item);
  const finite = (item) => typeof item === "number" && Number.isFinite(item);
  const whole = (item, min, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(item) && item >= min && item <= max;
  if (
    !record(value) ||
    value.version !== 1 ||
    !ventures.some((v) => v.id === value.ventureId)
  )
    return false;
  const numbers = [
    "week",
    "cash",
    "price",
    "customers",
    "fit",
    "quality",
    "awareness",
    "trust",
    "morale",
    "team",
    "overhead",
    "costReduction",
    "retention",
    "leads",
    "equity",
    "funding",
    "actionsLeft",
    "spend",
    "weeklyFunding",
  ];
  if (!numbers.every((k) => finite(value[k]))) return false;
  if (
    !whole(value.week, 1, 13) ||
    !whole(value.actionsLeft, 0, 2) ||
    !whole(value.customers, 0) ||
    !whole(value.team, 0) ||
    !whole(value.leads, 0)
  )
    return false;
  if (
    value.price <= 0 ||
    value.overhead < 250 ||
    value.funding < 0 ||
    value.weeklyFunding < 0 ||
    value.costReduction < 0 ||
    value.costReduction > 0.5 ||
    value.retention < 0 ||
    value.retention > 0.04 ||
    value.awareness < 0 ||
    value.awareness > 240
  )
    return false;
  if (
    !["fit", "quality", "trust", "morale", "equity"].every(
      (k) => value[k] >= 0 && value[k] <= 100,
    )
  )
    return false;
  if (
    !["launched", "funded", "finished"].every(
      (k) => typeof value[k] === "boolean",
    ) ||
    (value.week === 13 && !value.finished)
  )
    return false;
  if (
    typeof value.name !== "string" ||
    !value.name.trim() ||
    value.name.length > 30
  )
    return false;
  if (
    !record(value.canvas) ||
    !Object.keys(initialState(value.ventureId).canvas).every(
      (k) =>
        typeof value.canvas[k] === "string" && value.canvas[k].length <= 1500,
    )
  )
    return false;
  const historyNumbers = [
    "cash",
    "revenue",
    "expenses",
    "profit",
    "net",
    "customers",
    "financing",
    "experiments",
    "variableCosts",
    "fixedCosts",
    "newCustomers",
    "churned",
    "fit",
  ];
  if (
    !Array.isArray(value.history) ||
    !value.history.length ||
    value.history.length > 13 ||
    !value.history.every(
      (h) =>
        record(h) &&
        whole(h.week, 0, 12) &&
        historyNumbers.every((k) => finite(h[k])),
    )
  )
    return false;
  if (
    !Array.isArray(value.log) ||
    !value.log.every(
      (l) =>
        record(l) &&
        ["id", "title", "category", "feedback", "learning", "lesson"].every(
          (k) => typeof l[k] === "string",
        ) &&
        ["experiment", "moment", "government", "management"].includes(l.type) &&
        whole(l.week, 1, 12) &&
        finite(l.cost),
    )
  )
    return false;
  if (
    !Array.isArray(value.notes) ||
    !value.notes.every(
      (n) =>
        record(n) &&
        ["id", "title", "body"].every((k) => typeof n[k] === "string") &&
        whole(n.week, 1, 12),
    )
  )
    return false;
  if (
    !Array.isArray(value.weekActions) ||
    !value.weekActions.every((id) => actions.some((a) => a.id === id)) ||
    new Set(value.weekActions).size !== value.weekActions.length
  )
    return false;
  const lessonIds = [
    "discovery",
    "validation",
    "mvp",
    "economics",
    "growth",
    "team",
    "funding",
    "responsibility",
  ];
  if (
    !Array.isArray(value.passedLessons) ||
    !value.passedLessons.every((id) => lessonIds.includes(id))
  )
    return false;
  if (
    value.lastReport !== null &&
    (!record(value.lastReport) ||
      !historyNumbers.every((k) => finite(value.lastReport[k])))
  )
    return false;
  return (
    value.pendingEvent === null ||
    (typeof value.pendingEvent === "string" &&
      Object.values(events).some((e) => e.id === value.pendingEvent))
  );
}

function validateGovernmentSave(value) {
  const record = (item) =>
    !!item && typeof item === "object" && !Array.isArray(item);
  const finite = (item) => typeof item === "number" && Number.isFinite(item);
  const whole = (item, min, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(item) && item >= min && item <= max;
  const sameMoney = (a, b) => Math.abs(a - b) < 0.011;
  const topics = ["launch", "privacy", "employment"];
  if (
    value.countryRulesVersion !== COUNTRY_RULES_VERSION ||
    !countries.some((country) => country.id === value.countryId)
  )
    return false;
  const taxes = value.taxes;
  const taxNumbers = [
    "taxableIncome",
    "incomeAccrued",
    "incomePaid",
    "indirectBalance",
    "indirectCollected",
    "indirectCredits",
    "indirectPaid",
  ];
  if (
    !record(taxes) ||
    !whole(taxes.startedWeek, 1, Math.min(value.week, 13)) ||
    !taxNumbers.every((key) => finite(taxes[key]))
  )
    return false;
  if (
    ![
      "incomeAccrued",
      "incomePaid",
      "indirectCollected",
      "indirectCredits",
      "indirectPaid",
    ].every((key) => taxes[key] >= 0)
  )
    return false;
  if (
    !sameMoney(
      taxes.indirectBalance,
      taxes.indirectCollected - taxes.indirectCredits - taxes.indirectPaid,
    ) ||
    !sameMoney(
      taxes.incomeAccrued,
      round(
        Math.max(0, taxes.taxableIncome) *
          getCountry(value).scenario.incomeTaxRate,
      ),
    )
  )
    return false;
  const compliance = value.compliance;
  if (
    !record(compliance) ||
    !topics.every(
      (key) =>
        record(compliance[key]) &&
        (compliance[key].completedWeek === null ||
          whole(compliance[key].completedWeek, 1, Math.min(value.week, 12))),
    )
  )
    return false;
  if (
    (compliance.workforceSince !== null &&
      !whole(compliance.workforceSince, 1, 12)) ||
    !whole(compliance.graceUntilWeek, 0, 12) ||
    !finite(compliance.penaltiesPaid) ||
    compliance.penaltiesPaid < 0
  )
    return false;
  if (value.team > 0 && compliance.workforceSince === null) return false;
  if (
    !Array.isArray(compliance.breaches) ||
    compliance.breaches.length > 12 ||
    !compliance.breaches.every(
      (breach) =>
        record(breach) &&
        typeof breach.id === "string" &&
        topics.includes(breach.topic) &&
        ["open", "resolved"].includes(breach.status) &&
        typeof breach.reason === "string" &&
        whole(breach.openedWeek, 1, 12) &&
        whole(breach.dueWeek, breach.openedWeek, 12) &&
        (breach.status !== "resolved" ||
          whole(breach.resolvedWeek, breach.openedWeek, 12)),
    )
  )
    return false;
  const grants = value.grants;
  if (
    !record(grants) ||
    !finite(grants.eligibleSpend) ||
    grants.eligibleSpend < 0 ||
    !finite(grants.totalReceived) ||
    grants.totalReceived < 0
  )
    return false;
  if (
    !Array.isArray(grants.costRecords) ||
    grants.costRecords.length > 24 ||
    !grants.costRecords.every(
      (cost) =>
        record(cost) &&
        typeof cost.id === "string" &&
        whole(cost.week, 1, 12) &&
        ["prototype", "experiment", "operations"].includes(cost.actionId) &&
        finite(cost.amount) &&
        cost.amount >= 0,
    )
  )
    return false;
  if (
    new Set(grants.costRecords.map((cost) => cost.id)).size !==
    grants.costRecords.length
  )
    return false;
  if (
    !sameMoney(
      grants.eligibleSpend,
      grants.costRecords.reduce((sum, cost) => sum + cost.amount, 0),
    )
  )
    return false;
  if (
    !Array.isArray(grants.applications) ||
    grants.applications.length > 2 ||
    new Set(grants.applications.map((application) => application?.id)).size !==
      grants.applications.length
  )
    return false;
  if (
    new Set(grants.applications.map((application) => application?.programId))
      .size !== grants.applications.length ||
    grants.applications.filter(
      (application) => application?.status === "pending",
    ).length > 1
  )
    return false;
  if (
    !grants.applications.every((application) => {
      if (
        !record(application) ||
        typeof application.id !== "string" ||
        application.countryId !== value.countryId ||
        !["innovation", "green"].includes(application.programId) ||
        application.simulated !== true ||
        !["pending", "paid", "declined"].includes(application.status)
      )
        return false;
      if (
        !whole(application.submittedWeek, 1, 12) ||
        !whole(application.decisionWeek, application.submittedWeek + 1, 12) ||
        !whole(application.costRecordStart, 0, grants.costRecords.length) ||
        !whole(application.evidenceRequired, 1) ||
        !whole(application.evidenceAtApplication, 0) ||
        typeof application.reason !== "string"
      )
        return false;
      if (
        ![
          "award",
          "requiredMatch",
          "requiredProjectSpend",
          "qualifyingSpend",
        ].every((key) => finite(application[key]) && application[key] >= 0)
      )
        return false;
      const program = grantProgram(value, application.programId);
      if (
        application.id !==
          `grant-${value.countryId}-${application.programId}` ||
        application.decisionWeek !==
          application.submittedWeek + program.reviewWeeks ||
        application.evidenceRequired !== program.evidenceRequired
      )
        return false;
      if (
        !program.eligibleVentures.includes(value.ventureId) ||
        !sameMoney(application.award, program.award) ||
        !sameMoney(application.requiredMatch, program.requiredMatch) ||
        !sameMoney(
          application.requiredProjectSpend,
          program.requiredProjectSpend,
        )
      )
        return false;
      if (application.status === "paid")
        return (
          whole(application.paidWeek, application.decisionWeek, 12) &&
          application.qualifyingSpend >= application.requiredProjectSpend
        );
      return application.paidWeek === null;
    })
  )
    return false;
  if (
    !sameMoney(
      grants.totalReceived,
      grants.applications
        .filter((application) => application.status === "paid")
        .reduce((sum, application) => sum + application.award, 0),
    )
  )
    return false;
  const reportNumbers = Object.keys(governmentReportDefaults()).filter(
    (key) => !["enforcement", "grantDecisions"].includes(key),
  );
  const reports = [
    ...value.history,
    ...(value.lastReport ? [value.lastReport] : []),
  ];
  return reports.every(
    (report) =>
      reportNumbers.every((key) => finite(report[key])) &&
      Array.isArray(report.grantDecisions) &&
      report.grantDecisions.every(
        (application) =>
          record(application) &&
          typeof application.id === "string" &&
          ["paid", "declined"].includes(application.status) &&
          finite(application.award) &&
          typeof application.reason === "string",
      ) &&
      Array.isArray(report.enforcement) &&
      report.enforcement.every(
        (entry) =>
          record(entry) &&
          topics.includes(entry.topic) &&
          typeof entry.title === "string" &&
          finite(entry.amount) &&
          entry.amount >= 0 &&
          whole(entry.dueWeek, 1, 12),
      ),
  );
}

export function validateSave(value) {
  if (!validateCoreSave(value) || !validateSimulation(value.simulation))
    return false;
  if (
    value.simulation?.employees > 0 &&
    value.compliance?.workforceSince == null
  )
    return false;
  const hasGovernment = [
    "countryRulesVersion",
    "countryId",
    "taxes",
    "compliance",
    "grants",
  ].some((key) => Object.hasOwn(value, key));
  return !hasGovernment || validateGovernmentSave(value);
}

/** Return an independent migrated state, or null for a corrupt/unknown save.
 * Keep the existing localStorage key and version:1 envelope. Classic games gain
 * prospective rules only; cash, actions, notes, events and old ledgers survive.
 */
export function migrateSave(value) {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (!validateSave(value)) return null;
  const saved = JSON.parse(JSON.stringify(value));
  if (saved.simulation === undefined)
    saved.simulation = createSimulation(saved.ventureId, saved.week);
  if (saved.countryRulesVersion === COUNTRY_RULES_VERSION) return saved;
  const additions = governmentState("us", saved.week, true);
  if (saved.launched) {
    additions.compliance.launch.completedWeek =
      saved.log.find((entry) => entry.actionId === "launch")?.week ||
      Math.min(saved.week, MAX_WEEKS);
  }
  if (saved.team > 0)
    additions.compliance.workforceSince = Math.min(saved.week, MAX_WEEKS);
  const extendReport = (report) => ({
    ...governmentReportDefaults(),
    ...report,
    grossSales: report.revenue,
    afterTaxProfit: report.net,
    availableCash: report.cash,
  });
  return {
    ...saved,
    ...additions,
    history: saved.history.map(extendReport),
    lastReport: saved.lastReport ? extendReport(saved.lastReport) : null,
    migration: {
      from: "classic-version-1",
      atWeek: saved.week,
      message:
        "Original cash and progress retained. US teaching rules apply prospectively; existing launch permissions are retained, past tax is not recomputed, and new compliance has a short grace period.",
    },
  };
}

function withGovernment(state) {
  if (state.countryRulesVersion === COUNTRY_RULES_VERSION) return state;
  const migrated = migrateSave(state);
  if (!migrated)
    throw new Error(
      "This save is invalid or uses an unsupported rules version.",
    );
  return migrated;
}

export const conceptChecks = {
  discovery: {
    question:
      "Which interview question produces the strongest evidence about a customer problem?",
    options: [
      "Would you use an app that solves this?",
      "Tell me about the last time this happened. What did you do?",
      "Do you think my idea is exciting?",
    ],
    correct: 1,
    explanation:
      "A specific past experience reveals behavior, context, and existing alternatives. Hypothetical enthusiasm is weaker evidence.",
  },
  validation: {
    question:
      "Your landing page gets 2,000 visits and 20 qualified reservations. What can you conclude?",
    options: [
      "You have achieved product-market fit.",
      "You have a 1% reservation rate to compare against a threshold and investigate.",
      "You should stop all further customer interviews.",
    ],
    correct: 1,
    explanation:
      "An experiment answers a defined question. Reservations are useful evidence, but they do not establish repeat use, retention, or profitability.",
  },
  mvp: {
    question: "What is the most useful definition of an MVP?",
    options: [
      "The cheapest version of every planned feature.",
      "A polished product that serves everyone.",
      "The smallest credible experiment that tests a meaningful business assumption.",
    ],
    correct: 2,
    explanation:
      "The goal is validated learning. A manual service or prototype can be the right MVP if it tests the important assumption.",
  },
  economics: {
    question:
      "At $24 per week, $10 variable cost, and $500 fixed weekly cost, how many customers cover operating costs?",
    options: ["21 customers", "36 customers", "50 customers"],
    correct: 1,
    explanation:
      "Each customer contributes $14. $500 ÷ $14 = 35.71, so you need 36 whole customers. Experiment spend, tax, and financing are outside this simplified calculation.",
  },
  growth: {
    question:
      "You spend $600 acquiring 20 new customers. What is the acquisition cost per customer?",
    options: ["$30", "$600", "$12,000"],
    correct: 0,
    explanation:
      "$600 ÷ 20 = $30 per new customer. Use matching periods and include relevant acquisition costs; retention determines whether that spending can pay back.",
  },
  team: {
    question: "A new hire costs $400 per week. What changes immediately?",
    options: [
      "Only this week’s expense.",
      "Your fixed cost and operating break-even level increase.",
      "Your revenue is guaranteed to increase.",
    ],
    correct: 1,
    explanation:
      "Capacity may improve, but the cost is recurring. Revenue depends on demand, execution, and whether the role solves a real bottleneck.",
  },
  funding: {
    question:
      "You own 80%. New investors receive 15% of the company after the round. What is your stake?",
    options: ["65%", "68%", "80%"],
    correct: 1,
    explanation:
      "Existing shares are diluted proportionally: 80% × 85% = 68%. New financing is cash, not operating revenue.",
  },
  responsibility: {
    question:
      "A cash-generating shortcut violates a promise made to customers. What should the decision include?",
    options: [
      "Only the immediate cash gain.",
      "Cash, customer harm, trust, obligations, and longer-term consequences.",
      "Whether a competitor does it too.",
    ],
    correct: 1,
    explanation:
      "A durable business accounts for effects on stakeholders and applicable obligations. A spreadsheet alone does not measure every consequence.",
  },
};
