import test from "node:test";
import assert from "node:assert/strict";
import {
  initialState,
  endWeek,
  projectWeek,
  performAction,
  resolveEvent,
  getEvent,
  validateSave,
  migrateSave,
  indirectRate,
  countries,
} from "../src/engine.js";
import {
  manageDistrict,
  districtStats,
  activeBuildings,
  marketOutlook,
  offeredContracts,
  districtObjectives,
  validateSimulation,
} from "../src/simulation.js";
const clone = (v) => structuredClone(v);
const cents = (n) => Math.round(n * 100);
const eq = (a, b, message) => assert.equal(cents(a), cents(b), message);
const command = (s, input) => manageDistrict(s, input).state;
const prepare = (venture = "morrow", country = "us") => {
  const s = initialState(venture, "Simulation lab", country);
  for (const topic of ["launch", "privacy", "employment"])
    s.compliance[topic].completedWeek = 1;
  return s;
};
const trading = (venture = "morrow", country = "us") => ({
  ...prepare(venture, country),
  launched: true,
  fit: 65,
  quality: 65,
  awareness: 180,
  leads: 180,
});
const advance = (s) =>
  endWeek(s.pendingEvent ? resolveEvent(s, getEvent(s).options[0].id).state : s)
    .state;
function reconcile(s) {
  const procurement = s.simulation.weeklyProcurement * (1 + indirectRate(s));
  eq(
    s.cash,
    s.history[0].cash +
      s.history.slice(1).reduce((sum, h) => sum + h.net + h.financing, 0) -
      s.spend +
      s.weeklyFunding -
      procurement,
    "cumulative bank includes open-week procurement once",
  );
  assert.ok(validateSave(s), `save valid in week ${s.week}`);
  assert.deepEqual(
    migrateSave(JSON.stringify(s)),
    s,
    "serialized continuation is independent and exact",
  );
}

