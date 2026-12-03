// Official facts are deliberately separate from the fictional USD rules below.
// Sources were fetched and their relevant text checked on 2026-12-03. They are
// reading material, not a claim that a player qualifies for a real programme.
const reference = (id, title, url) => ({
  id,
  title,
  url,
  verifiedOn: "2026-12-03",
  authority: "Primary government source",
});
const fact = (title, detail, ...sourceIds) => ({ title, detail, sourceIds });

export const COUNTRY_MODEL = {
  currency: "USD",
  label: "Fictional USD teaching company",
  assumptions: [
    "Every venture is a resident limited company. All game money is USD; there is no live currency conversion or conversion of statutory local-currency thresholds.",
    "The company is assumed VAT/GST registered from the start where applicable. Posted customer prices include VAT/GST; supplier unit costs exclude recoverable input tax. Only direct delivery inputs earn modeled input credits.",
    "Food is modeled as unprepared produce: UK 0%, Germany 7%, Türkiye 1%, Singapore 9%. Other ventures use the standard rate. Real classification, mixed supplies, registration thresholds, exemptions, and invoice rules require separate analysis.",
    "Income tax accrues on cumulative simulated taxable income after experiments and company grants. Losses offset later game profits; previously paid tax is carried as a credit, never instantly refunded. Fines are not deductible in this model.",
    "Weeks 4, 8, and 12 are fictional tax settlement checkpoints. Weekly reserves and these checkpoints are not statutory weekly, quarterly, or annual filing dates. UK and Singapore income tax is settled only at the final teaching checkpoint.",
    "Grant amounts, criteria, review delays, matching percentages, approval rules, compliance costs, inspection dates, and penalties below are invented game rules. An award is conditional company income, distinct from sales and equity financing.",
    "The simulation omits payroll withholding, social contributions, personal tax, customs, cross-border tax, tax depreciation, complex loss rules, grant-specific tax exemptions, and many legal exceptions. Hiring still creates modeled employment obligations and enforcement costs.",
  ],
};

const scenario = (
  incomeTaxRate,
  indirectTaxRate,
  foodTaxRate,
  incomePaymentWeeks,
  innovationAward,
  greenAward,
  reviewWeeks,
  penalty,
) => ({
  incomeTaxRate,
  indirectTaxRate,
  foodTaxRate,
  incomePaymentWeeks,
  indirectPaymentWeeks: [4, 8, 12],
  innovationAward,
  greenAward,
  reviewWeeks,
  publicShare: 0.5,
  minimumFit: 30,
  minimumQuality: 25,
  evidenceRequired: 2,
  penalties: { launch: penalty, privacy: penalty, employment: penalty },
});

