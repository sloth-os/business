import test from "node:test";
import assert from "node:assert/strict";
import {
  initialState as createInitialState,
  countries,
  getCountry,
  countryReadiness,
  governmentSummary,
  indirectRate,
  netPrice,
  contribution,
  breakEven,
  taxReserve,
  availableCash,
  actions,
  actionAvailability,
  optionAvailability,
  performAction,
  projectWeek,
  endWeek,
  getEvent,
  resolveEvent,
  grantProgram,
  validateSave,
  migrateSave,
  COUNTRY_RULES_VERSION,
  MAX_WEEKS,
  ACTIONS_PER_WEEK,
} from "../src/engine.js";

const initialState = (...args) => ({
  ...createInitialState(...args),
  simulation: null,
});

const clone = (value) => JSON.parse(JSON.stringify(value));
const cents = (amount) => Math.round(amount * 100);
const equalMoney = (actual, expected, why = "amount") => {
  assert.ok(Number.isFinite(actual), `${why} is finite`);
  assert.equal(cents(actual), cents(expected), why);
};
const act = (state, action, option) =>
  performAction(state, action, option).state;
const freeze = (object) => {
  if (object && typeof object === "object" && !Object.isFrozen(object)) {
    Object.values(object).forEach(freeze);
    Object.freeze(object);
  }
  return object;
};
const respond = (state, option) =>
  state.pendingEvent
    ? resolveEvent(state, option || getEvent(state).options[0].id).state
    : state;
const close = (state) => endWeek(respond(state)).state;

function cashReconciles(state) {
  equalMoney(
    state.cash,
    state.history[0].cash +
      state.history
        .slice(1)
        .reduce((sum, report) => sum + report.net + report.financing, 0) -
      state.spend +
      state.weeklyFunding,
    "cumulative bank cash",
  );
  equalMoney(
    availableCash(state),
    state.cash - taxReserve(state),
    "available cash excludes liabilities exactly once",
  );
}

function reportReconciles(state, report) {
  equalMoney(
    report.grossSales,
    report.revenue + report.indirectTaxCollected,
    "customer bill splits into revenue and VAT/GST",
  );
  equalMoney(
    report.profit,
    report.revenue - report.variableCosts - report.fixedCosts,
    "operating profit excludes grant income and financing",
  );
  equalMoney(
    report.expenses,
    report.variableCosts +
      report.fixedCosts +
      report.experiments +
      report.penalties +
      report.incomeTaxPaid,
    "expenses include income-tax cash payments and fines, but not pass-through VAT",
  );
  equalMoney(
    report.net,
    report.revenue +
      report.grantIncome -
      report.expenses +
      report.indirectTaxCollected -
      report.indirectTaxCredits -
      report.indirectTaxPaid,
    "net cash before financing",
  );
  equalMoney(
    report.cash,
    state.cash + report.net + state.spend,
    "open-week spend and financing are not applied again",
  );
  equalMoney(
    report.cash,
    state.history.at(-1).cash + report.net + report.financing,
    "cash reconciles to last close",
  );
  equalMoney(
    report.taxPaid,
    report.incomeTaxPaid + report.indirectTaxPaid,
    "tax payments are explicit",
  );
  equalMoney(
    report.afterTaxProfit,
    report.profit -
      report.experiments +
      report.grantIncome -
      report.penalties -
      report.tax,
    "profit uses tax accrual, not the payment schedule",
  );
  equalMoney(
    report.availableCash,
    report.cash - report.taxReserve,
    "free closing cash",
  );
}

// A deliberately strong operating company isolates country math from discovery.
// Legal files are complete, and raw demand comfortably exceeds 160 capacity.
function operating(countryId = "us", ventureId = "taskbird") {
  const state = initialState(ventureId, "Ledger laboratory", countryId);
  return {
    ...state,
    launched: true,
    fit: 100,
    quality: 100,
    trust: 100,
    awareness: 200,
    leads: 10000,
    compliance: {
      ...state.compliance,
      launch: { completedWeek: 1 },
      privacy: { completedWeek: 1 },
      employment: { completedWeek: 1 },
    },
  };
}