test("SLG starts with nine sites, two founder assignments, an endowed studio and inventory", () => {
  const s = initialState();
  assert.equal(s.simulation.points, 3);
  assert.equal(s.simulation.inventory.units, 60);
  assert.equal(s.simulation.inventory.value, 600);
  assert.equal(s.cash, 25000);
  assert.equal(districtStats(s).staff, 2);
  assert.equal(districtStats(s).production, 34);
  assert.equal(districtObjectives(s).length, 5);
  assert.ok(validateSave(s));
});
test("building takes time; construction costs leave the bank once and upkeep starts on opening", () => {
  const s = prepare(),
    original = clone(s);
  const built = command(s, {
    type: "build",
    plotId: "P1",
    facility: "warehouse",
  });
  assert.deepEqual(s, original);
  eq(built.cash, s.cash - 1100);
  eq(built.spend, 1100);
  assert.equal(activeBuildings(built).length, 2);
  assert.equal(districtStats(built).storage, 80);
  const next = advance(built);
  assert.equal(districtStats(next).storage, 180);
  assert.equal(districtStats(next).adjacency, 1);
  eq(next.lastReport.fixedCosts, 565);
  eq(projectWeek({ ...next, pendingEvent: null }).fixedCosts, 600);
  assert.equal(next.simulation.points, 3);
  reconcile(built);
  reconcile(next);
});
test("two-week lab construction does not award research early", () => {
  let s = command(prepare(), { type: "build", plotId: "P1", facility: "lab" });
  s = advance(s);
  assert.equal(s.quality, 10);
  assert.equal(districtStats(s).research, 2);
  s = advance(s);
  assert.equal(s.quality, 12);
  assert.equal(districtStats(s).research, 4);
  s = advance(s);
  assert.equal(s.quality, 16);
});
test("upgrade preserves the old production level until the new level opens", () => {
  let s = command(prepare(), { type: "upgrade", plotId: "P4" });
  assert.equal(s.simulation.buildings.find((b) => b.plotId === "P4").level, 1);
  assert.equal(districtStats(s).upkeep, 65);
  s = advance(s);
  assert.equal(districtStats(s).upkeep, 130);
});
test("adjacency helps the actual system only when labor and delivery can use it", () => {
  let s = prepare();
  s.simulation.buildings.push({
    plotId: "P1",
    type: "warehouse",
    level: 1,
    pendingLevel: null,
    readyWeek: 1,
  });
  assert.equal(districtStats(s).production, 34);
  s = command(s, {
    type: "assign",
    assignments: { production: 2, sales: 0, research: 0, support: 0 },
  });
  assert.equal(districtStats(s).production, 60);
  assert.equal(districtStats(s).logistics, 40);
  s.simulation.buildings.push({
    plotId: "P2",
    type: "dispatch",
    level: 1,
    pendingLevel: null,
    readyWeek: 1,
  });
  assert.equal(districtStats(s).logistics, 80);
});
test("management orders and founder actions are separate finite budgets", () => {
  let s = prepare();
  for (const plotId of ["P1", "P2", "P3"])
    s = command(s, { type: "build", plotId, facility: "warehouse" });
  assert.equal(s.actionsLeft, 2);
  assert.equal(s.simulation.points, 0);
  assert.throws(() => command(s, { type: "hire" }), /No management orders/);
  s = performAction(s, "interview", "focused").state;
  assert.equal(s.actionsLeft, 1);
  assert.equal(s.simulation.points, 0);
});
test("staff assignments cannot create people or allocate fractional or negative labor", () => {
  const s = prepare();
  for (const production of [-1, 1.5, 3, Infinity])
    assert.throws(
      () =>
        command(s, {
          type: "assign",
          assignments: { production, sales: 0, research: 0, support: 0 },
        }),
      /whole people/,
    );
  assert.throws(
    () =>
      command(s, {
        type: "assign",
        assignments: {
          production: 1,
          sales: 0,
          research: 0,
          support: 0,
          extra: 1,
        },
      }),
    /whole people/,
  );
});
test("recruitment creates recurring payroll and a real employment deadline", () => {
  const s = command(initialState(), { type: "hire" });
  eq(s.cash, 24750);
  assert.equal(s.simulation.employees, 1);
  assert.equal(s.compliance.workforceSince, 1);
  eq(projectWeek(s).fixedCosts, 745);
  let late = advance(s);
  late = advance(late);
  late.pendingEvent = null;
  assert.ok(
    projectWeek(late).enforcement.some((e) => e.topic === "employment"),
  );
});
for (const country of ["us", "uk", "de", "sg", "tr"])
  test(`${country}: prepaid stock, input VAT, COGS and bank cash reconcile`, () => {
    let s = trading("taskbird", country);
    s.simulation.inventory = { units: 0, value: 0 };
    s = command(s, { type: "order", supplier: "express", quantity: 30 });
    const r = projectWeek(s),
      v = indirectRate(s);
    eq(s.simulation.weeklyProcurement, 78);
    eq(s.cash, 25000 - 78 * (1 + v));
    eq(r.indirectTaxCredits, 78 * v);
    eq(r.variableCosts, r.operations.sold * 2.6);
    eq(
      r.cash,
      s.cash +
        r.grossSales -
        r.fixedCosts -
        r.penalties -
        r.incomeTaxPaid -
        r.indirectTaxPaid,
    );
    eq(
      r.net,
      r.revenue +
        r.grantIncome -
        r.expenses +
        r.indirectTaxCollected -
        r.indirectTaxCredits -
        r.indirectTaxPaid +
        r.inventoryCashAdjustment,
    );
    eq(r.taxableIncome, r.profit - s.spend + r.grantIncome);
    reconcile(s);
    s = advance(s);
    reconcile(s);
    eq(s.simulation.inventory.value, (30 - r.operations.sold) * 2.6);
  });