export const countries = [
  {
    id: "us",
    name: "United States",
    code: "US",
    flag: "🇺🇸",
    city: "Austin",
    localCurrency: "USD",
    tagline: "A large market, with federal and state layers to navigate.",
    taxLabel: "Federal C-corporation scenario",
    scenario: scenario(0.21, 0, 0, [4, 8, 12], 3200, 2400, 2, 350),
    officialFacts: [
      fact(
        "Corporate income tax",
        "Form 1120 instructions apply a 21% federal corporate income tax rate. This is a C-corporation example; pass-through entities and state/local taxes have different rules.",
        "us-cit",
      ),
      fact(
        "Payment timing",
        "Corporations generally make estimated tax payments if they expect tax of $500 or more. Estimated installments and annual returns are separate obligations; there is no general weekly corporation-tax bill.",
        "us-timing",
      ),
      fact(
        "Conditional public support",
        "The SBA does not provide general grants for starting or expanding a business. Its grants page describes limited purposes, including research/development support through SBIR/STTR and other eligible recipients.",
        "us-grants",
      ),
      fact(
        "Launch and food",
        "Food businesses can face federal, state, and local requirements. FDA facility-registration requirements have important exemptions; permits depend on the product and facility.",
        "us-food",
      ),
      fact(
        "Customer and worker duties",
        "FTC privacy/security guidance concerns protecting customer information and honoring representations. The FLSA covers minimum wages, overtime, recordkeeping, and other protections for covered workers; classification matters.",
        "us-privacy",
        "us-employment",
      ),
    ],
    lawTopics: {
      launch:
        "Check local business permits; for produce, review food handling, labeling, traceability, and facility-registration applicability.",
      privacy:
        "Document truthful subscription terms, cancellation and refund practices, customer notices, and data-security controls; check applicable state privacy law.",
      employment:
        "Review employee versus contractor classification, written responsibilities, wage/overtime coverage, and payroll registration before growing the team.",
    },
    references: [
      reference(
        "us-cit",
        "IRS: Form 1120 instructions",
        "https://www.irs.gov/instructions/i1120",
      ),
      reference(
        "us-timing",
        "IRS: Estimated taxes",
        "https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes",
      ),
      reference(
        "us-grants",
        "SBA: Grants for small businesses",
        "https://www.sba.gov/loans/additional-funding-opportunities/grants/",
      ),
      reference(
        "us-food",
        "FDA: How to start a food business",
        "https://www.fda.gov/food/food-industry/how-start-food-business",
      ),
      reference(
        "us-privacy",
        "FTC: Privacy and security",
        "https://www.ftc.gov/business-guidance/privacy-security",
      ),
      reference(
        "us-employment",
        "DOL: Wages and the FLSA",
        "https://www.dol.gov/agencies/whd/flsa",
      ),
    ],
  },
  {
    id: "uk",
    name: "United Kingdom",
    code: "GB",
    flag: "🇬🇧",
    city: "Manchester",
    localCurrency: "GBP",
    tagline: "Build trust, manage VAT, and plan beyond the tax bill.",
    taxLabel: "Small-profits company scenario",
    scenario: scenario(0.19, 0.2, 0, [12], 3600, 2600, 2, 400),
    officialFacts: [
      fact(
        "Corporate income tax",
        "The small-profits rate is 19% and the main rate is 25%, with marginal relief between the applicable limits. Published £50,000/£250,000 limits can be reduced for associated companies and short periods. The game fixes its illustrative rate at 19%; it does not compare USD to GBP thresholds.",
        "uk-cit",
      ),
      fact(
        "Payment timing",
        "For taxable profits up to £1.5 million, corporation tax is normally due nine months and one day after the accounting period ends. Larger-company installment rules differ.",
        "uk-timing",
      ),
      fact(
        "VAT",
        "The standard VAT rate is 20%. Most food is zero-rated, while other goods/services can be reduced-rated or exempt. Registration and product classification are separate questions.",
        "uk-vat",
      ),
      fact(
        "Launch and food",
        "Food businesses generally must register with the local authority at least 28 days before trading. The game's paperwork action is an abstraction of advance planning, not a substitute for that real lead time.",
        "uk-food",
      ),
      fact(
        "Public support and obligations",
        "UK-based businesses/research organisations may compete for innovation funding. Eligibility and award terms vary. Businesses also have data-protection duties and employer responsibilities such as checking work rights and registering as an employer.",
        "uk-grants",
        "uk-privacy",
        "uk-employment",
      ),
    ],
    lawTopics: {
      launch:
        "Plan local food-business registration at least 28 days before trading, food-safety procedures, allergen/label duties, and suitable business registration.",
      privacy:
        "Review UK GDPR/data protection, the information given to customers, lawful processing, clear subscription terms, and consumer cancellation/refund rights.",
      employment:
        "Check employment status and right to work, written employment terms, PAYE, workplace pensions, and wage obligations.",
    },
    references: [
      reference(
        "uk-cit",
        "HMRC: Corporation tax rates and allowances",
        "https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax",
      ),
      reference(
        "uk-timing",
        "HMRC: Pay your corporation tax bill",
        "https://www.gov.uk/pay-corporation-tax",
      ),
      reference("uk-vat", "GOV.UK: VAT rates", "https://www.gov.uk/vat-rates"),
      reference(
        "uk-food",
        "GOV.UK: Food business registration",
        "https://www.gov.uk/guidance/food-business-registration",
      ),
      reference(
        "uk-grants",
        "GOV.UK: Apply for innovation funding",
        "https://www.gov.uk/apply-funding-innovation",
      ),
      reference(
        "uk-privacy",
        "GOV.UK: Data protection and your business",
        "https://www.gov.uk/data-protection-your-business",
      ),
      reference(
        "uk-employment",
        "GOV.UK: Get ready to employ someone",
        "https://www.gov.uk/get-ready-to-employ-someone",
      ),
    ],
  },
  {
    id: "de",
    name: "Germany",
    code: "DE",
    flag: "🇩🇪",
    city: "Berlin",
    localCurrency: "EUR",
    tagline:
      "Prepare the operating file; municipal and national rules both matter.",
    taxLabel: "Illustrative combined company tax",
    scenario: scenario(0.3, 0.19, 0.07, [4, 8, 12], 4000, 3000, 3, 500),
    officialFacts: [
      fact(
        "Corporate income tax",
        "KStG §23 sets corporate income tax at 15% through 2027 and legislates subsequent reductions. Solidarity surcharge and municipal trade tax are additional. The game's 30% combined rate is an illustrative assumption, not one German statutory rate.",
        "de-cit",
        "de-guide",
      ),
      fact(
        "VAT and timing",
        "UStG §12 specifies a 19% standard rate and a 7% reduced rate for qualifying supplies. Corporate/trade-tax advance payments and annual assessments differ from VAT return periods; the game's four-week checkpoints are fictional.",
        "de-vat",
        "de-guide",
      ),
      fact(
        "Conditional public support",
        "EXIST supports specified science/research-linked founding projects, including pre-start-up support. A connection to a university or research institution and the applicable programme conditions matter; an ordinary startup is not automatically entitled to funding.",
        "de-grants",
      ),
      fact(
        "Launch",
        "GewO §14 requires notification of covered trade activity. Food-hygiene rules and the product/facility's specific requirements must also be checked.",
        "de-business",
        "de-food",
      ),
      fact(
        "Customer and worker duties",
        "Data processing must account for GDPR and applicable German data-protection law. Nachweisgesetz §2 addresses documenting essential employment terms; a contractor label alone does not settle status.",
        "de-privacy",
        "de-employment",
      ),
    ],
    lawTopics: {
      launch:
        "Review Gewerbeanmeldung/trade registration, local food-business notification, hygiene procedures, packaging and product-label obligations.",
      privacy:
        "Prepare lawful data processing, GDPR transparency and retention controls, supplier processing agreements, and clear consumer/withdrawal information.",
      employment:
        "Document essential employment terms, review employment status, working time, wage duties, and social-insurance/payroll registration.",
    },
    references: [
      reference(
        "de-cit",
        "Federal law: KStG §23 corporate tax rate",
        "https://www.gesetze-im-internet.de/kstg_1977/__23.html",
      ),
      reference(
        "de-guide",
        "Germany Trade & Invest: Corporate taxation",
        "https://www.gtai.de/en/invest/investment-guide/corporate-taxation-in-germany",
      ),
      reference(
        "de-vat",
        "Federal law: UStG §12 VAT rates",
        "https://www.gesetze-im-internet.de/ustg_1980/__12.html",
      ),
      reference(
        "de-grants",
        "Federal EXIST business startup grant",
        "https://exist.de/programm/gruendungsstipendium/",
      ),
      reference(
        "de-business",
        "Federal law: GewO §14 trade notification",
        "https://www.gesetze-im-internet.de/gewo/__14.html",
      ),
      reference(
        "de-food",
        "Federal law: Food hygiene regulation",
        "https://www.gesetze-im-internet.de/lmhv_2007/",
      ),
      reference(
        "de-privacy",
        "Federal law: Data Protection Act",
        "https://www.gesetze-im-internet.de/bdsg_2018/",
      ),
      reference(
        "de-employment",
        "Federal law: Nachweisgesetz §2",
        "https://www.gesetze-im-internet.de/nachwg/__2.html",
      ),
    ],
  },
  {
    id: "sg",
    name: "Singapore",
    code: "SG",
    flag: "🇸🇬",
    city: "Singapore",
    localCurrency: "SGD",
    tagline:
      "Build capability while checking ownership and support conditions.",
    taxLabel: "Headline company-rate scenario",
    scenario: scenario(0.17, 0.09, 0.09, [12], 3000, 2200, 2, 450),
    officialFacts: [
      fact(
        "Corporate income tax",
        "The headline corporate income tax rate is 17%. IRAS also describes startup/partial exemptions and year-specific rebates; the game omits these conditional reliefs and does not imply that every dollar of real startup profit is taxed at 17%.",
        "sg-cit",
      ),
      fact(
        "GST and payment",
        "GST increased to 9% from 1 January 2024. Income-tax assessments/payment notices and GST return/payment obligations have their own timing. The game's reserve is not a real weekly tax collection requirement.",
        "sg-gst",
        "sg-payment",
      ),
      fact(
        "Conditional public support",
        "Enterprise Development Grant applications have Singapore registration/operation, local-equity, financial-readiness, project and assessment conditions. Support is not automatic and applicants must check when projects may commence and when claims are paid.",
        "sg-grants",
      ),
      fact(
        "Launch and food",
        "SFA identifies food-retail activities needing a licence or permit. Requirements depend on the actual activity; not every food-related business has the same licence.",
        "sg-food",
      ),
      fact(
        "Customer and worker duties",
        "The PDPA governs personal data obligations. The Employment Act sets basic employment terms/conditions for covered employees, with scope and exclusions that require checking.",
        "sg-privacy",
        "sg-employment",
      ),
    ],
    lawTopics: {
      launch:
        "Review ACRA/business registration, the SFA licence category, safe handling, supplier traceability, and relevant product labeling.",
      privacy:
        "Review PDPA notification/consent or applicable exceptions, purpose limitation, protection/retention, a data-protection contact, and transparent consumer terms.",
      employment:
        "Review Employment Act coverage, written key employment terms, employee/contractor status, CPF applicability, and work-pass requirements.",
    },
    references: [
      reference(
        "sg-cit",
        "IRAS: Corporate income tax rate and exemptions",
        "https://www.iras.gov.sg/taxes/corporate-income-tax/basics-of-corporate-income-tax/corporate-income-tax-rate-rebates-and-tax-exemption-schemes",
      ),
      reference(
        "sg-gst",
        "IRAS: Current GST rates",
        "https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/basics-of-gst/current-gst-rates",
      ),
      reference(
        "sg-payment",
        "IRAS: Payments",
        "https://www.iras.gov.sg/quick-links/payments",
      ),
      reference(
        "sg-grants",
        "Enterprise Singapore: Enterprise Development Grant",
        "https://www.enterprisesg.gov.sg/financial-support/enterprise-development-grant",
      ),
      reference(
        "sg-food",
        "SFA: Food-retail licence and permit requirements",
        "https://www.sfa.gov.sg/food-retail/licence-permit/businesses-that-need-licence-permit-for-food-retail",
      ),
      reference(
        "sg-privacy",
        "Attorney-General's Chambers: Personal Data Protection Act",
        "https://sso.agc.gov.sg/Act/PDPA2012",
      ),
      reference(
        "sg-employment",
        "MOM: About the Employment Act",
        "https://www.mom.gov.sg/employment-practices/employment-act",
      ),
    ],
  },
  {
    id: "tr",
    name: "Türkiye",
    code: "TR",
    flag: "🇹🇷",
    city: "İstanbul",
    localCurrency: "TRY",
    tagline:
      "Turn a strong local opportunity into a documented, compliant venture.",
    taxLabel: "General company-rate scenario",
    scenario: scenario(0.25, 0.2, 0.01, [4, 8, 12], 2800, 2000, 3, 300),
    officialFacts: [
      fact(
        "Company tax and VAT",
        "The official Investment Office guide describes 25% general corporate income tax, special rates for certain sectors, and VAT bands of 1%, 10%, and 20%. Its tax tables include dated examples. The game fixes a 25%/20% teaching case; actual-year legislation, reduced-rate eligibility, and product classifications must be checked separately.",
        "tr-tax",
      ),
      fact(
        "Tax timing",
        "Corporate income tax, advance/provisional payments and VAT returns are distinct obligations. No week in this game represents an actual Turkish statutory filing date; local-currency thresholds and inflation adjustments are not converted to USD.",
        "tr-tax",
      ),
      fact(
        "Conditional public support",
        "KOSGEB's entrepreneur-support programme specifies business age, entrepreneur/business eligibility, sectors and different support components. Some support is repayable. A grant or repayable award must not be assumed available to every founder or treated as customer sales.",
        "tr-grants",
      ),
      fact(
        "Launch and food",
        "The Agriculture and Forestry Ministry distinguishes food-business registration and approval procedures. The applicable route depends on the operation; a company registration alone does not establish food-law compliance.",
        "tr-food",
      ),
      fact(
        "Customer and worker duties",
        "Law 6698 governs personal-data processing and duties to individuals; lawful conditions and exceptions matter. Labour Law 4857 governs employment relationships within its scope, with additional social-insurance and other obligations to check.",
        "tr-privacy",
        "tr-employment",
      ),
    ],
    lawTopics: {
      launch:
        "Review company/tax registration, municipal workplace permissions, food-business registration versus approval, handling, traceability, and labeling.",
      privacy:
        "Review KVKK lawful processing and disclosure duties, security, retention and transfer conditions, plus distance-sale/subscription and consumer information.",
      employment:
        "Review written terms and worker status under Labour Law 4857, working-time/wage duties, and SGK/payroll registration.",
    },
    references: [
      reference(
        "tr-tax",
        "Investment Office: Tax guide",
        "https://www.invest.gov.tr/en/investmentguide/pages/tax-guide.aspx",
      ),
      reference(
        "tr-grants",
        "KOSGEB: Entrepreneur support programme",
        "https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/1231/girisimci-destek-programi",
      ),
      reference(
        "tr-food",
        "Ministry: Food-business registration and approval",
        "https://www.tarimorman.gov.tr/GKGM/Menu/66/Gida-Isletmelerinin-Kayit-Ve-Onay-Islemleri",
      ),
      reference(
        "tr-privacy",
        "Official legislation: Personal Data Protection Law 6698",
        "https://www.mevzuat.gov.tr/mevzuatmetin/1.5.6698.pdf",
      ),
      reference(
        "tr-employment",
        "Official legislation: Labour Law 4857",
        "https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4857.pdf",
      ),
    ],
  },
];