function grantReady(countryId = "us", ventureId = "morrow") {
  let state = initialState(ventureId, undefined, countryId);
  state = act(state, "compliance", "launch");
  state = act(state, "prototype", "lean");
  state = close(state);
  state = act(state, "interview", "observe");
  state = act(state, "experiment", "concierge");
  state = close(state);
  state = respond(state);
  state = act(state, "compliance", "privacy");
  state = act(state, "launch", "small");
  return close(state);
}

test("five researched profiles separate official facts from fictional USD mechanics", () => {
  assert.deepEqual(
    countries.map((country) => country.id),
    ["us", "uk", "de", "sg", "tr"],
  );
  for (const country of countries) {
    const state = initialState("morrow", "  New company  ", country.id);
    assert.equal(getCountry(state), country);
    assert.equal(state.name, "New company");
    assert.equal(state.countryRulesVersion, COUNTRY_RULES_VERSION);
    assert.equal(state.cash, 25000);
    assert.ok(validateSave(clone(state)));
    const summary = governmentSummary(state);
    assert.equal(summary.currency, "USD");
    assert.match(
      summary.model.assumptions.join(" "),
      /no live currency conversion/,
    );
    assert.match(summary.model.assumptions.join(" "), /not statutory/);
    assert.match(summary.model.assumptions.join(" "), /invented game rules/);
    assert.ok(country.officialFacts.length >= 5);
    assert.ok(country.references.length >= 5);
    for (const fact of country.officialFacts) {
      assert.ok(fact.sourceIds.length);
      for (const sourceId of fact.sourceIds)
        assert.ok(
          country.references.some((source) => source.id === sourceId),
          sourceId,
        );
    }
    for (const source of country.references) {
      assert.equal(new URL(source.url).protocol, "https:");
      assert.equal(source.verifiedOn, "2026-12-03");
    }
    for (const topic of ["launch", "privacy", "employment"])
      assert.ok(country.lawTopics[topic].length > 50);
  }
  assert.equal(getCountry("unknown").id, "us");
  const a = initialState();
  const b = initialState();
  a.compliance.breaches.push({});
  a.grants.costRecords.push({});
  assert.deepEqual(b.compliance.breaches, []);
  assert.deepEqual(b.grants.costRecords, []);
});

test("headline corporation rates, reduced food assumptions and VAT-inclusive contribution are explicit", () => {
  const expected = {
    us: [0.21, 0, 0],
    uk: [0.19, 0.2, 0],
    de: [0.3, 0.19, 0.07],
    sg: [0.17, 0.09, 0.09],
    tr: [0.25, 0.2, 0.01],
  };
  for (const [id, [corporate, standard, food]] of Object.entries(expected)) {
    const software = initialState("taskbird", undefined, id);
    const produce = initialState("morrow", undefined, id);
    equalMoney(getCountry(software).scenario.incomeTaxRate, corporate);
    equalMoney(indirectRate(software), standard);
    equalMoney(indirectRate(produce), food);
    equalMoney(netPrice(software), software.price / (1 + standard));
    equalMoney(contribution(software), netPrice(software) - 2);
  }
  assert.equal(breakEven(initialState("taskbird", undefined, "us")), 50);
  assert.equal(breakEven(initialState("taskbird", undefined, "uk")), 63);
});

test("weekly income-tax accrual reserves cash without taking a second cash payment", () => {
  const before = freeze(operating());
  const report = projectWeek(before);
  assert.equal(report.customers, 160);
  equalMoney(report.revenue, 1920);
  equalMoney(report.profit, 1100);
  equalMoney(report.tax, 231);
  equalMoney(report.incomeTaxPaid, 0);
  equalMoney(report.taxReserve, 231);
  equalMoney(report.net, 1100);
  equalMoney(report.cash, 26100);
  equalMoney(report.availableCash, 25869);
  equalMoney(report.afterTaxProfit, 869);
  reportReconciles(before, report);
  const state = endWeek(before).state;
  equalMoney(taxReserve(state), 231);
  cashReconciles(state);
  assert.ok(validateSave(clone(state)));
});

