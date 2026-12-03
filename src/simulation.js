/** Deterministic SLG/SIM rules. These are original teaching scenarios, not forecasts. */
import { availableCash, countryReadiness, indirectRate } from "./countries.js";

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const SIM_VERSION = 1;
export const MANAGEMENT_POINTS = 3;
export const plots = Array.from({ length: 9 }, (_, i) => ({
  id: `P${i + 1}`,
  row: Math.floor(i / 3),
  col: i % 3,
  name: [
    "Canal corner",
    "Garden avenue",
    "Station quarter",
    "Workshop lane",
    "Founder's square",
    "Exchange street",
    "Harbor yard",
    "Riverside",
    "Dispatch quay",
  ][i],
}));
export const facilities = {
  hq: {
    name: "Founder HQ",
    icon: "Flag",
    cost: 0,
    upkeep: 0,
    duration: 0,
    max: 1,
    color: 0xe5bb79,
    description:
      "Your two founders coordinate the business. The headquarters cannot be removed.",
  },
  workshop: {
    name: "Production studio",
    icon: "Blocks",
    cost: 1700,
    upkeep: 65,
    duration: 1,
    max: 3,
    color: 0xd78961,
    description:
      "Adds 28 weekly production slots per level. A neighboring warehouse adds 8 more; staff and stock are still required.",
  },
  warehouse: {
    name: "Supply depot",
    icon: "Package",
    cost: 1100,
    upkeep: 35,
    duration: 1,
    max: 3,
    color: 0xa7bd96,
    description:
      "Adds 100 stock slots per level. Each neighboring production studio gains 8 production slots.",
  },
  shop: {
    name: "Market house",
    icon: "Store",
    cost: 1500,
    upkeep: 50,
    duration: 1,
    max: 3,
    color: 0xe5c076,
    description:
      "Adds 5 weekly demand per level with a sales assignment. Next to a studio: +2 demand. No sales staff means no demand bonus.",
  },
  lab: {
    name: "Research atelier",
    icon: "FlaskConical",
    cost: 2100,
    upkeep: 70,
    duration: 2,
    max: 2,
    color: 0xa6b8cd,
    description:
      "Research staff gain +2 quality and +1 insight per level each week. Founder research still works without a lab.",
  },
  dispatch: {
    name: "Dispatch hub",
    icon: "Truck",
    cost: 1400,
    upkeep: 45,
    duration: 1,
    max: 3,
    color: 0x8fbdb6,
    description:
      "Adds 30 delivery slots per level; a neighboring depot adds another 10. Production alone cannot deliver an order.",
  },
};
export const roles = [
  {
    id: "production",
    name: "Production",
    description: "34 units of work per person / week",
  },
  {
    id: "sales",
    name: "Sales",
    description: "Activates market houses and adds 2 demand per person",
  },
  {
    id: "research",
    name: "Research",
    description: "+2 quality and +1 insight per person; labs amplify this",
  },
  {
    id: "support",
    name: "Customer care",
    description: "Reduces churn and improves trust when customers are served",
  },
];
export const suppliers = [
  {
    id: "local",
    name: "Local cooperative",
    lead: 1,
    multiplier: 1,
    description: "Arrives next week · standard input cost",
  },
  {
    id: "wholesale",
    name: "Regional wholesaler",
    lead: 2,
    multiplier: 0.78,
    description: "Arrives in two weeks · 22% lower cost",
  },
  {
    id: "express",
    name: "Express supplier",
    lead: 0,
    multiplier: 1.3,
    description: "Available this week · 30% premium",
  },
];
export const positions = [
  {
    id: "balanced",
    name: "Balanced",
    demand: 1,
    churn: 0,
    description: "Steady service and a broad proposition.",
  },
  {
    id: "value",
    name: "Value challenger",
    demand: 1.2,
    churn: 0.005,
    description:
      "+20% demand when priced at or below the reference price; +0.5 percentage points churn.",
  },
  {
    id: "premium",
    name: "Trusted specialist",
    demand: 0.85,
    churn: -0.015,
    description:
      "15% less demand; 1.5 percentage points less churn. At quality 55+, demand recovers to 110%.",
  },
];
const seasons = [
  1, 1.05, 1.1, 0.95, 1.15, 1.2, 0.9, 0.85, 1.1, 1.25, 1.3, 1.15,
];
export function createSimulation(ventureId = "morrow", week = 1) {
  const base = ventureId === "taskbird" ? 2 : ventureId === "loop" ? 7 : 10;
  return {
    version: SIM_VERSION,
    startedWeek: week,
    points: MANAGEMENT_POINTS,
    buildings: [
      {
        plotId: "P5",
        type: "hq",
        level: 1,
        readyWeek: week,
        pendingLevel: null,
      },
      {
        plotId: "P4",
        type: "workshop",
        level: 1,
        readyWeek: week,
        pendingLevel: null,
      },
    ],
    employees: 0,
    assignments: { production: 1, sales: 0, research: 1, support: 0 },
    inventory: { units: 60, value: 60 * base },
    pipeline: [],
    weeklyProcurement: 0,
    position: "balanced",
    contracts: [],
    orderSequence: 0,
    totalFulfilled: 0,
    totalMissed: 0,
    rivals: [
      {
        id: "northstar",
        name: "Northstar Co.",
        stance: "value",
        share: 36,
        quality: 40,
      },
      {
        id: "atelier",
        name: "Atelier Union",
        stance: "premium",
        share: 24,
        quality: 62,
      },
    ],
    lastTick: null,
  };
}
export function activeBuildings(state) {
  return (state.simulation?.buildings || [])
    .map((b) => ({
      ...b,
      level:
        b.pendingLevel && b.readyWeek <= state.week ? b.pendingLevel : b.level,
    }))
    .filter((b) => b.level > 0);
}
export function neighboring(a, b) {
  const x = plots.find((p) => p.id === a),
    y = plots.find((p) => p.id === b);
  return !!x && !!y && Math.abs(x.row - y.row) + Math.abs(x.col - y.col) === 1;
}
export function districtStats(state) {
  const sim = state.simulation;
  if (!sim)
    return {
      production: Infinity,
      logistics: Infinity,
      storage: Infinity,
      upkeep: 0,
      wages: 0,
      staff: 0,
      assigned: 0,
      adjacency: 0,
      demandBonus: 0,
      research: 0,
    };
  const buildings = activeBuildings(state);
  const levels = (type) =>
    buildings.filter((b) => b.type === type).reduce((n, b) => n + b.level, 0);
  const near = (type, neighbor) =>
    buildings
      .filter((b) => b.type === type)
      .reduce(
        (n, b) =>
          n +
          buildings.filter(
            (other) =>
              other.type === neighbor && neighboring(b.plotId, other.plotId),
          ).length,
        0,
      );
  const adjacency = near("workshop", "warehouse");
  const labor = (sim.assignments.production + state.team) * 34;
  return {
    production: Math.max(
      0,
      Math.min(24 + levels("workshop") * 28 + adjacency * 8, labor),
    ),
    logistics:
      40 + levels("dispatch") * 30 + near("dispatch", "warehouse") * 10,
    storage: 80 + levels("warehouse") * 100,
    upkeep: buildings.reduce(
      (n, b) => n + facilities[b.type].upkeep * b.level,
      0,
    ),
    wages: sim.employees * 180,
    staff: 2 + sim.employees,
    assigned: Object.values(sim.assignments).reduce((a, b) => a + b, 0),
    adjacency,
    demandBonus: sim.assignments.sales
      ? levels("shop") * 5 +
        near("shop", "workshop") * 2 +
        sim.assignments.sales * 2
      : 0,
    research: sim.assignments.research * (2 + levels("lab") * 2),
    insight: sim.assignments.research * (1 + levels("lab")),
  };
}
export const simulationFixedCost = (state) => {
  const stats = districtStats(state);
  return stats.upkeep + stats.wages;
};
export function marketOutlook(state) {
  const sim = state.simulation;
  const season = seasons[Math.min(11, Math.max(0, state.week - 1))];
  if (!sim) return { season: 1, factor: 1, label: "Core campaign" };
  const rivalShare = sim.rivals.reduce((n, r) => n + r.share, 0);
  const pressure = clamp(1.12 - rivalShare / 200, 0.65, 1.1);
  const position = positions.find((p) => p.id === sim.position);
  const reference =
    state.ventureId === "taskbird" ? 12 : state.ventureId === "loop" ? 18 : 24;
  const positioning =
    position.id === "value" && state.price > reference
      ? 0.85
      : position.id === "premium" && state.quality >= 55
        ? 1.1
        : position.demand;
  return {
    season,
    pressure,
    positioning,
    factor: season * pressure * positioning,
    label:
      season < 1
        ? "Quiet trading"
        : season >= 1.2
          ? "Peak demand"
          : "Steady trading",
  };
}
export function offeredContracts(state) {
  if (!state.simulation || state.week > 10) return [];
  const reference =
    state.ventureId === "taskbird" ? 12 : state.ventureId === "loop" ? 18 : 24;
  const labels =
    state.ventureId === "taskbird"
      ? ["Studio collective", "Independent guild"]
      : ["Neighborhood cooperative", "Harbor workplace"];
  return [12, 25].map((quantity, i) => ({
    id: `contract-${state.week}-${i}`,
    name: labels[i],
    quantity,
    price: round(reference * (i ? 0.8 : 0.9)),
    dueWeek: state.week + 2,
    penaltyPerUnit: 2,
    requiredQuality: i ? 45 : 25,
  }));
}
export function simulateOperations(state, desiredCustomers, baseCapacity) {
  if (!state.simulation) return null;
  const sim = state.simulation,
    stats = districtStats(state),
    readiness = countryReadiness(state);
  const arrivals = sim.pipeline.filter((o) => o.arrivalWeek <= state.week);
  let units =
    sim.inventory.units + arrivals.reduce((n, o) => n + o.quantity, 0);
  let value = round(
    sim.inventory.value + arrivals.reduce((n, o) => n + o.cost, 0),
  );
  const overflow = Math.max(0, units - stats.storage);
  const averageCost = units > 0 ? value / units : 0;
  units -= overflow;
  let lossCost = round(overflow * averageCost);
  const laborRestriction = readiness.overdue.some((f) => f.id === "employment")
    ? 0.8
    : 1;
  const capacity = Math.floor(
    Math.min(baseCapacity, stats.production, stats.logistics) *
      laborRestriction,
  );
  const readyToSell = state.launched && readiness.canLaunch;
  const served = readyToSell ? Math.min(desiredCustomers, capacity, units) : 0;
  let remaining = Math.max(0, capacity - served);
  units -= served;
  const contractResults = sim.contracts
    .filter((c) => c.status === "active" && c.dueWeek <= state.week)
    .map((c) => {
      const qualified = readyToSell && state.quality >= c.requiredQuality;
      const delivered = qualified ? Math.min(c.quantity, remaining, units) : 0;
      remaining -= delivered;
      units -= delivered;
      return {
        ...c,
        delivered,
        status: delivered === c.quantity ? "fulfilled" : "shortfall",
        grossSales: round(delivered * c.price),
        penalty: round((c.quantity - delivered) * c.penaltyPerUnit),
      };
    });
  const contractUnits = contractResults.reduce((n, c) => n + c.delivered, 0);
  const sold = served + contractUnits;
  const goodsCost = round(sold * averageCost);
  const spoiled = state.ventureId === "morrow" ? Math.floor(units * 0.08) : 0;
  units -= spoiled;
  lossCost = round(lossCost + spoiled * averageCost);
  value = round(Math.max(0, value - goodsCost - lossCost));
  if (!units) value = 0;
  const bottleneck = !state.launched
    ? "Launch pending"
    : !readiness.canLaunch
      ? "Launch permission"
      : served < desiredCustomers &&
          sim.inventory.units +
            arrivals.reduce((n, o) => n + o.quantity, 0) -
            overflow <=
            served
        ? "Stock shortage"
        : capacity <= desiredCustomers
          ? stats.production <= stats.logistics
            ? "Production & people"
            : "Dispatch capacity"
          : "Customer demand";
  return {
    stats,
    capacity,
    served,
    unserved: readyToSell ? Math.max(0, desiredCustomers - served) : 0,
    sold,
    contractUnits,
    contractResults,
    contractGross: round(contractResults.reduce((n, c) => n + c.grossSales, 0)),
    contractPenalties: round(
      contractResults.reduce((n, c) => n + c.penalty, 0),
    ),
    goodsCost,
    lossCost,
    spoiled,
    overflow,
    arrivals,
    inventory: { units, value },
    procurement: sim.weeklyProcurement,
    // Purchase cash left the bank when ordered. Add COGS back at close; in the
    // weekly cash-flow ledger subtract this week's actual procurement once.
    cashBridge: round(goodsCost + lossCost - sim.weeklyProcurement),
    bottleneck,
  };
}
export function settleSimulation(state, report, previous = state) {
  if (!state.simulation) return state;
  const sim = state.simulation,
    tick = report.operations,
    stats = districtStats(previous);
  const outcomes = new Map(tick.contractResults.map((c) => [c.id, c]));
  const service = tick.unserved
    ? -Math.min(10, Math.ceil(tick.unserved / 4))
    : state.launched && tick.served > 0
      ? Math.min(2, sim.assignments.support)
      : 0;
  return {
    ...state,
    quality: clamp(state.quality + stats.research, 0, 100),
    fit: clamp(state.fit + stats.insight, 0, 100),
    trust: clamp(state.trust + service, 0, 100),
    simulation: {
      ...sim,
      points: MANAGEMENT_POINTS,
      buildings: sim.buildings.map((b) =>
        b.pendingLevel && b.readyWeek <= report.week + 1
          ? { ...b, level: b.pendingLevel, pendingLevel: null }
          : b,
      ),
      inventory: tick.inventory,
      pipeline: sim.pipeline.filter((o) => o.arrivalWeek > report.week),
      weeklyProcurement: 0,
      contracts: sim.contracts.map((c) => outcomes.get(c.id) || c),
      totalFulfilled: sim.totalFulfilled + tick.sold,
      totalMissed: sim.totalMissed + tick.unserved,
      rivals: sim.rivals.map((r, i) => ({
        ...r,
        share: round(
          clamp(
            r.share +
              (report.newCustomers >= 8 ? -1.5 : 0.7) +
              (sim.position === r.stance ? 0.8 : -0.2) +
              (r.quality - previous.quality) * 0.008,
            8,
            65,
          ),
        ),
        quality: Math.min(90, r.quality + (report.week % 3 === i ? 2 : 0)),
      })),
      lastTick: {
        week: report.week,
        served: tick.served,
        sold: tick.sold,
        missed: tick.unserved,
        spoiled: tick.spoiled,
        overflow: tick.overflow,
        bottleneck: tick.bottleneck,
        procurement: tick.procurement,
        inventoryValue: tick.inventory.value,
        contractResults: tick.contractResults,
      },
    },
  };
}
function requirePoint(state) {
  if (!state.simulation)
    throw new Error("Start a new district campaign to manage operations.");
  if (state.finished) throw new Error("This season is complete.");
  if (state.pendingEvent) throw new Error("Resolve your founder moment first.");
  if (state.simulation.points <= 0)
    throw new Error(
      "No management orders remain this week. Advance the week to replenish them.",
    );
}
export function manageDistrict(state, command) {
  requirePoint(state);
  const next = structuredClone(state),
    sim = next.simulation;
  let cost = 0,
    title = "",
    feedback = "",
    learning = "",
    expense = true;
  if (command.type === "build") {
    const definition = facilities[command.facility];
    if (
      !Object.hasOwn(facilities, command.facility) ||
      command.facility === "hq" ||
      !plots.some((p) => p.id === command.plotId)
    )
      throw new Error("Choose an available plot and facility.");
    if (sim.buildings.some((b) => b.plotId === command.plotId))
      throw new Error("This plot is already occupied.");
    cost = definition.cost;
    sim.buildings.push({
      plotId: command.plotId,
      type: command.facility,
      level: 0,
      pendingLevel: 1,
      readyWeek: state.week + definition.duration,
    });
    title = `Commissioned ${definition.name}`;
    feedback = `Construction on ${command.plotId} completes at the start of week ${state.week + definition.duration}. Upkeep and benefits begin when it opens.`;
    learning =
      "Capacity investment takes time. Place complementary facilities together and finance the operating cost, not just construction.";
  } else if (command.type === "upgrade") {
    const b = sim.buildings.find((item) => item.plotId === command.plotId);
    if (!b || b.pendingLevel || b.level >= facilities[b.type].max)
      throw new Error("This facility cannot be upgraded now.");
    cost = round(facilities[b.type].cost * (0.8 + b.level * 0.4));
    b.pendingLevel = b.level + 1;
    b.readyWeek = state.week + facilities[b.type].duration;
    title = `Upgrading ${facilities[b.type].name}`;
    feedback = `The existing level keeps working. Level ${b.pendingLevel} opens in week ${b.readyWeek}.`;
    learning =
      "Expanding the wrong part of a system does not remove its bottleneck. Check labor, supply and dispatch together.";
  } else if (command.type === "hire") {
    if (sim.employees >= 8)
      throw new Error(
        "This district supports at most eight employees plus the founders.",
      );
    sim.employees++;
    cost = 250;
    if (next.compliance.workforceSince === null)
      next.compliance.workforceSince = state.week;
    title = "Hired a district colleague";
    feedback =
      "Recruitment costs $250 now; payroll adds $180 every week. Assign your new colleague to a role. Review the employment file at City hall.";
    learning =
      "Hiring adds a recurring obligation even when a person is unassigned. Employment duties apply to the whole workforce.";
  } else if (command.type === "assign") {
    const allocations = command.assignments;
    if (
      !allocations ||
      !roles.every(
        (r) =>
          Number.isSafeInteger(allocations[r.id]) &&
          allocations[r.id] >= 0 &&
          allocations[r.id] <= 10,
      ) ||
      Object.values(allocations).reduce((a, b) => a + b, 0) >
        2 + sim.employees ||
      Object.keys(allocations).length !== roles.length
    )
      throw new Error(
        "Assignments must be whole people within your available team.",
      );
    sim.assignments = { ...allocations };
    title = "Reassigned the district team";
    feedback =
      "The new assignments apply to this week's operations. Unassigned employees still receive their wage.";
    learning =
      "People are a scarce resource. Moving someone to production trades off research, sales or customer care.";
  } else if (command.type === "order") {
    const supplier = suppliers.find((s) => s.id === command.supplier);
    const quantity = command.quantity;
    if (
      !supplier ||
      !Number.isSafeInteger(quantity) ||
      quantity < 10 ||
      quantity > 300
    )
      throw new Error("Order between 10 and 300 whole units.");
    const stats = districtStats(state);
    const booked =
      sim.inventory.units + sim.pipeline.reduce((n, o) => n + o.quantity, 0);
    if (booked + quantity > stats.storage)
      throw new Error(
        "Not enough storage for stock and outstanding orders. Expand a depot or order less.",
      );
    const base =
      state.ventureId === "taskbird" ? 2 : state.ventureId === "loop" ? 7 : 10;
    cost = round(
      quantity * base * (1 - state.costReduction) * supplier.multiplier,
    );
    expense = false;
    sim.pipeline.push({
      id: `order-${++sim.orderSequence}`,
      supplier: supplier.id,
      quantity,
      cost,
      arrivalWeek: state.week + supplier.lead,
    });
    sim.weeklyProcurement = round(sim.weeklyProcurement + cost);
    cost = round(cost * (1 + indirectRate(state)));
    title = `Ordered ${quantity} service units`;
    feedback = `Paid ${cost.toFixed(2)} USD now. ${supplier.lead ? `Stock becomes usable in week ${state.week + supplier.lead}.` : "Express stock can be used at this week's close."} Unsold stock remains an inventory asset; sold units become cost of goods sold.`;
    learning =
      "Purchases consume cash before the sale. Buying inventory and recognizing its expense happen at different times.";
  } else if (command.type === "position") {
    if (
      !positions.some((p) => p.id === command.position) ||
      command.position === sim.position
    )
      throw new Error("Choose a different market position.");
    sim.position = command.position;
    title = "Changed market position";
    feedback = `${positions.find((p) => p.id === command.position).name} applies immediately. Position changes demand and retention; it does not change your price automatically.`;
    learning =
      "A position is a set of tradeoffs. Compare customer fit, price, service quality and competitors together.";
  } else if (command.type === "contract") {
    const offer = offeredContracts(state).find(
      (c) => c.id === command.contractId,
    );
    if (
      !offer ||
      sim.contracts.some((c) => c.id === offer.id) ||
      sim.contracts.filter((c) => c.status === "active").length >= 2
    )
      throw new Error(
        "That contract is unavailable or two contracts are already active.",
      );
    if (
      !state.launched ||
      !countryReadiness(state).canLaunch ||
      state.quality < offer.requiredQuality
    )
      throw new Error(
        `Launch legally and reach ${offer.requiredQuality} quality before signing.`,
      );
    sim.contracts.push({ ...offer, status: "active", signedWeek: state.week });
    title = `Signed ${offer.name}`;
    feedback = `Deliver ${offer.quantity} units in week ${offer.dueWeek}. There is no advance payment. Subscribers are served first; each missing contract unit costs $${offer.penaltyPerUnit}.`;
    learning =
      "An order is a delivery obligation, not cash in the bank. Reserve inventory and capacity before accepting a deadline.";
  } else throw new Error("Choose a valid district order.");
  if (availableCash(state) < cost)
    throw new Error(
      "There is not enough available cash after tax reserves for this order.",
    );
  next.cash = round(next.cash - cost);
  if (expense) next.spend = round(next.spend + cost);
  sim.points--;
  const entry = {
    id: `district-${state.week}-${state.log.length}`,
    type: "management",
    week: state.week,
    title,
    category: "District operations",
    cost,
    feedback,
    learning,
    lesson:
      command.type === "position"
        ? "growth"
        : command.type === "hire" || command.type === "assign"
          ? "team"
          : "economics",
  };
  next.log = [entry, ...state.log];
  return { state: next, result: entry };
}
export function districtObjectives(state) {
  const sim = state.simulation;
  if (!sim) return [];
  return [
    {
      name: "Open for business",
      detail: "Launch with an operating file",
      complete: state.launched && countryReadiness(state).canLaunch,
    },
    {
      name: "Build a connected district",
      detail: "Activate a depot beside a studio",
      complete: districtStats(state).adjacency > 0,
    },
    {
      name: "Keep your promises",
      detail: "Fulfill one trade contract",
      complete: sim.contracts.some((c) => c.status === "fulfilled"),
    },
    {
      name: "Serve the neighborhood",
      detail: "Deliver 120 units across the season",
      complete: sim.totalFulfilled >= 120,
    },
    {
      name: "Build a viable operation",
      detail: "Two weeks of positive operating profit",
      complete:
        state.history.filter((h) => h.week > 0 && h.profit > 0).length >= 2,
    },
  ];
}
export function validateSimulation(sim) {
  if (sim === null || sim === undefined) return true; // preserved classic saves
  const integer = (n, a, b = 1000000) =>
    Number.isSafeInteger(n) && n >= a && n <= b;
  const money = (n) => Number.isFinite(n) && n >= 0 && n <= 1e10;
  if (
    !sim ||
    sim.version !== SIM_VERSION ||
    !integer(sim.startedWeek, 1, 13) ||
    !integer(sim.points, 0, MANAGEMENT_POINTS) ||
    !integer(sim.employees, 0, 8) ||
    !integer(sim.orderSequence, 0) ||
    !integer(sim.totalFulfilled, 0) ||
    !integer(sim.totalMissed, 0)
  )
    return false;
  if (
    !positions.some((p) => p.id === sim.position) ||
    !sim.assignments ||
    !roles.every((r) => integer(sim.assignments[r.id], 0, 10)) ||
    Object.keys(sim.assignments).length !== 4 ||
    Object.values(sim.assignments).reduce((a, b) => a + b, 0) >
      2 + sim.employees
  )
    return false;
  if (
    !sim.inventory ||
    !integer(sim.inventory.units, 0) ||
    !money(sim.inventory.value) ||
    (!sim.inventory.units && sim.inventory.value !== 0) ||
    !money(sim.weeklyProcurement)
  )
    return false;
  if (
    !Array.isArray(sim.buildings) ||
    sim.buildings.length > 9 ||
    new Set(sim.buildings.map((b) => b?.plotId)).size !==
      sim.buildings.length ||
    sim.buildings.filter(
      (b) => b.type === "hq" && b.level === 1 && b.pendingLevel === null,
    ).length !== 1 ||
    !sim.buildings.every(
      (b) =>
        b &&
        plots.some((p) => p.id === b.plotId) &&
        Object.hasOwn(facilities, b.type) &&
        integer(b.level, 0, facilities[b.type].max) &&
        integer(b.readyWeek, 1, 15) &&
        (b.pendingLevel === null
          ? b.level > 0
          : integer(
              b.pendingLevel,
              b.level + 1,
              Math.min(facilities[b.type].max, b.level + 1),
            )),
    )
  )
    return false;
  if (
    !Array.isArray(sim.pipeline) ||
    sim.pipeline.length > 36 ||
    new Set(sim.pipeline.map((o) => o?.id)).size !== sim.pipeline.length ||
    !sim.pipeline.every(
      (o) =>
        o &&
        typeof o.id === "string" &&
        suppliers.some((s) => s.id === o.supplier) &&
        integer(o.quantity, 10, 300) &&
        money(o.cost) &&
        integer(o.arrivalWeek, 1, 14),
    )
  )
    return false;
  if (
    !Array.isArray(sim.contracts) ||
    sim.contracts.length > 20 ||
    new Set(sim.contracts.map((c) => c?.id)).size !== sim.contracts.length ||
    sim.contracts.filter((c) => c.status === "active").length > 2 ||
    !sim.contracts.every(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        integer(c.quantity, 1, 300) &&
        money(c.price) &&
        integer(c.dueWeek, 3, 12) &&
        integer(c.signedWeek, 1, 10) &&
        c.dueWeek === c.signedWeek + 2 &&
        ["active", "fulfilled", "shortfall"].includes(c.status) &&
        integer(c.requiredQuality, 0, 100) &&
        money(c.penaltyPerUnit) &&
        (c.status === "active" ||
          (integer(c.delivered, 0, c.quantity) &&
            money(c.grossSales) &&
            money(c.penalty))),
    )
  )
    return false;
  if (
    !Array.isArray(sim.rivals) ||
    sim.rivals.length !== 2 ||
    !sim.rivals.every(
      (r) =>
        r &&
        typeof r.id === "string" &&
        typeof r.name === "string" &&
        ["value", "premium"].includes(r.stance) &&
        Number.isFinite(r.share) &&
        r.share >= 8 &&
        r.share <= 65 &&
        integer(r.quality, 0, 100),
    )
  )
    return false;
  return (
    sim.lastTick === null ||
    (sim.lastTick &&
      integer(sim.lastTick.week, 1, 12) &&
      ["served", "sold", "missed", "spoiled", "overflow"].every((k) =>
        integer(sim.lastTick[k], 0),
      ) &&
      money(sim.lastTick.procurement) &&
      money(sim.lastTick.inventoryValue) &&
      typeof sim.lastTick.bottleneck === "string" &&
      Array.isArray(sim.lastTick.contractResults))
  );
}