export function getCountry(state) {
  const id = typeof state === "string" ? state : state?.countryId;
  return countries.find((country) => country.id === id) || countries[0];
}

export function indirectRate(state) {
  const rules = getCountry(state).scenario;
  return state.ventureId === "morrow"
    ? rules.foodTaxRate
    : rules.indirectTaxRate;
}

export function countryReadiness(state) {
  const country = getCountry(state);
  const files = state.compliance || {};
  const grace = files.graceUntilWeek || 0;
  const workforceSince =
    files.workforceSince ?? (state.team > 0 ? state.week : null);
  const definitions = [
    [
      "launch",
      state.ventureId === "morrow"
        ? "Launch & food-safety file"
        : "Launch & product-safety file",
      true,
      3,
    ],
    ["privacy", "Privacy & consumer contracts", true, Math.max(3, grace)],
    [
      "employment",
      "Worker classification & employment",
      state.team > 0 || (state.simulation?.employees || 0) > 0,
      Math.max((workforceSince ?? state.week) + 1, grace),
    ],
  ];
  const obligations = definitions.map(([id, title, required, dueWeek]) => {
    const completedWeek = files[id]?.completedWeek ?? null;
    const breach = (files.breaches || []).find(
      (entry) => entry.topic === id && entry.status === "open",
    );
    const deadline = breach ? breach.dueWeek : dueWeek;
    const active = id !== "launch" || state.launched;
    const overdue =
      required && active && (!completedWeek || breach) && state.week > deadline;
    return {
      id,
      title,
      required,
      dueWeek: deadline,
      completedWeek,
      status: !required
        ? "not-required"
        : completedWeek && !breach
          ? "complete"
          : overdue
            ? "overdue"
            : "due",
      overdue,
      topics: country.lawTopics[id],
      penaltyPerWeek: country.scenario.penalties[id],
      simulated: true,
    };
  });
  const required = obligations.filter((item) => item.required);
  const completed = required.filter(
    (item) => item.status === "complete",
  ).length;
  return {
    countryId: country.id,
    score: Math.round((completed / required.length) * 100),
    canLaunch: !!files.launch?.completedWeek,
    ready: required.every((item) => item.status === "complete"),
    obligations,
    overdue: obligations.filter((item) => item.overdue),
    nextDeadline:
      required
        .filter((item) => item.status !== "complete")
        .sort((a, b) => a.dueWeek - b.dueWeek)[0]?.dueWeek ?? null,
  };
}