test("US checkpoint pays accumulated tax once, releases its reserve and leaves accrual profit unchanged", () => {
  let state = operating();
  for (let week = 1; week <= 4; week++) {
    if (state.pendingEvent) state = resolveEvent(state, "confidence").state;
    const report = projectWeek(state);
    reportReconciles(state, report);
    state = endWeek(state).state;
  }
  equalMoney(state.taxes.incomeAccrued, 924);
  equalMoney(state.taxes.incomePaid, 924);
  equalMoney(state.lastReport.incomeTaxPaid, 924);
  equalMoney(state.lastReport.tax, 231);
  equalMoney(state.lastReport.net, 176);
  equalMoney(state.lastReport.afterTaxProfit, 869);
  equalMoney(state.cash, 28476);
  equalMoney(taxReserve(state), 0);
  cashReconciles(state);
});

test("UK VAT is collected for the authority, recovered on direct inputs and paid separately from sales", () => {
  const state = operating("uk");
  const report = projectWeek(state);
  equalMoney(report.grossSales, 1920);
  equalMoney(report.indirectTaxCollected, 320);
  equalMoney(report.revenue, 1600);
  equalMoney(report.variableCosts, 320);
  equalMoney(report.indirectTaxCredits, 64);
  equalMoney(report.profit, 780);
  equalMoney(report.tax, 148.2);
  equalMoney(report.taxReserve, 404.2);
  equalMoney(report.net, 1036);
  equalMoney(report.afterTaxProfit, 631.8);
  reportReconciles(state, report);
  let next = endWeek(state).state;
  for (let week = 2; week <= 4; week++) {
    if (next.pendingEvent) next = resolveEvent(next, "confidence").state;
    next = endWeek(next).state;
  }
  equalMoney(next.lastReport.indirectTaxPaid, 1024);
  equalMoney(next.lastReport.incomeTaxPaid, 0);
  equalMoney(next.taxes.indirectBalance, 0);
  equalMoney(taxReserve(next), 592.8);
  equalMoney(next.cash, 28120);
  cashReconciles(next);
  assert.ok(validateSave(clone(next)));
});

test("startup losses offset later taxable income instead of imposing tax on each positive operating week", () => {
  let state = operating();
  state = act(state, "prototype", "full");
  let report = projectWeek(state);
  equalMoney(report.profit, 1100);
  equalMoney(report.taxableIncomeToDate, -4900);
  equalMoney(report.tax, 0);
  state = endWeek(state).state;
  state = close(state);
  state = resolveEvent(state, "confidence").state;
  for (let week = 3; week <= 5; week++) {
    state = respond(state, "protect");
    report = projectWeek(state);
    equalMoney(report.tax, 0);
    state = endWeek(state).state;
  }
  assert.ok(state.taxes.taxableIncome < 0);
});

test("a later loss reverses accrued income tax without inventing an immediate refund of already paid tax", () => {
  let state = operating();
  for (let week = 1; week <= 4; week++) {
    if (state.pendingEvent) state = resolveEvent(state, "confidence").state;
    state = endWeek(state).state;
  }
  state = resolveEvent(state, "protect").state;
  const bankBeforeExperiment = state.cash;
  state = act(state, "prototype", "full");
  const report = projectWeek(state);
  equalMoney(report.tax, -924);
  equalMoney(report.taxReserve, 0);
  equalMoney(report.taxCredit, 924);
  equalMoney(report.incomeTaxPaid, 0);
  equalMoney(report.cash, bankBeforeExperiment - 6000 + 1100);
  state = endWeek(state).state;
  equalMoney(governmentSummary(state).taxes.incomeCredit, 924);
  equalMoney(state.taxes.incomePaid, 924);
  assert.ok(validateSave(clone(state)));
  cashReconciles(state);
});

