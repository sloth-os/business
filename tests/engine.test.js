import test from "node:test";
import assert from "node:assert/strict";
import {
  ACTIONS_PER_WEEK,
  MAX_WEEKS,
  actions,
  events,
  ventures,
  initialState as createInitialState,
  unitCost,
  contribution,
  fixedCost,
  breakEven,
  runway,
  actionAvailability,
  performAction,
  projectWeek,
  endWeek,
  getEvent,
  resolveEvent,
  validateSave,
  milestones,
  assessment,
} from "../src/engine.js";

// The original unit-economics cases isolate the core engine with prepared
// operating files. country.test.js exercises the actual new-founder obligations.
const initialState = (...args) => {
  const state = createInitialState(...args);
  return {
    ...state,
    simulation: null,
    compliance: {
      ...state.compliance,
      launch: { completedWeek: 1 },
      privacy: { completedWeek: 1 },
      employment: { completedWeek: 1 },
    },
  };
};
const cents = (value) => Math.round(value * 100);
const moneyEquals = (actual, expected, message) => {
  assert.ok(Number.isFinite(actual), `${message}: nonfinite money`);
  assert.equal(cents(actual), cents(expected), message);
};
const saved = (state) => JSON.parse(JSON.stringify(state));
const act = (state, choice) => performAction(state, ...choice.split("/")).state;
const freeze = (value) => {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

// A legal, varied strategy, kept explicit so failures have a useful reproduction.
const plan = [
  ["interview/focused", "prototype/nocode"],
  ["interview/observe", "experiment/concierge"],
  ["launch/small", "pricing/value"],
  ["marketing/referral", "team/systems"],
  ["retention/listen", "operations/supplier"],
  ["marketing/content", "prototype/lean"],
  ["funding/bootstrap", "interview/focused"],
  ["marketing/referral", "team/systems"],
  ["retention/listen", "operations/supplier"],
  ["marketing/content", "interview/focused"],
  ["retention/listen", "operations/supplier"],
  ["marketing/referral", "pricing/premium"],
];

function respond(state, choices = {}) {
  if (!state.pendingEvent) return state;
  const event = getEvent(state);
  return resolveEvent(state, choices[event.id] || event.options[0].id).state;
}

function advance(state, target) {
  while (state.week < target) state = endWeek(respond(state)).state;
  return respond(state);
}

function assertCash(state) {
  const closedFlows = state.history
    .slice(1)
    .reduce((total, row) => total + row.net + row.financing, 0);
  moneyEquals(
    state.cash,
    state.history[0].cash + closedFlows - state.spend + state.weeklyFunding,
    `week ${state.week}: cumulative cash, including open-week transactions`,
  );
}

function assertReport(before, report) {
  moneyEquals(
    report.revenue,
    report.customers * before.price,
    "subscription revenue",
  );
  moneyEquals(
    report.variableCosts,
    report.customers * unitCost(before),
    "delivery cost",
  );
  moneyEquals(
    report.profit,
    report.revenue - report.variableCosts - report.fixedCosts,
    "operating profit",
  );
  moneyEquals(
    report.expenses,
    report.variableCosts +
      report.fixedCosts +
      report.experiments +
      (report.penalties || 0) +
      (report.incomeTaxPaid || 0),
    "total cash costs",
  );
  moneyEquals(
    report.net,
    report.revenue +
      (report.grantIncome || 0) -
      report.expenses +
      (report.indirectTaxCollected || 0) -
      (report.indirectTaxCredits || 0) -
      (report.indirectTaxPaid || 0),
    "cash flow before financing",
  );
  moneyEquals(
    report.cash,
    before.history.at(-1).cash + report.net + report.financing,
    "weekly cash reconciliation",
  );
  assert.equal(
    report.customers,
    before.customers - report.churned + report.newCustomers,
    "customer conservation",
  );
  assert.ok(
    report.newCustomers <=
      Math.max(0, report.capacity - (before.customers - report.churned)),
  );
}

function season(
  ventureId,
  { funding = "bootstrap", eventChoices = {}, serialize = false } = {},
) {
  let state = initialState(ventureId);
  const checkpoint = () => {
    assertCash(state);
    assert.ok(
      validateSave(saved(state)),
      "a legitimate serialized state must load",
    );
    if (serialize) state = saved(state);
  };
  while (!state.finished) {
    state = respond(state, eventChoices);
    checkpoint();
    for (const choice of plan[state.week - 1]) {
      state = act(
        state,
        choice === "funding/bootstrap" ? `funding/${funding}` : choice,
      );
      checkpoint();
    }
    const before = freeze(state);
    const { state: next, result } = endWeek(before);
    assertReport(before, result);
    state = next;
    checkpoint();
  }
  return state;
}

test("fresh ventures have separate saves, correct unit economics, and no revenue before launch", () => {
  const expectedBreakEven = { morrow: 36, taskbird: 50, loop: 46 };
  for (const venture of ventures) {
    const state = initialState(venture.id);
    assert.equal(state.cash, 25000);
    assert.equal(state.actionsLeft, ACTIONS_PER_WEEK);
    assert.equal(unitCost(state), venture.unitCost);
    moneyEquals(
      contribution(state),
      venture.price - venture.unitCost,
      "unit contribution",
    );
    assert.equal(breakEven(state), expectedBreakEven[venture.id]);
    const report = projectWeek({
      ...state,
      leads: 10000,
      quality: 100,
      awareness: 200,
    });
    assert.equal(report.customers, 0);
    assert.equal(report.revenue, 0);
    assert.equal(report.profit, -500);
    assert.equal(runway(state), 50);
    assert.ok(validateSave(saved(state)));
  }
  const a = initialState();
  const b = initialState();
  a.canvas.problem = "changed";
  a.notes.push("changed");
  assert.notEqual(a.canvas.problem, b.canvas.problem);
  assert.deepEqual(b.notes, []);
});

test("every action option charges cash once, separates financing, and leaves its input unchanged", () => {
  for (const venture of ventures)
    for (const action of actions.filter(
      (item) => !["compliance", "grant"].includes(item.id),
    ))
      for (const option of action.options) {
        const before = freeze({
          ...initialState(venture.id),
          week: action.minWeek,
          quality: 50,
          launched: action.id !== "launch",
        });
        const snapshot = saved(before);
        const { state, result } = performAction(before, action.id, option.id);
        assert.deepEqual(before, snapshot);
        moneyEquals(
          state.cash,
          before.cash - option.cost + (option.funding || 0),
          `${action.id}/${option.id}`,
        );
        assert.equal(state.spend, option.cost);
        assert.equal(state.weeklyFunding, option.funding || 0);
        assert.equal(state.funding, option.funding || 0);
        assert.equal(state.actionsLeft, 1);
        assert.deepEqual(state.weekActions, [action.id]);
        assert.equal(state.log[0], result);
        assertCash(state);
        assertReport(state, projectWeek(state));
        if (option.cost > 0)
          assert.throws(
            () =>
              performAction(
                { ...before, cash: option.cost - 0.01 },
                action.id,
                option.id,
              ),
            /cash/,
          );
      }
});

test("invalid choices, unlocks, quality, launch, duplicate actions and weekly budget are enforced", () => {
  const initial = freeze(initialState());
  assert.throws(() => performAction(initial, "missing", "missing"), /valid/);
  assert.throws(() => performAction(initial, "interview", "missing"), /valid/);
  assert.throws(() => act(initial, "pricing/value"), /week 3/);
  assert.throws(
    () => act({ ...initial, week: 3, quality: 19 }, "launch/small"),
    /quality/,
  );
  assert.throws(
    () => act({ ...initial, week: 4 }, "marketing/content"),
    /Launch/,
  );
  assert.throws(
    () => act({ ...initial, week: 5 }, "retention/listen"),
    /Launch/,
  );
  assert.throws(() => act({ ...initial, week: 6 }, "funding/angel"), /week 7/);
  let state = act(initial, "interview/focused");
  assert.throws(() => act(state, "interview/observe"), /Completed this week/);
  state = act(state, "prototype/nocode");
  assert.equal(state.actionsLeft, 0);
  assert.throws(() => act(state, "experiment/landing"), /week is full/);
  state = endWeek(state).state;
  assert.equal(state.actionsLeft, 2);
  assert.deepEqual(state.weekActions, []);
  assert.doesNotThrow(() => act(state, "interview/focused"));
  state = act(advance(state, 3), "launch/small");
  assert.throws(() => act(state, "launch/community"), /Already completed/);
  const blocked = { ...state, pendingEvent: "polite" };
  assert.throws(() => act(blocked, "interview/focused"), /founder moment/);
  assert.throws(() => endWeek(blocked), /founder moment/);
});

for (const [trigger, event] of Object.entries(events))
  for (const option of event.options) {
    test(`event ${event.id}/${option.id}: receipt or cost enters the next week exactly once`, () => {
      const previous = advance(initialState(), Number(trigger));
      const pending = endWeek(previous).state;
      assert.equal(pending.pendingEvent, event.id);
      assert.equal(pending.week, Number(trigger) + 1);
      const before = freeze(pending);
      const { state, result } = resolveEvent(before, option.id);
      moneyEquals(
        state.cash,
        before.cash - option.cost + (option.cash || 0),
        "immediate event cash",
      );
      assert.equal(state.spend, option.cost - (option.cash || 0));
      assert.equal(state.weeklyFunding, 0);
      assert.equal(state.funding, 0);
      assert.equal(result.week, state.week);
      assert.equal(state.actionsLeft, before.actionsLeft);
      assert.equal(state.pendingEvent, null);
      assert.throws(() => resolveEvent(state, option.id), /founder moment/);
      if (option.cost)
        assert.throws(
          () =>
            resolveEvent({ ...before, cash: option.cost - 0.01 }, option.id),
          /cash/,
        );
      assertCash(state);
      const { state: next, result: report } = endWeek(state);
      assertReport(state, report);
      assertCash(next);
    });
  }

test("data-sale receipt is negative event spend, never financing or subscription operating profit", () => {
  const pending = endWeek(advance(initialState(), 4)).state;
  const protectedState = resolveEvent(pending, "protect").state;
  const soldState = resolveEvent(pending, "sell").state;
  const report = projectWeek(soldState);
  assert.equal(soldState.cash - pending.cash, 4000);
  assert.equal(report.experiments, -4000);
  assert.equal(report.financing, 0);
  assert.equal(report.revenue, 0);
  assert.equal(report.profit, -500);
  assert.equal(report.net, 3500);
  assert.equal(report.profit, projectWeek(protectedState).profit);
  assertCash(soldState);
  assert.ok(
    validateSave(saved(soldState)),
    "negative event spend is legitimate",
  );
  assertReport(soldState, report);
});

for (const venture of ventures)
  for (const funding of ["bootstrap", "angel", "accelerator"]) {
    test(`${venture.id}/${funding}: full 12-week season, all events, every ledger row, serialized continuation`, () => {
      const eventChoices =
        funding === "angel"
          ? {
              polite: "confidence",
              privacy: "sell",
              supplier: "wait",
              growth: "sprint",
              team: "push",
            }
          : {};
      const state = season(venture.id, {
        funding,
        eventChoices,
        serialize: true,
      });
      assert.equal(state.finished, true);
      assert.equal(state.week, MAX_WEEKS + 1);
      assert.equal(state.history.length, MAX_WEEKS + 1);
      assert.deepEqual(
        state.history.map((row) => row.week),
        Array.from({ length: 13 }, (_, i) => i),
      );
      assert.equal(
        state.log.filter((entry) => entry.type === "experiment").length,
        24,
      );
      assert.equal(
        state.log.filter((entry) => entry.type === "moment").length,
        5,
      );
      assert.ok(state.cash > 0);
      const capital = { bootstrap: 0, angel: 15000, accelerator: 10000 }[
        funding
      ];
      assert.equal(state.funding, capital);
      assert.equal(
        state.history.reduce((sum, row) => sum + row.financing, 0),
        capital,
      );
      assert.equal(
        state.equity,
        { bootstrap: 100, angel: 85, accelerator: 93 }[funding],
      );
      if (funding === "angel")
        assert.ok(state.history.find((row) => row.week === 5).experiments < 0);
      const reflection = assessment(state);
      moneyEquals(
        reflection.totalRevenue,
        state.history.reduce((sum, row) => sum + row.revenue, 0),
        "assessment revenue",
      );
      assert.ok(reflection.score >= 0 && reflection.score <= 100);
      assert.deepEqual(assessment(saved(state)), reflection);
      assert.equal(milestones(state).length, 8);
      assert.throws(() => endWeek(state), /complete/);
      assert.throws(() => act(state, "interview/focused"), /complete/);
    });
  }

test("pending-event and midweek saves resume deterministically without replaying cash transactions", () => {
  let state = act(initialState(), "interview/focused");
  state = {
    ...state,
    notes: [{ id: "note", week: 1, title: "Hypothesis", body: "Test it" }],
    passedLessons: ["discovery"],
  };
  const loaded = saved(state);
  assert.ok(validateSave(loaded));
  assert.deepEqual(endWeek(state), endWeek(loaded));
  const pending = endWeek(advance(state, 2)).state;
  assert.ok(validateSave(saved(pending)));
  assert.deepEqual(
    resolveEvent(pending, "commitment"),
    resolveEvent(saved(pending), "commitment"),
  );
});

test("funding dilutes existing ownership multiplicatively and is available only once", () => {
  for (const [option, stake, capital] of [
    ["angel", 72.25, 15000],
    ["accelerator", 79.05, 10000],
    ["bootstrap", 85, 0],
  ]) {
    const founder = act(advance(initialState(), 4), "team/cofounder");
    assert.equal(founder.equity, 85);
    const before = advance(founder, 7);
    const after = act(before, `funding/${option}`);
    assert.equal(after.equity, stake);
    assert.equal(after.funding, capital);
    assert.equal(projectWeek(after).revenue, projectWeek(before).revenue);
    assert.equal(projectWeek(after).profit, projectWeek(before).profit);
    assert.throws(() => act(after, "funding/angel"), /Already completed/);
    assert.throws(
      () => act(advance(after, 8), "funding/bootstrap"),
      /Already completed/,
    );
    assertCash(after);
  }
});

test("cofounder grants after financing transfer percentage points rather than applying another dilution factor", () => {
  let state = act(advance(initialState(), 7), "funding/angel");
  state = act(advance(state, 8), "team/cofounder");
  assert.equal(state.equity, 70);
  assert.equal(state.overhead, 650);
});

test("churn applies only to existing customers; capacity limits acquisition and hiring adds recurring costs", () => {
  const base = {
    ...initialState(),
    week: 4,
    launched: true,
    quality: 20,
    fit: 100,
    trust: 100,
    retention: 0.04,
    leads: 10000,
    customers: 40,
  };
  const report = projectWeek(base);
  assert.equal(report.churnRate, 0.015);
  assert.equal(report.churned, 1);
  assert.equal(report.capacity, 52);
  assert.equal(report.newCustomers, 13);
  assert.equal(report.customers, 52);
  assert.equal(projectWeek({ ...base, customers: 0 }).churned, 0);
  const hired = act(base, "team/contractor");
  assert.equal(fixedCost(hired) - fixedCost(base), 400);
  assert.equal(projectWeek(hired).capacity, 106); // +40 team, +13.5 quality, then rounded.
  assert.ok(breakEven(hired) > breakEven(base));
  const worseFit = projectWeek({ ...base, fit: 0, trust: 0, retention: 0 });
  assert.ok(worseFit.churnRate > report.churnRate);
});

test("discounts increase uncapped demand but reduce contribution, and price tests do not compound", () => {
  const base = {
    ...initialState(),
    week: 3,
    launched: true,
    fit: 50,
    quality: 50,
    awareness: 50,
    leads: 40,
  };
  const discounted = act(base, "pricing/discount");
  const premium = act(base, "pricing/premium");
  assert.ok(
    projectWeek(discounted).newCustomers > projectWeek(premium).newCustomers,
  );
  assert.ok(contribution(discounted) < contribution(premium));
  const repeated = act(advance(premium, 4), "pricing/premium");
  assert.equal(repeated.price, premium.price);
  assert.equal(breakEven({ ...base, price: 10 }), Infinity);
  assert.equal(breakEven({ ...base, price: 9 }), Infinity);
});

test("repeated improvements respect retention, cost-reduction, index and overhead bounds", () => {
  let state = {
    ...initialState(),
    week: 5,
    cash: 100000,
    launched: true,
    fit: 95,
    quality: 95,
    trust: 95,
  };
  while (!state.finished) {
    state = respond(state);
    state = act(state, "operations/supplier");
    state = act(state, "retention/loyalty");
    assert.ok(state.costReduction >= 0 && state.costReduction <= 0.5);
    assert.ok(state.retention >= 0 && state.retention <= 0.04);
    for (const field of ["fit", "quality", "trust", "morale"])
      assert.ok(state[field] >= 0 && state[field] <= 100);
    state = endWeek(state).state;
  }
  assert.equal(state.costReduction, 0.5);
  assert.equal(state.retention, 0.04);
  assert.equal(unitCost(state), 5);
  state = advance(initialState(), 4);
  while (!state.finished) {
    state = act(respond(state), "team/systems");
    assert.ok(fixedCost(state) >= 250);
    state = endWeek(state).state;
  }
  assert.equal(fixedCost(state), 250);
});

test("runway uses three closed weeks of net cash use, excluding financing and initial history", () => {
  const state = {
    ...initialState(),
    cash: 9000,
    history: [
      { week: 0, net: 0 },
      { week: 1, net: -9000, financing: 0 },
      { week: 2, net: -1000, financing: 15000 },
      { week: 3, net: -2000, financing: 0 },
      { week: 4, net: 0, financing: 0 },
    ],
  };
  assert.equal(runway(state), 9);
  assert.equal(runway({ ...state, cash: 0 }), 0);
  assert.equal(
    runway({ ...state, history: [{ week: 1, net: 100, financing: 0 }] }),
    Infinity,
  );
});

test("zero and negative closing cash end the season and suppress scheduled events", () => {
  for (const cash of [500, 499.99]) {
    const { state, result } = endWeek({ ...initialState(), week: 2, cash });
    moneyEquals(result.cash, cash - 500, "insolvency cash");
    assert.equal(state.finished, true);
    assert.equal(state.pendingEvent, null);
    assert.throws(() => endWeek(state), /complete/);
    assert.throws(() => act(state, "interview/broad"), /complete/);
    assert.ok(validateSave(saved(state)), "a bankrupt terminal save must load");
  }
  const allSpent = act({ ...initialState(), cash: 350 }, "interview/focused");
  assert.equal(allSpent.cash, 0);
  assert.equal(endWeek(allSpent).state.finished, true);
});

test("an affordable but aggressive launch and hiring strategy can go bankrupt before week 12", () => {
  let state = initialState("loop");
  while (!state.finished) {
    if (state.pendingEvent) {
      const event = getEvent(state);
      state = resolveEvent(
        state,
        event.options.find((option) => option.cost <= state.cash).id,
      ).state;
    }
    const choices =
      state.week <= 2
        ? ["prototype/full", "experiment/ads"]
        : state.week === 3
          ? ["launch/big", "pricing/discount"]
          : state.week >= 7 && !state.funded
            ? ["funding/angel", "marketing/paid"]
            : ["marketing/paid", "team/contractor"];
    for (const choice of choices) {
      const [actionId, optionId] = choice.split("/");
      const action = actions.find((item) => item.id === actionId);
      const option = action.options.find((item) => item.id === optionId);
      if (!actionAvailability(state, action) && option.cost <= state.cash)
        state = act(state, choice);
    }
    const result = endWeek(state);
    assertReport(state, result.result);
    state = result.state;
    assertCash(state);
  }
  assert.ok(state.cash <= 0);
  assert.ok(state.lastReport.week < MAX_WEEKS);
});

test("capacity contraction stops acquisition but currently leaves survivors over capacity (model observation)", () => {
  let state = initialState();
  for (let week = 1; week < 12; week++) {
    state = respond(state);
    for (const choice of plan[week - 1]) state = act(state, choice);
    state = endWeek(state).state;
  }
  state = act(respond(state), "operations/cheap");
  const report = projectWeek(state);
  assert.equal(report.newCustomers, 0);
  assert.equal(report.customers, state.customers - report.churned);
  // Existing customers are billed in full even when capacity has contracted.
  // This records the model's current convention, not a hard fulfillment cap.
  assert.ok(report.customers > report.capacity);
  assertReport(state, report);
});

test("save validation rejects incompatible versions, missing collections, nonfinite money and invalid identifiers", () => {
  assert.ok(!validateSave(null));
  const base = saved(initialState());
  for (const patch of [
    { version: 2 },
    { ventureId: "unknown" },
    { cash: NaN },
    { price: 0 },
    { cash: Infinity },
    { name: null },
    { history: [] },
    { log: {} },
    { notes: null },
    { weekActions: null },
    { passedLessons: null },
    { pendingEvent: "unknown" },
    { week: 14 },
    { actionsLeft: 3 },
  ]) {
    assert.ok(
      !validateSave({ ...base, ...patch }),
      `accepted ${JSON.stringify(patch)}`,
    );
  }
});

// These are active regression tests, not skipped/TODO checks. They intentionally
// fail on the reviewed engine so QA defects cannot disappear behind a green run.
test("REGRESSION: exact-cent break-even does not add a customer due to binary floating-point division", () => {
  let loop = act(advance(initialState("loop"), 3), "pricing/discount");
  loop = act(advance(loop, 4), "team/contractor");
  loop = act(advance(loop, 5), "operations/automate");
  loop = act(advance(loop, 6), "operations/automate");
  assert.equal(loop.overhead, 700);
  assert.equal(contribution(loop), 5.6);
  moneyEquals(
    125 * contribution(loop),
    fixedCost(loop),
    "125 customers exactly cover operating costs",
  );
  assert.equal(breakEven(loop), 125, "$700 / $5.60 is exactly 125");
});

test("REGRESSION: a 15-percentage-point cofounder grant requires at least 15 points of ownership", () => {
  let state = advance(initialState(), 4);
  for (let week = 4; week <= 9; week++) {
    state = act(respond(state), "team/cofounder");
    state = endWeek(state).state;
  }
  state = respond(state);
  assert.equal(state.equity, 10);
  assert.throws(() => act(state, "team/cofounder"), /equity|ownership|stake/i);
});

test("REGRESSION: save validation rejects malformed nested records before rendering or calculating", () => {
  const state = saved(initialState());
  const corruptions = {
    "null history row (runway crashes)": { history: [null] },
    "null log entry (assessment crashes)": { log: [null] },
    "nonnumeric ledger net": {
      history: [{ ...state.history[0], net: "oops" }],
    },
    "null note entry": { notes: [null] },
    "canvas is an array": { canvas: [] },
    "canvas field is an object": { canvas: { ...state.canvas, segments: {} } },
  };
  const accepted = Object.entries(corruptions)
    .filter(([, patch]) => validateSave({ ...state, ...patch }))
    .map(([name]) => name);
  assert.deepEqual(
    accepted,
    [],
    "malformed local-storage saves must be rejected",
  );
});

test("REGRESSION: save validation enforces numeric domains and terminal-state consistency", () => {
  const state = saved(initialState());
  const corruptions = {
    "negative customers": { customers: -1 },
    "fractional customers": { customers: 1.5 },
    "negative team": { team: -1 },
    "cost reduction makes costs negative": { costReduction: 2 },
    "retention above cap": { retention: 1 },
    "negative ownership": { equity: -1 },
    "quality above cap": { quality: 101 },
    "fractional action budget": { actionsLeft: 0.5 },
    "fractional week": { week: 2.5 },
    "week 13 left playable": { week: 13, finished: false },
    "launch flag is a string": { launched: "false" },
  };
  const accepted = Object.entries(corruptions)
    .filter(([, patch]) => validateSave({ ...state, ...patch }))
    .map(([name]) => name);
  assert.deepEqual(
    accepted,
    [],
    "invalid domains can manufacture revenue, capacity, or extra weeks",
  );
});