test("a regular order cannot serve demand before its lead time expires", () => {
  let s = trading("loop");
  s.simulation.inventory = { units: 0, value: 0 };
  s = command(s, { type: "order", supplier: "local", quantity: 40 });
  assert.equal(projectWeek(s).billableCustomers, 0);
  eq(projectWeek(s).revenue, 0);
  const next = advance(s);
  assert.equal(next.simulation.pipeline.length, 1);
  const nextReport = projectWeek(next);
  assert.ok(nextReport.billableCustomers > 0);
  assert.equal(nextReport.operations.arrivals.length, 1);
  const closed = advance(next);
  assert.equal(closed.simulation.pipeline.length, 0);
  reconcile(closed);
});
test("wholesale stock is cheaper, but remains unavailable for two weeks", () => {
  let s = prepare("loop");
  s.simulation.inventory = { units: 0, value: 0 };
  s = command(s, { type: "order", supplier: "wholesale", quantity: 20 });
  eq(s.simulation.weeklyProcurement, 109.2);
  assert.equal(projectWeek(s).operations.arrivals.length, 0);
  s = advance(s);
  assert.equal(projectWeek(s).operations.arrivals.length, 0);
  s = advance(s);
  s.pendingEvent = null;
  assert.equal(projectWeek(s).operations.arrivals.length, 1);
});
test("storage includes orders in transit and blocks an overbooking before cash is spent", () => {
  const s = prepare();
  assert.throws(
    () => command(s, { type: "order", supplier: "local", quantity: 30 }),
    /storage/,
  );
  const ordered = command(s, {
    type: "order",
    supplier: "local",
    quantity: 20,
  });
  assert.throws(
    () => command(ordered, { type: "order", supplier: "local", quantity: 10 }),
    /storage/,
  );
  assert.equal(s.cash, 25000);
});
test("produce spoilage writes off inventory value without taking cash twice", () => {
  const s = prepare(),
    r = projectWeek(s);
  assert.equal(r.operations.spoiled, 4);
  eq(r.operations.lossCost, 40);
  eq(r.variableCosts, 40);
  eq(r.profit, -605);
  eq(r.cash, 24435);
  eq(r.operations.inventory.value, 560);
  const next = advance(s);
  reconcile(next);
});
test("software service credits and refill units do not receive produce spoilage", () => {
  for (const v of ["taskbird", "loop"]) {
    const r = projectWeek(prepare(v));
    assert.equal(r.operations.spoiled, 0);
    assert.equal(r.operations.inventory.units, 60);
  }
});
test("stock shortages cap billed units and cause a visible trust consequence", () => {
  const s = trading();
  s.simulation.inventory = { units: 2, value: 20 };
  const r = projectWeek(s);
  assert.equal(r.billableCustomers, 2);
  assert.ok(r.operations.unserved > 0);
  eq(r.grossSales, 48);
  assert.equal(r.operations.bottleneck, "Stock shortage");
  assert.ok(advance(s).trust < s.trust);
});
test("weighted-average stock preserves value when suppliers have different prices", () => {
  let s = trading("taskbird");
  s.simulation.inventory = { units: 10, value: 20 };
  s = command(s, { type: "order", supplier: "express", quantity: 10 });
  const r = projectWeek(s);
  eq(r.operations.goodsCost, 46);
  assert.equal(r.operations.sold, 20);
  eq(r.operations.inventory.value, 0);
});
test("a signed contract is not cash or revenue; delivery is prioritized behind subscribers", () => {
  let s = trading("loop");
  const offer = offeredContracts(s)[0];
  s = command(s, { type: "contract", contractId: offer.id });
  eq(s.cash, 25000);
  assert.equal(s.spend, 0);
  assert.equal(projectWeek(s).operations.contractUnits, 0);
  s = advance(s);
  s = advance(s);
  s.pendingEvent = null;
  s.simulation.inventory = { units: 100, value: 700 };
  s.customers = 0;
  s.awareness = 0;
  s.leads = 0;
  const r = projectWeek(s),
    c = r.operations.contractResults[0];
  assert.equal(c.status, "fulfilled");
  assert.equal(c.delivered, 12);
  eq(c.grossSales, 194.4);
  assert.equal(r.operations.sold, r.billableCustomers + 12);
  eq(r.grossSales, r.billableCustomers * s.price + c.grossSales);
  const closed = advance(s);
  assert.equal(closed.simulation.contracts[0].status, "fulfilled");
});
test("contract shortfall is charged once at deadline, with no invented sales", () => {
  let s = trading("loop");
  s = command(s, { type: "contract", contractId: offeredContracts(s)[0].id });
  s = advance(s);
  s = advance(s);
  s.pendingEvent = null;
  s.simulation.inventory = { units: 0, value: 0 };
  const r = projectWeek(s);
  eq(r.operations.contractPenalties, 24);
  eq(r.operatingCharges, 24);
  eq(r.penalties, 0, "contract compensation is separate from enforcement");
  eq(r.profit, r.revenue - r.variableCosts - r.fixedCosts - r.operatingCharges);
  eq(r.grossSales, 0);
  s = advance(s);
  assert.equal(s.simulation.contracts[0].status, "shortfall");
  eq(projectWeek(s).operations.contractPenalties, 0);
});
test("quality, legal launch and the season calendar gate trade offers", () => {
  const s = initialState();
  assert.throws(
    () =>
      command(s, { type: "contract", contractId: offeredContracts(s)[0].id }),
    /Launch legally/,
  );
  assert.deepEqual(offeredContracts({ ...trading(), week: 11 }), []);
});
test("market position changes demand and retention without changing the posted price", () => {
  const s = trading(),
    base = projectWeek(s);
  const premium = command(s, { type: "position", position: "premium" });
  assert.equal(premium.price, s.price);
  assert.ok(projectWeek(premium).churnRate < base.churnRate);
  assert.equal(marketOutlook(premium).positioning, 1.1);
  const value = command(s, { type: "position", position: "value" });
  assert.equal(marketOutlook(value).positioning, 1.2);
  value.price = 40;
  assert.equal(marketOutlook(value).positioning, 0.85);
});
test("rivals and seasons resolve deterministically and cannot mutate the projected state", () => {
  const s = trading(),
    before = clone(s),
    r = projectWeek(s);
  assert.deepEqual(projectWeek(s), r);
  assert.deepEqual(s, before);
  const a = advance(s),
    b = advance(s);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.simulation.rivals, s.simulation.rivals);
  assert.notEqual(
    marketOutlook({ ...s, week: 8 }).season,
    marketOutlook(s).season,
  );
});
test("invalid plot, occupied lot, invalid facility, tax reserve and terminal state reject commands", () => {
  const s = prepare();
  for (const input of [
    { type: "build", plotId: "P0", facility: "lab" },
    { type: "build", plotId: "P1", facility: "hq" },
    { type: "build", plotId: "P4", facility: "lab" },
    { type: "upgrade", plotId: "P5" },
    { type: "unknown" },
  ])
    assert.throws(() => command(s, input));
  const reserved = {
    ...s,
    cash: 1000,
    taxes: { ...s.taxes, taxableIncome: 4000, incomeAccrued: 840 },
  };
  assert.throws(() => command(reserved, { type: "hire" }), /tax reserves/);
  assert.throws(
    () => command({ ...s, finished: true }, { type: "hire" }),
    /complete/,
  );
  assert.throws(
    () => command({ ...s, pendingEvent: "privacy" }, { type: "hire" }),
    /founder moment/,
  );
});
test("prospective migration endows a district without changing historic cash or transactions", () => {
  const old = prepare();
  delete old.simulation;
  const original = clone(old),
    m = migrateSave(old);
  assert.ok(m.simulation);
  assert.equal(m.cash, old.cash);
  assert.deepEqual(m.history, old.history);
  assert.equal(m.spend, old.spend);
  assert.deepEqual(old, original);
  assert.deepEqual(migrateSave(m), m);
});
test("corrupt operations saves are rejected instead of allowing impossible resources", () => {
  const s = prepare();
  const variations = [
    {
      buildings: [
        ...s.simulation.buildings,
        {
          plotId: "P1",
          type: "constructor",
          level: 1,
          pendingLevel: null,
          readyWeek: 1,
        },
      ],
    },
    { points: 4 },
    { employees: -1 },
    { assignments: { production: 9, sales: 0, research: 0, support: 0 } },
    { inventory: { units: 0, value: 10 } },
    {
      pipeline: [
        {
          id: "x",
          supplier: "invented",
          quantity: 30,
          cost: 1,
          arrivalWeek: 1,
        },
      ],
    },
    { buildings: [...s.simulation.buildings, s.simulation.buildings[0]] },
    { contracts: [{ id: "bad" }] },
    { rivals: [] },
    { weeklyProcurement: Infinity },
    { lastTick: { week: 1 } },
  ];
  for (const bad of variations) {
    assert.equal(validateSimulation({ ...s.simulation, ...bad }), false);
    assert.equal(
      migrateSave({ ...s, simulation: { ...s.simulation, ...bad } }),
      null,
    );
  }
});
for (const country of countries)
  for (const venture of ["morrow", "taskbird", "loop"])
    test(`${country.id}/${venture}: twelve-week managed district preserves accounting and deterministic saves`, () => {
      let s = prepare(venture, country.id);
      s.fit = 65;
      s.quality = 65;
      s.awareness = 180;
      s.launched = true;
      for (let week = 1; week <= 12; week++) {
        if (s.pendingEvent)
          s = resolveEvent(s, getEvent(s).options[0].id).state;
        if (week === 1) {
          s = command(s, {
            type: "build",
            plotId: "P1",
            facility: "warehouse",
          });
          s = command(s, { type: "hire" });
        }
        if (week === 2)
          s = command(s, {
            type: "assign",
            assignments: { production: 2, sales: 0, research: 1, support: 0 },
          });
        const stats = districtStats(s),
          free =
            stats.storage -
            s.simulation.inventory.units -
            s.simulation.pipeline.reduce((n, o) => n + o.quantity, 0);
        if (free >= 40)
          s = command(s, { type: "order", supplier: "express", quantity: 40 });
        reconcile(s);
        const r = projectWeek(s);
        s = endWeek(s).state;
        eq(s.cash, r.cash);
        eq(s.simulation.inventory.value, r.operations.inventory.value);
        reconcile(s);
        assert.ok(s.cash > 0);
        assert.ok(s.simulation.inventory.units >= 0);
      }
      assert.equal(s.finished, true);
      assert.equal(s.week, 13);
      assert.ok(s.simulation.totalFulfilled > 100);
    });