test("tax reserves cannot be spent as experiment money or founder-event fees", () => {
  let state = endWeek(operating()).state;
  state = { ...state, cash: 300 };
  assert.ok(state.cash >= 100);
  equalMoney(availableCash(state), 69);
  assert.match(
    optionAvailability(
      state,
      actions.find((action) => action.id === "interview").options[1],
    ),
    /tax reserves/,
  );
  assert.throws(() => act(state, "interview", "broad"), /available cash/);
  assert.throws(
    () => resolveEvent({ ...state, pendingEvent: "polite" }, "commitment"),
    /tax reserves/,
  );
});

test("financing changes bank cash and ownership, never taxable income or grant income", () => {
  const state = { ...operating("uk"), week: 7 };
  const funded = act(state, "funding", "angel");
  const before = projectWeek(state);
  const after = projectWeek(funded);
  equalMoney(after.grantIncome, 0);
  equalMoney(after.financing, 15000);
  equalMoney(after.revenue, before.revenue);
  equalMoney(after.taxableIncome, before.taxableIncome - 600);
  equalMoney(funded.cash, state.cash + 14400);
  assert.equal(funded.equity, 85);
});

test("launch is gated by the activity/safety file and legal work uses the existing two-action budget", () => {
  let state = { ...initialState(), week: 3, quality: 30 };
  assert.equal(countryReadiness(state).canLaunch, false);
  assert.match(
    actionAvailability(
      state,
      actions.find((action) => action.id === "launch"),
    ),
    /compliance file/,
  );
  assert.throws(() => act(state, "launch", "small"), /compliance file/);
  const before = freeze(state);
  state = act(before, "compliance", "launch");
  equalMoney(state.cash, before.cash - 450);
  assert.equal(state.actionsLeft, 1);
  assert.equal(state.compliance.launch.completedWeek, 3);
  assert.equal(countryReadiness(state).canLaunch, true);
  assert.throws(
    () => act(state, "compliance", "privacy"),
    /Completed this week/,
  );
  state = act(state, "launch", "small");
  assert.equal(state.actionsLeft, 0);
  assert.equal(projectWeek(state).salesSuspended, false);
  assert.ok(projectWeek(state).revenue > 0);
  assert.throws(() => act(state, "interview", "broad"), /week is full/);
});

test("privacy deadlines cause real repeated cash costs and trust loss; completing the file stops future enforcement", () => {
  let state = operating("de");
  state = {
    ...state,
    week: 4,
    compliance: { ...state.compliance, privacy: { completedWeek: null } },
  };
  const report = projectWeek(freeze(state));
  assert.equal(report.penalties, 500);
  assert.deepEqual(
    report.enforcement.map((entry) => entry.topic),
    ["privacy"],
  );
  const next = endWeek(state).state;
  assert.equal(next.compliance.penaltiesPaid, 500);
  assert.equal(next.trust, state.trust - 4);
  state = act(respond(next), "compliance", "privacy");
  equalMoney(projectWeek(state).penalties, 0);
  assert.equal(state.compliance.penaltiesPaid, 500);
  assert.throws(
    () =>
      act(
        { ...state, week: 6, weekActions: [], actionsLeft: 2 },
        "compliance",
        "privacy",
      ),
    /already complete/,
  );
});

test("hiring creates an employment deadline; ignoring it lowers capacity and adds country enforcement costs", () => {
  let state = { ...operating("sg"), week: 4 };
  state.compliance.employment.completedWeek = null;
  state = act(state, "team", "contractor");
  let obligation = countryReadiness(state).obligations.find(
    (item) => item.id === "employment",
  );
  assert.equal(state.compliance.workforceSince, 4);
  assert.equal(obligation.required, true);
  assert.equal(obligation.dueWeek, 5);
  assert.equal(obligation.overdue, false);
  const late = { ...state, week: 6, weekActions: [], actionsLeft: 2 };
  const lateReport = projectWeek(late);
  assert.equal(lateReport.penalties, 450);
  assert.equal(lateReport.capacity, 160); // 200 otherwise, then the modeled 20% restriction.
  const prepared = act(late, "compliance", "employment");
  assert.equal(projectWeek(prepared).capacity, 200);
  assert.equal(projectWeek(prepared).penalties, 0);
  obligation = countryReadiness(prepared).obligations.find(
    (item) => item.id === "employment",
  );
  assert.equal(obligation.status, "complete");
  assert.ok(prepared.morale >= late.morale);
});