export function taxReserve(state) {
  const taxes = state.taxes;
  if (!taxes) return 0;
  return (
    Math.round(
      (Math.max(0, taxes.incomeAccrued - taxes.incomePaid) +
        Math.max(0, taxes.indirectBalance)) *
        100,
    ) / 100
  );
}

export function availableCash(state) {
  return Math.round((state.cash - taxReserve(state)) * 100) / 100;
}

export function governmentSummary(state) {
  const country = getCountry(state);
  const readiness = countryReadiness(state);
  return {
    country,
    currency: "USD",
    model: COUNTRY_MODEL,
    readiness,
    availableCash: availableCash(state),
    taxReserve: taxReserve(state),
    taxes: {
      ...state.taxes,
      incomeTaxRate: country.scenario.incomeTaxRate,
      indirectTaxRate: indirectRate(state),
      incomePayable: Math.max(
        0,
        (state.taxes?.incomeAccrued || 0) - (state.taxes?.incomePaid || 0),
      ),
      incomeCredit: Math.max(
        0,
        (state.taxes?.incomePaid || 0) - (state.taxes?.incomeAccrued || 0),
      ),
      nextIncomePaymentWeek:
        country.scenario.incomePaymentWeeks.find(
          (week) => week >= state.week,
        ) ?? null,
      nextIndirectPaymentWeek:
        country.scenario.indirectPaymentWeeks.find(
          (week) => week >= state.week,
        ) ?? null,
    },
    grants: state.grants?.applications || [],
    totalGrantIncome: state.grants?.totalReceived || 0,
    penaltiesToDate: state.compliance?.penaltiesPaid || 0,
    warnings: readiness.overdue.map(
      (item) =>
        `${item.title}: ${item.penaltyPerWeek} USD simulated weekly enforcement cost until resolved.`,
    ),
  };
}