test("an untouched founder can reach all five district goals with a viable twelve-week strategy", () => {
  const plan = [
    ["prototype/lean", "compliance/launch"],
    ["interview/focused", "compliance/privacy"],
    ["launch/small", "pricing/premium"],
    ["experiment/concierge", "marketing/referral"],
    ["operations/supplier", "compliance/employment"],
    ["retention/listen", "marketing/content"],
    ["funding/angel", "retention/roadmap"],
    ["operations/automate", "marketing/referral"],
    ["operations/supplier", "retention/listen"],
    ["pricing/premium", "retention/roadmap"],
    ["marketing/referral", "interview/focused"],
    ["retention/listen", "marketing/referral"],
  ];
  let s = initialState();
  for (let week = 1; week <= 12; week++) {
    if (s.pendingEvent) s = resolveEvent(s, getEvent(s).options[0].id).state;
    const order = (input) => {
      s = command(s, input);
    };
    if (week === 1)
      order({ type: "build", plotId: "P1", facility: "warehouse" });
    if (week === 2) {
      order({ type: "hire" });
      order({
        type: "assign",
        assignments: { production: 2, sales: 0, research: 1, support: 0 },
      });
    }
    if (week === 3)
      order({ type: "build", plotId: "P2", facility: "dispatch" });
    if (week === 4) order({ type: "build", plotId: "P7", facility: "shop" });
    if (week === 5) {
      order({
        type: "assign",
        assignments: { production: 2, sales: 1, research: 0, support: 0 },
      });
      order({ type: "position", position: "premium" });
    }
    for (const action of plan[week - 1])
      s = performAction(s, ...action.split("/")).state;
    if (week === 3)
      order({ type: "contract", contractId: offeredContracts(s)[0].id });
    const free =
      districtStats(s).storage -
      s.simulation.inventory.units -
      s.simulation.pipeline.reduce((n, o) => n + o.quantity, 0);
    if (free >= 50 && s.simulation.points > 0)
      order({
        type: "order",
        supplier: week <= 4 ? "local" : "wholesale",
        quantity: Math.min(100, Math.floor(free / 10) * 10),
      });
    reconcile(s);
    s = endWeek(s).state;
    reconcile(s);
    assert.ok(s.cash > 0, `liquidity survives week ${week}`);
  }
  assert.equal(s.finished, true);
  assert.equal(s.week, 13);
  assert.ok(districtObjectives(s).every((goal) => goal.complete));
  assert.ok(s.history.at(-1).profit > 0);
  assert.equal(s.simulation.contracts[0].status, "fulfilled");
});