test("selling data invalidates a previously completed file and creates a remediable recorded breach", () => {
  const state = { ...operating("tr"), week: 5, pendingEvent: "privacy" };
  const after = resolveEvent(freeze(state), "sell").state;
  assert.equal(after.compliance.privacy.completedWeek, null);
  assert.equal(after.compliance.breaches.length, 1);
  assert.equal(after.compliance.breaches[0].dueWeek, 6);
  assert.equal(after.compliance.breaches[0].status, "open");
  equalMoney(after.spend, -4000);
  equalMoney(projectWeek(after).grantIncome, 0);
  equalMoney(projectWeek(after).penalties, 0);
  const late = { ...after, week: 7 };
  equalMoney(projectWeek(late).penalties, 300);
  const repaired = act(late, "compliance", "privacy");
  assert.equal(repaired.compliance.breaches[0].status, "resolved");
  assert.equal(repaired.compliance.breaches[0].resolvedWeek, 7);
  equalMoney(projectWeek(repaired).penalties, 0);
  assert.ok(validateSave(clone(repaired)));
});

test("grant applications enforce evidence, venture fit, country review time and one active claim", () => {
  const empty = { ...initialState(), week: 2 };
  assert.throws(() => act(empty, "grant", "innovation"), /insight/);
  const ready = grantReady();
  const application = act(ready, "grant", "innovation");
  const record = application.grants.applications[0];
  assert.equal(record.status, "pending");
  assert.equal(record.submittedWeek, 4);
  assert.equal(record.decisionWeek, 6);
  assert.equal(record.paidWeek, null);
  equalMoney(record.award, 3200);
  equalMoney(record.requiredMatch, 3200);
  equalMoney(record.requiredProjectSpend, 6400);
  equalMoney(application.cash, ready.cash - 150);
  equalMoney(application.grants.totalReceived, 0);
  equalMoney(projectWeek(application).grantIncome, 0);
  const nextWeek = { ...application, week: 5, actionsLeft: 2, weekActions: [] };
  assert.throws(() => act(nextWeek, "grant", "innovation"), /Already applied/);
  assert.throws(() => act(nextWeek, "grant", "green"), /pending application/);
  assert.throws(
    () => act({ ...ready, week: 11 }, "grant", "innovation"),
    /Not enough weeks/,
  );
  assert.throws(
    () => act(grantReady("us", "taskbird"), "grant", "green"),
    /Morrow or Loop/,
  );
  equalMoney(grantProgram(grantReady("de"), "innovation").reviewWeeks, 3);
  assert.ok(validateSave(clone(application)));
});

