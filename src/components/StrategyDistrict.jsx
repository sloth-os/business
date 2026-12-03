import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Hammer,
  Users,
  Package,
  TrendingUp,
  ScrollText,
  X,
  Check,
  Flag,
  AlertTriangle,
  Clock3,
  Coins,
  ChevronRight,
  FlaskConical,
  Boxes,
  Truck,
  Store,
  Building2,
  Sparkles,
  ShieldCheck,
  BookOpen,
  CalendarDays,
} from "lucide-react";
import StrategyWorld from "./StrategyWorld.jsx";
import {
  money,
  projectWeek,
  availableCash,
  indirectRate,
  recommendedActions,
  actionAvailability,
} from "../engine.js";
import {
  facilities,
  plots,
  roles,
  suppliers,
  positions,
  districtStats,
  offeredContracts,
  marketOutlook,
  districtObjectives,
} from "../simulation.js";
import "../strategy.css";

const icons = {
  hq: Flag,
  workshop: Hammer,
  warehouse: Boxes,
  shop: Store,
  lab: FlaskConical,
  dispatch: Truck,
};
const tabs = [
  { id: "build", name: "Build", icon: Hammer },
  { id: "crew", name: "Crew", icon: Users },
  { id: "supply", name: "Supply", icon: Package },
  { id: "market", name: "Market", icon: TrendingUp },
  { id: "contracts", name: "Contracts", icon: ScrollText },
  { id: "plan", name: "Plan", icon: CalendarDays },
];
export default function StrategyDistrict({
  game,
  phase,
  active,
  open,
  navigate,
  onManage,
}) {
  const [selected, setSelected] = useState("P1"),
    [panel, setPanel] = useState(null),
    [allocations, setAllocations] = useState(game.simulation.assignments),
    [supplier, setSupplier] = useState("local"),
    [quantity, setQuantity] = useState(20);
  const sim = game.simulation,
    stats = districtStats(game),
    outlook = marketOutlook(game),
    objectives = districtObjectives(game);
  const forecast = useMemo(() => projectWeek(game), [game]);
  const tick = forecast.operations;
  const plot = plots.find((p) => p.id === selected),
    building = sim.buildings.find((b) => b.plotId === selected),
    definition = building && facilities[building.type];
  const selectedSupplier = suppliers.find((s) => s.id === supplier);
  const baseCost =
    game.ventureId === "taskbird" ? 2 : game.ventureId === "loop" ? 7 : 10;
  const orderCost =
    quantity *
    baseCost *
    (1 - game.costReduction) *
    selectedSupplier.multiplier;
  const blocked = game.finished || !!game.pendingEvent || sim.points === 0;
  const slotsUsed =
    sim.inventory.units + sim.pipeline.reduce((n, o) => n + o.quantity, 0);
  const nextExperiment =
    game.week === 1 && game.actionsLeft === 2
      ? "interview"
      : recommendedActions(game).find((a) => !actionAvailability(game, a))
          ?.id || "interview";
  useEffect(() => {
    const key = (event) => {
      if (
        !active ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target.closest("input,textarea,select,[contenteditable=true]")
      )
        return;
      const tab = tabs[Number(event.key) - 1];
      if (tab) {
        event.preventDefault();
        setPanel(tab.id);
        if (tab.id === "crew") setAllocations({ ...sim.assignments });
      }
      if (event.key === "Escape") setPanel(null);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [active, sim.assignments]);
  function command(input) {
    onManage(input);
  }
  function choosePlot(id) {
    setSelected(id);
    setPanel("build");
  }
  function choosePanel(id) {
    setPanel(panel === id ? null : id);
    if (id === "crew") setAllocations({ ...sim.assignments });
  }
  return (
    <>
      <StrategyWorld
        game={game}
        phase={phase}
        selected={selected}
        onSelect={choosePlot}
        active={active}
      />
      <aside className="sim-command" aria-label="District command">
        <div className="sim-kicker">
          <span className="sim-live-dot" /> STRATEGY / MANAGEMENT SIM
        </div>
        <h1>
          {game.finished
            ? "Your district, your legacy."
            : "Let’s build something real."}
        </h1>
        <p className="sim-intro">
          Build a place. Keep a promise.
          <br />
          Make the whole system work.
        </p>
        <div className="sim-order-budget">
          <span>MANAGEMENT ORDERS</span>
          <strong>
            {[0, 1, 2].map((i) => (
              <i key={i} className={i < sim.points ? "available" : ""} />
            ))}{" "}
            {sim.points}
            <small>/ 3</small>
          </strong>
        </div>
        <div className="sim-system-flow" aria-label="Supply chain forecast">
          <MiniStat
            icon={Package}
            name="Stock"
            value={sim.inventory.units}
            unit="ready"
          />
          <ChevronRight size={12} />
          <MiniStat
            icon={Hammer}
            name="Make"
            value={stats.production}
            unit="/ week"
          />
          <ChevronRight size={12} />
          <MiniStat
            icon={Truck}
            name="Deliver"
            value={stats.logistics}
            unit="/ week"
          />
        </div>
        <div className="sim-bottleneck">
          <AlertTriangle size={15} />
          <span>
            LIMITING FACTOR<strong>{tick.bottleneck}</strong>
          </span>
          <button
            aria-label="Inspect limiting factor"
            onClick={() =>
              setPanel(tick.bottleneck === "Stock shortage" ? "supply" : "crew")
            }
          >
            <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="sim-forecast">
          <span>
            THIS WEEK'S FORECAST <i>LIVE</i>
          </span>
          <div>
            <small>Fulfilled subscribers</small>
            <strong>
              {tick.served} <em>/ {forecast.customers}</em>
            </strong>
          </div>
          <div>
            <small>Operating result</small>
            <strong className={forecast.profit < 0 ? "negative" : "positive"}>
              {money(forecast.profit)}
            </strong>
          </div>
          <div>
            <small>Cash after tax reserve</small>
            <strong>{money(forecast.availableCash)}</strong>
          </div>
        </div>
        <button
          className="sim-main-action"
          onClick={() =>
            open(
              game.finished
                ? "assessment"
                : game.actionsLeft
                  ? "action"
                  : "endweek",
              { actionId: nextExperiment },
            )
          }
          disabled={!!game.pendingEvent}
        >
          {game.finished
            ? "See your founder reflection"
            : game.week === 1 && game.actionsLeft === 2
              ? "Make your first move"
              : game.actionsLeft
                ? "Research & experiments"
                : "Review this week"}
          <ArrowUpRight size={16} />
        </button>
        <button
          className="sim-sub-action"
          aria-label="Explore all experiments"
          onClick={() => open("allactions")}
        >
          Explore all experiments <span>{game.actionsLeft} / 2</span>
          <ArrowRight size={14} />
        </button>
        <div className="sim-goal">
          <Flag size={13} />
          <span>
            {objectives.filter((o) => o.complete).length} / {objectives.length}{" "}
            district objectives
          </span>
          <button
            aria-label="View district objectives"
            onClick={() => setPanel("objectives")}
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </aside>
      <div className="sim-market-weather">
        <span className="sim-kicker">
          WEEK {String(Math.min(game.week, 12)).padStart(2, "0")} · MARKET
          OUTLOOK
        </span>
        <strong>
          {outlook.label}
          <TrendingUp size={16} />
        </strong>
        <p>
          Seasonal demand ×{outlook.season.toFixed(2)}
          <span>Rivals are adapting</span>
        </p>
      </div>
      <div className="sim-map-caption" aria-hidden="true">
        THE FOUNDER'S DISTRICT <span>EST. THIS WEEK</span>
      </div>
      <nav className="sim-toolbar" aria-label="District management">
        <span className="sim-toolbar-label">COMMAND</span>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            aria-pressed={panel === tab.id}
            onClick={() => choosePanel(tab.id)}
          >
            <tab.icon size={19} />
            <span>{tab.name}</span>
            {tab.id === "supply" && tick.unserved > 0 && <i />}
          </button>
        ))}
      </nav>
      {sim.lastTick && (
        <div className="sim-last-tick">
          <span>LAST WEEK</span>
          {sim.lastTick.sold} units delivered <i /> {sim.lastTick.missed} missed{" "}
          <i /> {sim.lastTick.spoiled} spoiled
        </div>
      )}
      {panel && (
        <aside className="sim-inspector" aria-label="District inspector">
          <header>
            <span className="sim-kicker">
              DISTRICT CONTROL / {panel.toUpperCase()}
            </span>
            <button
              aria-label="Close district controls"
              onClick={() => setPanel(null)}
            >
              <X size={17} />
            </button>
          </header>
          <div
            className="sim-inspector-body"
            tabIndex={0}
            role="region"
            aria-label="District control details"
          >
            {blocked && (
              <p className="sim-warning">
                <Clock3 size={15} />
                {game.finished
                  ? "The season is complete. Review your district and start a new campaign to play again."
                  : game.pendingEvent
                    ? "Resolve the incoming founder moment to continue."
                    : "All management orders are committed. They refresh next week."}
              </p>
            )}
            {panel === "build" && (
              <>
                <div className="sim-panel-title">
                  <span className="sim-number">{selected}</span>
                  <div>
                    <h2>{plot.name}</h2>
                    <p>
                      {building
                        ? building.pendingLevel
                          ? `Construction · ready week ${building.readyWeek}`
                          : `${definition.name} · level ${building.level}`
                        : "Available development site"}
                    </p>
                  </div>
                </div>
                <div
                  className="sim-lot-selector"
                  aria-label="Choose a district plot"
                >
                  {plots.map((p) => (
                    <button
                      key={p.id}
                      aria-label={`Choose plot ${p.id}`}
                      aria-pressed={selected === p.id}
                      onClick={() => setSelected(p.id)}
                    >
                      {p.id}
                      {sim.buildings.some((b) => b.plotId === p.id) && <i />}
                    </button>
                  ))}
                </div>
                {building ? (
                  <div className="sim-building-detail">
                    <Building2 size={34} />
                    <h3>{definition.name}</h3>
                    <p>{definition.description}</p>
                    <div className="sim-pair">
                      <span>Upkeep at current level</span>
                      <strong>
                        {money(definition.upkeep * building.level)} / week
                      </strong>
                    </div>
                    {building.pendingLevel ? (
                      <div className="sim-construction">
                        <Hammer size={18} />
                        <span>
                          Level {building.pendingLevel} opens in week{" "}
                          {building.readyWeek}.{" "}
                          {building.level
                            ? "Current capacity remains available."
                            : "No capacity until construction completes."}
                        </span>
                      </div>
                    ) : building.level < definition.max ? (
                      <button
                        className="sim-button"
                        disabled={
                          blocked ||
                          availableCash(game) <
                            definition.cost * (0.8 + building.level * 0.4)
                        }
                        onClick={() =>
                          command({ type: "upgrade", plotId: selected })
                        }
                      >
                        Upgrade to level {building.level + 1}
                        <span>
                          {money(
                            definition.cost * (0.8 + building.level * 0.4),
                          )}
                        </span>
                      </button>
                    ) : (
                      <p className="sim-note">
                        This facility is at its maximum level.
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <p className="sim-note">
                      Select a facility. Building commits one management order;
                      opening takes time.
                    </p>
                    <div className="sim-build-list">
                      {Object.entries(facilities)
                        .filter(([id]) => id !== "hq")
                        .map(([id, f]) => {
                          const Symbol = icons[id];
                          return (
                            <article key={id}>
                              <div
                                className={`sim-facility-icon facility-${id}`}
                              >
                                <Symbol size={23} />
                              </div>
                              <div>
                                <h3>{f.name}</h3>
                                <p>{f.description}</p>
                                <small>
                                  <Clock3 size={11} />
                                  {f.duration} week{f.duration > 1 ? "s" : ""}{" "}
                                  <span>+{money(f.upkeep)}/wk upkeep</span>
                                </small>
                                <button
                                  className="sim-button"
                                  disabled={
                                    blocked || availableCash(game) < f.cost
                                  }
                                  onClick={() =>
                                    command({
                                      type: "build",
                                      facility: id,
                                      plotId: selected,
                                    })
                                  }
                                >
                                  Build {f.name}
                                  <strong>{money(f.cost)}</strong>
                                </button>
                              </div>
                            </article>
                          );
                        })}
                    </div>
                  </>
                )}
                <div className="sim-teaching">
                  <Sparkles size={18} />
                  <p>
                    <strong>Proximity pays.</strong> Place a depot beside a
                    studio for +8 production slots; beside dispatch for +10
                    delivery slots. Slots sharing an edge are neighbors.
                  </p>
                </div>
              </>
            )}
            {panel === "crew" && (
              <>
                <PanelTitle
                  icon={Users}
                  title="People make it work."
                  text="Assign your two founders and hired colleagues. One person, one role."
                />
                <div className="sim-three-stats">
                  <div>
                    <strong>{stats.staff}</strong>
                    <span>Total people</span>
                  </div>
                  <div>
                    <strong>{stats.staff - stats.assigned}</strong>
                    <span>Unassigned</span>
                  </div>
                  <div>
                    <strong>{money(stats.wages)}</strong>
                    <span>Weekly payroll</span>
                  </div>
                </div>
                <div className="sim-role-list">
                  {roles.map((role) => (
                    <label key={role.id}>
                      <span>
                        <strong>{role.name}</strong>
                        <small>{role.description}</small>
                      </span>
                      <input
                        aria-label={`${role.name} staff`}
                        type="number"
                        min="0"
                        max={stats.staff}
                        value={allocations[role.id]}
                        onChange={(e) =>
                          setAllocations({
                            ...allocations,
                            [role.id]: Math.max(
                              0,
                              Math.min(
                                stats.staff,
                                Number(e.target.value) || 0,
                              ),
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
                <p className="sim-note">
                  Planned:{" "}
                  {Object.values(allocations).reduce((a, b) => a + b, 0)} /{" "}
                  {stats.staff} people. Founders have no separate salary; wages
                  apply to every hired colleague.
                </p>
                <button
                  className="sim-button"
                  disabled={
                    blocked ||
                    Object.values(allocations).reduce((a, b) => a + b, 0) >
                      stats.staff
                  }
                  onClick={() =>
                    command({ type: "assign", assignments: allocations })
                  }
                >
                  Apply staff assignments<span>1 order</span>
                </button>
                <div className="sim-divider" />
                <h3>Grow the team</h3>
                <p className="sim-note">
                  Recruitment: $250 once. Payroll: $180 per week, starting this
                  week. Employment obligations apply even while a colleague is
                  unassigned.
                </p>
                <button
                  className="sim-button"
                  disabled={
                    blocked || sim.employees >= 8 || availableCash(game) < 250
                  }
                  onClick={() => command({ type: "hire" })}
                >
                  Hire a colleague<span>$250 + $180/wk</span>
                </button>
                <button
                  className="sim-text-button"
                  onClick={() => navigate("policy")}
                >
                  <ShieldCheck size={15} />
                  Review employment obligations
                  <ArrowUpRight size={14} />
                </button>
                <div className="sim-teaching">
                  <FlaskConical size={18} />
                  <p>
                    <strong>Opportunity cost is real.</strong> Research
                    currently adds {stats.research} quality and {stats.insight}{" "}
                    insight at week close. Moving researchers to production
                    gives up that learning.
                  </p>
                </div>
              </>
            )}
            {panel === "supply" && (
              <>
                <PanelTitle
                  icon={Package}
                  title="Cash becomes stock."
                  text={
                    game.ventureId === "taskbird"
                      ? "Service units represent prepaid hosting and fulfillment credits. They do not spoil."
                      : "Inputs are prepaid and consumed when you serve an order. Plan for lead time."
                  }
                />
                <div className="sim-three-stats">
                  <div>
                    <strong>{sim.inventory.units}</strong>
                    <span>In stock</span>
                  </div>
                  <div>
                    <strong>
                      {sim.pipeline.reduce((n, o) => n + o.quantity, 0)}
                    </strong>
                    <span>On order</span>
                  </div>
                  <div>
                    <strong>{stats.storage}</strong>
                    <span>Stock limit</span>
                  </div>
                </div>
                <div className="sim-pair">
                  <span>Inventory asset at cost</span>
                  <strong>{money(sim.inventory.value)}</strong>
                </div>
                <label className="sim-form-label">
                  Supplier
                  <select
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="sim-note">
                  {selectedSupplier.description}. All arrivals are usable at
                  that week's close.
                </p>
                <label className="sim-form-label">
                  Order quantity
                  <input
                    type="number"
                    min="10"
                    max="300"
                    step="10"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                </label>
                <div className="sim-pair">
                  <span>Purchase cost before input VAT/GST</span>
                  <strong>{money(orderCost)}</strong>
                </div>
                <div className="sim-pair">
                  <span>Cash due now, including input VAT/GST</span>
                  <strong>{money(orderCost * (1 + indirectRate(game)))}</strong>
                </div>
                <button
                  className="sim-button"
                  disabled={
                    blocked ||
                    availableCash(game) <
                      orderCost * (1 + indirectRate(game)) ||
                    quantity < 10 ||
                    quantity > 300 ||
                    !Number.isInteger(quantity) ||
                    slotsUsed + quantity > stats.storage
                  }
                  onClick={() => command({ type: "order", supplier, quantity })}
                >
                  Order supply units<span>1 order</span>
                </button>
                {slotsUsed + quantity > stats.storage && (
                  <p className="sim-warning">
                    Stock and open orders exceed storage. Build a depot or
                    reduce quantity.
                  </p>
                )}
                <h3 className="sim-section-title">Incoming deliveries</h3>
                {sim.pipeline.length ? (
                  sim.pipeline.map((o) => (
                    <div key={o.id} className="sim-incoming">
                      <Truck size={18} />
                      <span>
                        <strong>
                          {o.quantity} units ·{" "}
                          {suppliers.find((s) => s.id === o.supplier)?.name}
                        </strong>
                        <small>
                          Week {o.arrivalWeek} · {money(o.cost)} net cost ·
                          prepaid
                        </small>
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="sim-note">
                    No incoming stock. A local order takes one week; express
                    supply can be used at this week's close.
                  </p>
                )}
                <div className="sim-teaching">
                  <Coins size={18} />
                  <p>
                    <strong>Cash ≠ expense.</strong> You pay when you order.
                    Stock becomes an expense when used; unsold stock remains an
                    asset.{" "}
                    {game.ventureId === "morrow"
                      ? "8% of remaining produce spoils at each week close, rounded down."
                      : "These service units do not expire in this scenario."}
                  </p>
                </div>
              </>
            )}
            {panel === "market" && (
              <>
                <PanelTitle
                  icon={TrendingUp}
                  title="Choose your ground."
                  text="A market has alternatives. Position your offer and anticipate how the competition will react."
                />
                <div className="sim-market-factors">
                  <div>
                    <span>Season</span>
                    <strong>×{outlook.season.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span>Rival pressure</span>
                    <strong>×{outlook.pressure.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span>Position</span>
                    <strong>×{outlook.positioning.toFixed(2)}</strong>
                  </div>
                </div>
                {positions.map((p) => (
                  <article
                    className={`sim-position ${p.id === sim.position ? "chosen" : ""}`}
                    key={p.id}
                  >
                    <h3>
                      {p.name}
                      {p.id === sim.position && <Check size={15} />}
                    </h3>
                    <p>{p.description}</p>
                    <button
                      disabled={blocked || p.id === sim.position}
                      onClick={() =>
                        command({ type: "position", position: p.id })
                      }
                    >
                      {p.id === sim.position
                        ? "Current strategy"
                        : "Adopt this position"}
                      {p.id !== sim.position && <ArrowUpRight size={14} />}
                    </button>
                  </article>
                ))}
                <h3 className="sim-section-title">Rival intelligence</h3>
                {sim.rivals.map((r) => (
                  <div className="sim-rival" key={r.id}>
                    <span className="sim-rival-mark">{r.name.slice(0, 1)}</span>
                    <div>
                      <strong>{r.name}</strong>
                      <small>
                        {r.stance} position · quality {r.quality}
                      </small>
                      <div className="sim-share-track">
                        <i style={{ width: `${r.share}%` }} />
                      </div>
                    </div>
                    <span>
                      {r.share}%<small>pressure index</small>
                    </span>
                  </div>
                ))}
                <p className="sim-note">
                  Rival indices are fictional pressure measures, not parts of a
                  market-share pie. Each rival adapts weekly to your acquisition
                  and position. The seasonal schedule is fixed for fair replay.
                </p>
                <button
                  className="sim-text-button"
                  onClick={() => open("action", { actionId: "pricing" })}
                >
                  Run a pricing experiment
                  <ArrowUpRight size={15} />
                </button>
              </>
            )}
            {panel === "contracts" && (
              <>
                <PanelTitle
                  icon={ScrollText}
                  title="A promise with a deadline."
                  text="Trade orders add revenue and risk. Subscribers take priority; reserve stock and production for the contract."
                />
                <h3 className="sim-section-title">Your commitments</h3>
                {sim.contracts.length ? (
                  sim.contracts.map((c) => (
                    <div className={`sim-contract ${c.status}`} key={c.id}>
                      <h3>
                        {c.name}
                        <span>{c.status}</span>
                      </h3>
                      <p>
                        {c.quantity} units · due week {c.dueWeek} ·{" "}
                        {money(c.price)} / unit
                      </p>
                      {c.status !== "active" && (
                        <small>
                          {c.delivered} delivered · {money(c.grossSales)} gross
                          sales · {money(c.penalty)} shortfall charge
                        </small>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="sim-note">
                    No contracts signed. An accepted order provides no advance
                    cash.
                  </p>
                )}
                <h3 className="sim-section-title">This week's opportunities</h3>
                {offeredContracts(game).map((c) => (
                  <article className="sim-contract" key={c.id}>
                    <h3>{c.name}</h3>
                    <div className="sim-contract-amount">
                      {money(c.quantity * c.price)}
                      <small>gross on full delivery</small>
                    </div>
                    <p>
                      {c.quantity} units · due W{c.dueWeek} · quality{" "}
                      {c.requiredQuality}+
                    </p>
                    <small>
                      Missing units: ${c.penaltyPerUnit} each. No automatic
                      replenishment.
                    </small>
                    <button
                      className="sim-button"
                      disabled={
                        blocked ||
                        !game.launched ||
                        game.quality < c.requiredQuality ||
                        sim.contracts.some((s) => s.id === c.id) ||
                        sim.contracts.filter((s) => s.status === "active")
                          .length >= 2
                      }
                      onClick={() =>
                        command({ type: "contract", contractId: c.id })
                      }
                    >
                      {sim.contracts.some((s) => s.id === c.id)
                        ? "Already signed"
                        : "Accept trade contract"}
                      <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
                {game.week > 10 && (
                  <p className="sim-note">
                    New contracts are closed for the season; there is no time
                    for a two-week delivery promise.
                  </p>
                )}
                <div className="sim-teaching">
                  <Clock3 size={18} />
                  <p>
                    <strong>Revenue follows delivery.</strong> Contract sales
                    and any shortfall charges enter the due week's ledger. A
                    contract is never counted as grant income or equity funding.
                  </p>
                </div>
              </>
            )}
            {panel === "plan" && (
              <>
                <PanelTitle
                  icon={CalendarDays}
                  title="Think a week ahead."
                  text="Construction, supply and commitments share one calendar. Orders happen now; their consequences arrive over time."
                />
                {Array.from(
                  { length: Math.min(4, 13 - game.week) },
                  (_, i) => game.week + i,
                ).map((week) => {
                  const opens = sim.buildings.filter(
                    (b) => b.pendingLevel && b.readyWeek === week,
                  );
                  const arrivals = sim.pipeline.filter(
                    (o) => o.arrivalWeek === week,
                  );
                  const commitments = sim.contracts.filter(
                    (c) => c.status === "active" && c.dueWeek === week,
                  );
                  return (
                    <section key={week} className="sim-calendar-week">
                      <h3>
                        Week {week}
                        <span>
                          {week === game.week
                            ? "CURRENT ORDERS"
                            : "PLANNING HORIZON"}
                        </span>
                      </h3>
                      <p>
                        Seasonal demand ×
                        {marketOutlook({ ...game, week }).season.toFixed(2)}
                      </p>
                      {opens.map((b) => (
                        <div key={b.plotId}>
                          <Hammer size={14} />
                          {facilities[b.type].name} level {b.pendingLevel} opens
                          · {b.plotId}
                        </div>
                      ))}
                      {arrivals.map((o) => (
                        <div key={o.id}>
                          <Package size={14} />
                          {o.quantity} prepaid supply units arrive
                        </div>
                      ))}
                      {commitments.map((c) => (
                        <div key={c.id}>
                          <ScrollText size={14} />
                          {c.name}: {c.quantity} units due
                        </div>
                      ))}
                      {!opens.length &&
                        !arrivals.length &&
                        !commitments.length && (
                          <small>
                            No scheduled construction, deliveries or contracts.
                          </small>
                        )}
                      {[4, 8, 12].includes(week) && (
                        <div>
                          <ShieldCheck size={14} />
                          Accelerated tax checkpoint · review City hall
                        </div>
                      )}
                    </section>
                  );
                })}
                <div className="sim-teaching">
                  <Clock3 size={18} />
                  <p>
                    <strong>Sequence the commitments.</strong> A depot opening
                    next week cannot hold an order placed today. Capacity
                    increases can arrive after a contract's deadline. Plan the
                    whole chain.
                  </p>
                </div>
                <button
                  className="sim-text-button"
                  onClick={() => setPanel("objectives")}
                >
                  <Flag size={15} />
                  View district objectives
                  <ArrowUpRight size={14} />
                </button>
                <button
                  className="sim-text-button"
                  onClick={() => open("strategyguide")}
                >
                  <BookOpen size={15} />
                  Read the strategy field manual
                  <ArrowUpRight size={14} />
                </button>
              </>
            )}
            {panel === "objectives" && (
              <>
                <PanelTitle
                  icon={Flag}
                  title="Build something that lasts."
                  text="Five strategic goals connect your district to a viable business. Finish the twelve-week season to reflect on your tradeoffs."
                />
                {objectives.map((o, i) => (
                  <div
                    className={`sim-objective ${o.complete ? "complete" : ""}`}
                    key={o.name}
                  >
                    <span>
                      {o.complete ? (
                        <Check size={17} />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    <div>
                      <h3>{o.name}</h3>
                      <p>{o.detail}</p>
                    </div>
                  </div>
                ))}
                <div className="sim-teaching">
                  <BookOpen size={18} />
                  <p>
                    <strong>Every system is a simplification.</strong> Building
                    costs are expensed immediately in this teaching model.
                    Inventory uses weighted-average cost; input VAT is modeled
                    at purchase. Real asset depreciation, payroll tax and credit
                    terms need fuller accounting.
                  </p>
                </div>
                <button
                  className="sim-text-button"
                  onClick={() => open("strategyguide")}
                >
                  Read the strategy field manual
                  <ArrowUpRight size={15} />
                </button>
              </>
            )}
          </div>
          <footer>
            <span>
              <Coins size={13} />
              {money(availableCash(game))} available
            </span>
            <span>{sim.points} management orders left</span>
          </footer>
        </aside>
      )}
    </>
  );
}
function MiniStat({ icon: Symbol, name, value, unit }) {
  return (
    <div>
      <span>
        <Symbol size={13} />
        {name}
      </span>
      <strong>
        {value}
        <small>{unit}</small>
      </strong>
    </div>
  );
}
function PanelTitle({ icon: Symbol, title, text }) {
  return (
    <div className="sim-panel-heading">
      <Symbol size={25} />
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