for (const country of countries) {
  test(`${country.name}: grant reimburses only new qualifying project costs at its review, with no dilution or sales inflation`, () => {
    let state = grantReady(country.id);
    state = act(state, "grant", "innovation");
    const reviewWeek = state.grants.applications[0].decisionWeek;
    state = act(state, "prototype", "full");
    while (state.week < reviewWeek) {
      const report = projectWeek(state);
      equalMoney(report.grantIncome, 0);
      reportReconciles(state, report);
      state = endWeek(freeze(state)).state;
      state = respond(state);
      if (state.week < reviewWeek)
        state = act(state, "experiment", "concierge");
    }
    // Germany needs 8,000 of total project costs, including 4,000 of own money.
    if (
      state.grants.applications[0].qualifyingSpend <
      state.grants.applications[0].requiredProjectSpend
    )
      state = act(state, "prototype", "lean");
    const savedBefore = clone(state);
    const report = projectWeek(freeze(state));
    assert.deepEqual(state, savedBefore);
    equalMoney(report.grantIncome, country.scenario.innovationAward);
    assert.equal(report.grantDecisions[0].status, "paid");
    assert.equal(report.grantDecisions[0].paidWeek, reviewWeek);
    equalMoney(report.financing, 0);
    equalMoney(report.revenue, report.grossSales - report.indirectTaxCollected);
    equalMoney(
      report.taxableIncome,
      report.profit - report.experiments + report.grantIncome,
    );
    reportReconciles(state, report);
    state = endWeek(state).state;
    assert.equal(state.equity, 100);
    equalMoney(state.grants.totalReceived, country.scenario.innovationAward);
    assert.equal(state.grants.applications[0].status, "paid");
    assert.equal(state.log[0].type, "government");
    assert.ok(validateSave(clone(state)));
    cashReconciles(state);
    state = respond(state);
    equalMoney(projectWeek(state).grantIncome, 0);
    state = endWeek(state).state;
    equalMoney(state.grants.totalReceived, country.scenario.innovationAward);
  });
}

test("a grant is declined when a large pre-application investment is offered as the match", () => {
  let state = grantReady();
  const eligibleBefore = state.grants.eligibleSpend;
  state = act(state, "grant", "innovation");
  while (state.week < 6) state = close(state);
  state = respond(state);
  const report = projectWeek(state);
  equalMoney(report.grantIncome, 0);
  equalMoney(report.grantDecisions[0].qualifyingSpend, 0);
  assert.equal(report.grantDecisions[0].status, "declined");
  assert.match(report.grantDecisions[0].reason, /new project expenditure/);
  assert.ok(eligibleBefore > 0);
  state = endWeek(state).state;
  equalMoney(state.grants.totalReceived, 0);
  assert.ok(validateSave(clone(state)));
});

test("matching costs without legal compliance still do not entitle the company to a grant", () => {
  let state = grantReady();
  state = act(state, "grant", "innovation");
  state = act(state, "prototype", "full");
  state = close(state);
  state = resolveEvent(state, "sell").state;
  state = act(state, "experiment", "concierge");
  state = close(state);
  const report = projectWeek(state);
  assert.ok(report.grantDecisions[0].qualifyingSpend >= 6400);
  assert.equal(report.grantDecisions[0].status, "declined");
  assert.match(report.grantDecisions[0].reason, /compliance/);
  equalMoney(report.grantIncome, 0);
});

test("only a green project's specified cost categories qualify, not marketing or general company spend", () => {
  let state = grantReady("uk", "loop");
  state = act(state, "grant", "green");
  state = act(state, "prototype", "full");
  state = close(state);
  state = respond(state);
  state = act(state, "marketing", "paid");
  state = close(state);
  const report = projectWeek(state);
  equalMoney(report.grantDecisions[0].qualifyingSpend, 0);
  assert.equal(report.grantDecisions[0].status, "declined");
});

function classicSave() {
  let state = initialState("loop", "Old but still here");
  state = act(state, "interview", "focused");
  state = endWeek(state).state;
  state = act(state, "prototype", "lean");
  state = endWeek(state).state;
  state = resolveEvent(state, "commitment").state;
  state = act(state, "compliance", "launch");
  state = act(state, "launch", "small");
  state = endWeek(state).state;
  state = act(state, "team", "cofounder");
  state = endWeek(state).state; // preserve the unresolved privacy moment.
  state.notes = [
    {
      id: "note-1",
      week: 2,
      title: "A hypothesis",
      body: "Never discard this.",
    },
  ];
  state.passedLessons = ["discovery"];
  state.canvas.problem = "A handwritten business hypothesis";
  // Recreate the shape of an actual classic save; historical tax fields did not
  // exist, but its cash and ledger rows must be copied rather than rewritten.
  for (const key of [
    "countryId",
    "countryRulesVersion",
    "taxes",
    "compliance",
    "grants",
  ])
    delete state[key];
  for (const report of [...state.history, state.lastReport]) {
    for (const key of [
      "grossSales",
      "grantIncome",
      "grantDecisions",
      "tax",
      "taxPaid",
      "incomeTaxPaid",
      "indirectTaxCollected",
      "indirectTaxCredits",
      "indirectTaxPaid",
      "indirectTaxBalance",
      "taxReserve",
      "taxCredit",
      "taxableIncome",
      "taxableIncomeToDate",
      "incomeTaxAccruedToDate",
      "incomeTaxPaidToDate",
      "penalties",
      "enforcement",
      "afterTaxProfit",
      "availableCash",
    ])
      delete report[key];
  }
  // Compliance is a new action and would not have appeared in a classic log.
  state.log = state.log.filter((entry) => entry.actionId !== "compliance");
  return clone(state);
}

test("version-1 migration preserves cash, the open week, ownership, saved work, events and every historic amount", () => {
  const classic = freeze(classicSave());
  const migrated = migrateSave(classic);
  assert.ok(migrated);
  assert.equal(migrated.version, 1);
  assert.equal(migrated.countryId, "us");
  assert.equal(migrated.taxes.startedWeek, classic.week);
  equalMoney(migrated.taxes.taxableIncome, 0);
  equalMoney(taxReserve(migrated), 0);
  for (const key of [
    "cash",
    "week",
    "spend",
    "weeklyFunding",
    "equity",
    "actionsLeft",
    "weekActions",
    "notes",
    "passedLessons",
    "canvas",
    "log",
    "pendingEvent",
    "finished",
  ])
    assert.deepEqual(migrated[key], classic[key], key);
  classic.history.forEach((report, index) =>
    Object.keys(report).forEach((key) =>
      assert.deepEqual(
        migrated.history[index][key],
        report[key],
        `${index}/${key}`,
      ),
    ),
  );
  assert.equal(countryReadiness(migrated).canLaunch, true);
  assert.ok(migrated.compliance.graceUntilWeek >= migrated.week);
  assert.ok(validateSave(classic));
  assert.ok(validateSave(clone(migrated)));
  assert.deepEqual(migrateSave(migrated), migrated);
  const resumed = resolveEvent(migrated, "protect").state;
  assert.ok(validateSave(clone(resumed)));
  reportReconciles(resumed, projectWeek(resumed));
  cashReconciles(endWeek(resumed).state);
});

test("migration supports string input, is independent and idempotent, and fails corrupt saves without silently resetting", () => {
  const old = classicSave();
  const next = migrateSave(JSON.stringify(old));
  next.notes[0].body = "New copy";
  assert.notEqual(next.notes[0].body, old.notes[0].body);
  for (const invalid of [
    null,
    "not JSON",
    { ...old, version: 2 },
    { ...old, cash: "25000" },
    { ...old, history: [null] },
    { ...old, countryId: "us" },
  ])
    assert.equal(migrateSave(invalid), null);
  const modern = grantReady("de");
  assert.deepEqual(migrateSave(modern), modern);
});

test("finished classic games stay finished without retroactive tax or grant entries", () => {
  const classic = classicSave();
  const finished = { ...classic, week: 13, finished: true, pendingEvent: null };
  const migrated = migrateSave(finished);
  assert.equal(migrated.finished, true);
  equalMoney(migrated.cash, finished.cash);
  equalMoney(migrated.taxes.incomeAccrued, 0);
  equalMoney(migrated.grants.totalReceived, 0);
  assert.ok(validateSave(migrated));
  assert.throws(() => endWeek(migrated), /complete/);
});

test("corrupt government data, duplicate claims and forged tax liabilities are rejected before loading", () => {
  const state = grantReady();
  const patches = [
    { countryId: "unknown" },
    { countryRulesVersion: 999 },
    { taxes: null },
    { taxes: { ...state.taxes, incomePaid: -1 } },
    { taxes: { ...state.taxes, incomeAccrued: 99999 } },
    { taxes: { ...state.taxes, indirectBalance: 99999 } },
    { compliance: { ...state.compliance, launch: null } },
    { compliance: { ...state.compliance, privacy: { completedWeek: "3" } } },
    { compliance: { ...state.compliance, breaches: [null] } },
    { grants: { ...state.grants, totalReceived: 4000 } },
    { grants: { ...state.grants, applications: [null] } },
    { grants: { ...state.grants, costRecords: [null] } },
    { grants: { ...state.grants, eligibleSpend: -10 } },
    { history: [{ ...state.history[0], tax: "bad" }] },
    { history: [{ ...state.history[0], enforcement: [null] }] },
    { history: [{ ...state.history[0], grantDecisions: [null] }] },
  ];
  for (const patch of patches) {
    assert.equal(
      validateSave({ ...state, ...patch }),
      false,
      JSON.stringify(patch),
    );
    assert.equal(migrateSave({ ...state, ...patch }), null);
  }
});

const seasonPlan = [
  [
    ["compliance", "launch"],
    ["prototype", "lean"],
  ],
  [
    ["interview", "observe"],
    ["experiment", "concierge"],
  ],
  [
    ["compliance", "privacy"],
    ["launch", "small"],
  ],
  [
    ["grant", "innovation"],
    ["prototype", "full"],
  ],
  [
    ["experiment", "concierge"],
    ["team", "systems"],
  ],
  [
    ["prototype", "lean"],
    ["operations", "supplier"],
  ],
  [
    ["funding", "angel"],
    ["marketing", "content"],
  ],
  [
    ["retention", "listen"],
    ["team", "contractor"],
  ],
  [
    ["compliance", "employment"],
    ["marketing", "referral"],
  ],
  [
    ["pricing", "premium"],
    ["operations", "supplier"],
  ],
  [
    ["retention", "listen"],
    ["marketing", "content"],
  ],
  [
    ["operations", "automate"],
    ["marketing", "referral"],
  ],
];

for (const country of countries)
  for (const ventureId of ["morrow", "taskbird", "loop"]) {
    test(`${country.id}/${ventureId}: complete 12-week season reconciles tax, grants, sales, financing and serialized continuation`, () => {
      let state = initialState(ventureId, undefined, country.id);
      while (!state.finished) {
        state = respond(state);
        cashReconciles(state);
        assert.equal(state.actionsLeft, ACTIONS_PER_WEEK);
        for (const [action, option] of seasonPlan[state.week - 1]) {
          state = act(freeze(state), action, option);
          cashReconciles(state);
          assert.ok(
            validateSave(clone(state)),
            `${state.week}: after ${action}/${option}`,
          );
          state = migrateSave(clone(state));
        }
        const before = freeze(state);
        const report = projectWeek(before);
        reportReconciles(before, report);
        assert.deepEqual(endWeek(before), endWeek(clone(before)));
        state = endWeek(before).state;
        cashReconciles(state);
        assert.ok(validateSave(clone(state)), `${state.week}: after close`);
      }
      assert.equal(state.week, MAX_WEEKS + 1);
      assert.equal(state.history.length, MAX_WEEKS + 1);
      assert.equal(state.equity, 85);
      equalMoney(state.funding, 15000);
      equalMoney(state.grants.totalReceived, country.scenario.innovationAward);
      equalMoney(
        state.grants.totalReceived,
        state.history.reduce((sum, report) => sum + report.grantIncome, 0),
      );
      equalMoney(
        state.taxes.incomePaid,
        state.history.reduce((sum, report) => sum + report.incomeTaxPaid, 0),
      );
      equalMoney(
        state.taxes.indirectPaid,
        state.history.reduce((sum, report) => sum + report.indirectTaxPaid, 0),
      );
      equalMoney(
        state.taxes.indirectBalance,
        state.taxes.indirectCollected -
          state.taxes.indirectCredits -
          state.taxes.indirectPaid,
      );
      equalMoney(state.compliance.penaltiesPaid, 0);
      assert.ok(state.cash > 0);
      assert.equal(countryReadiness(state).ready, true);
    });
  }
