# Foundry 2: strategy and business simulation

## Design thesis

The player should run an interconnected business, see the consequences in a place they built, and learn to diagnose the system. The result is a **turn-based economic SLG / SIM** built with **Phaser 3**, with a twelve-week season, persistent land, construction, workforce allocation, procurement, market positioning and delivery contracts. The founder curriculum remains part of the simulation: experiments change the offer and evidence; operations determine whether the company can keep its promise.

The intended experience is thoughtful tension, ownership of a growing neighborhood, and the satisfaction of finding and fixing a constraint. A week advances only when the player commits it. This supports reflection, phone play and classroom comparison while still creating pressure through deadlines, finite orders and recurring costs.

## Research and its application

The following primary sources were retrieved and read during this iteration on December 3, 2026. The design principles are adapted to an original educational game. Art, content, numerical parameters and behavior are original; they are not calibrated business forecasts.

| Reference                                                                                                                                    | Relevant finding                                                                                                                                     | Implementation                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Hunicke, LeBlanc and Zubek: MDA](https://users.cs.northwestern.edu/~hunicke/MDA.pdf)                                                        | Mechanics interact to produce dynamics and a player experience; small changes can cascade through a system.                                          | One treasury connects land, staff, experiments and stock. The forecast exposes the resulting constraint, rather than rewarding isolated button presses.                                          |
| [Factorio FFF #249: Dead end exploration](https://factorio.com/blog/post/fff-249)                                                            | The developers examine confusing duplication and persistence in blueprint tools, favoring clear, predictable operations and a shared action surface. | A persistent six-command bar, explicit plot selection, one-order operations and saved construction. The same action always has the same resource and timing convention.                          |
| [Capitalism Lab: Warehouses](https://www.capitalismlab.com/new-content/warehouse/)                                                           | Storage buffers connect supply to production and sales; storage and throughput serve different purposes.                                             | Separate stock, warehouse slots, staffed production and dispatch limits. Increasing storage alone does not create production or customer demand.                                                 |
| [Capitalism Lab: Pinned windows and freight breakdown](https://www.capitalismlab.com/pin-window-feature/)                                    | Keeping demand and supplier information visible reduces navigation and exposes a decision's cost components.                                         | Persistent supply-chain instruments and a live cash forecast remain visible while the player inspects a lot or places an order. Supplier premiums, lead time and net purchase cost are explicit. |
| [Capitalism Lab: Product class expertise](https://www.capitalismlab.com/product/)                                                            | Expertise differentiates management and competitors over time.                                                                                       | Two rivals have distinct positioning and quality. Their pressure responds weekly to the player's quality, acquisition and positioning. Research staff improve the player's capability over time. |
| [MIT Sloan: Operations Management lecture notes](https://ocw.mit.edu/courses/15-760a-operations-management-spring-2002/pages/lecture-notes/) | The course connects inventory, process analysis, quality, constraints and supply-chain design.                                                       | Bottlenecks, adjacency, lead times, capacity allocation and inventory valuation are connected systems with inspectable rules.                                                                    |
| [The Lean Startup: Methodology](https://theleanstartup.com/principles)                                                                       | Build–measure–learn requires actionable feedback and experiments that test assumptions.                                                              | The original two weekly founder actions remain separate from three operating orders. Interviews, prototypes and pricing experiments affect a business that must actually fulfill orders.         |
| [SBA: Plan your business / break-even](https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point)  | Contribution and fixed cost determine operating break-even; research and competitive analysis inform the business model.                             | Payroll and upkeep change operating break-even. Funding, grants, customer sales, inventory assets and tax are accounted for separately.                                                          |

The country references and eight original curriculum guides remain available in City hall and the Codex. The in-game **Plan → Read the strategy field manual** contains the operating rules, business interpretation and research references without requiring an external page to play.

## The two connected loops

```mermaid
flowchart LR
    A[Observe customers and competitors] --> B[Choose founder experiments]
    B --> C[Improve offer, evidence and price]
    C --> D[Plan district, crew and supply]
    D --> E[Commit the week]
    E --> F[Fulfill sales and contracts]
    F --> G[Reconcile cash, inventory, tax and trust]
    G --> A
```

**Strategic horizon:** decide where to invest, which position to defend, when to hire and which contracts are supportable. **Operating horizon:** assign people, buy enough stock with lead time, and inspect the constraint before closing the week.

A new company starts with $25,000 bank cash, two founders, one production studio, one HQ and 60 endowed input/service units. The input endowment is an opening asset rather than an invented receipt. There are nine permanent plots. Each week provides **three management orders** and **two founder actions**. Travel and opening a panel use neither. Unused orders expire. A pending founder event must be resolved before either kind of commitment.

## Facilities and geography

Plots form a three-by-three isometric grid. Only an edge shared in the underlying grid counts as adjacency. Phaser draws the terrain, building faces, roofs, windows, crane stages, people, vehicles, selection outline and day/night appearance as game objects. DOM plot pins offer equivalent keyboard and assistive-technology access.

| Facility          | Build cost | Opening delay | Weekly upkeep per level | Main effect                                                        |
| ----------------- | ---------: | ------------: | ----------------------: | ------------------------------------------------------------------ |
| Founder HQ        |    Endowed |     Immediate |                      $0 | Two founder roles; permanent HQ                                    |
| Production studio |     $1,700 |        1 week |                     $65 | +28 physical production slots per level                            |
| Supply depot      |     $1,100 |        1 week |                     $35 | +100 storage slots per level                                       |
| Market house      |     $1,500 |        1 week |                     $50 | +5 weekly demand per level when at least one person works in sales |
| Research atelier  |     $2,100 |       2 weeks |                     $70 | Amplifies staffed research                                         |
| Dispatch hub      |     $1,400 |        1 week |                     $45 | +30 delivery slots per level                                       |

Studios, depots, markets and dispatch can reach level three; labs can reach level two. An upgrade costs `base build cost × (0.8 + current level × 0.4)`. The current level works during its upgrade. A new facility contributes no capacity or upkeep until it opens. An opening at the start of week two affects week two's operations, never week one retroactively.

Each depot neighboring a studio adds eight production slots to that studio; each depot neighboring dispatch adds ten delivery slots. A staffed market beside a studio adds two demand. Links do not create free people, stock or customers.

## Workforce and constraints

Hiring costs $250 recruitment and $180 recurring weekly payroll. The cap is eight employees plus two founders. Unassigned employees still earn their wage. A management order applies a complete role allocation; fractions, negative allocations and assigning more people than exist are rejected.

- **Production:** 34 weekly units per assigned person. Legacy contractor/cofounder teammates also contribute production labor and retain their existing core overhead.
- **Sales:** two extra weekly demand per person and activates market-house demand.
- **Research:** two quality and one insight per person each week, amplified by labs to `quality = researchers × (2 + 2 × lab levels)` and `insight = researchers × (1 + lab levels)`.
- **Care:** reduces churn by 0.4 percentage points per assigned person. A fully served trading week can gain up to two trust points, depending on staffing.

```text
plant slots = 24 + 28 × studio levels + 8 × studio–depot neighbor pairs
staffed production = min(plant slots, 34 × production people)
dispatch slots = 40 + 30 × dispatch levels + 10 × dispatch–depot pairs
storage slots = 80 + 100 × depot levels
service capacity = min(core product capacity, staffed production, dispatch)
```

Overdue employment obligations apply one 20% restriction to service capacity. New hires establish an employment-file deadline through the existing country system. Payroll withholding, employer social charges and jurisdiction-specific wages remain outside the numerical model.

## Procurement and working capital

| Supplier            |    Lead time | Net unit-cost multiplier | Tradeoff                              |
| ------------------- | -----------: | -----------------------: | ------------------------------------- |
| Local cooperative   |       1 week |                     1.00 | Standard cost with a short wait       |
| Regional wholesaler |      2 weeks |                     0.78 | Lower cost ties up cash earlier       |
| Express supplier    | Current week |                     1.30 | Emergency availability reduces margin |

An order requires 10–300 whole units and available bank cash after protected tax reserves. Stock plus **all outstanding orders** must fit storage when ordered. Future construction cannot authorize storage that does not yet exist. Orders are prepaid; arrival transfers their net purchase value into inventory. Input VAT/GST is modeled at purchase using the scenario's direct-input rate.

Inventory is a single weighted-average-cost pool. A physical unit represents inputs for one subscription or contract unit. Taskbird uses prepaid hosting/service credits, with the same accounting convention. Morrow loses `floor(remaining units × 8%)` after weekly fulfillment; other ventures have no spoilage. Overflow is written off if a valid migrated or changed state exceeds capacity.

```text
weighted average cost = (opening inventory value + arriving net purchase value)
                        / (opening units + arriving units)
COGS = units served × weighted average cost
inventory writeoff = spoiled or discarded units × weighted average cost
closing inventory = opening inventory + arrivals − sales − spoilage − overflow
```

Purchases reduce bank cash when the order is placed, without becoming immediate operating expenses. COGS and writeoffs reduce profit at close. The weekly ledger therefore includes an **inventory cash adjustment**:

```text
inventory cash adjustment = COGS + inventory writeoffs − net purchases paid
weekly net cash = net sales + grants − operating costs − expensed commitments
                − enforcement − income tax paid
                + VAT collected − input VAT paid − VAT remitted
                + inventory cash adjustment
```

Closing bank cash adds back COGS and writeoffs from profit because purchase cash already left during the open week. It does not deduct procurement a second time. Income tax still follows taxable earnings, rather than treating unused inventory as an immediate deduction. Construction and recruitment are expensed immediately as an explicit teaching simplification; depreciation and capitalization are not modeled.

## Market and trade

Seasonality follows a public twelve-week schedule: `1.00, 1.05, 1.10, 0.95, 1.15, 1.20, 0.90, 0.85, 1.10, 1.25, 1.30, 1.15`. Plan shows the coming four weeks. Two rivals hold fictional pressure indices, not shares that must sum to 100%. Each updates based on player acquisition, competing position and relative quality. Their combined pressure modifies core acquisition demand.

- **Balanced:** standard demand and churn.
- **Value challenger:** +20% demand when at or below the venture's reference price; an above-reference offer receives a 0.85 position factor. Churn adds 0.5 percentage points.
- **Trusted specialist:** demand factor 0.85, improving to 1.10 at quality 55; churn falls by 1.5 percentage points.

Position never silently changes the posted price. Market houses add local demand only with sales staff. Existing subscribers churn before new acquisition; capacity limits new acquisition, while stock limits actual fulfillment. Unserved subscribers are not billed and reduce next week's trust by up to ten points.

Two trade offers appear each week through week ten. Small orders require 25 quality; larger ones require 45. A signed order is due two weeks later. Signing requires legal launch, creates no receipt, and uses one management order. Two contracts can be active. Subscribers are served first; contracts then consume remaining production, dispatch and stock in signing order. Delivered quantities create sales at the agreed VAT-inclusive price. Each missing unit creates a $2 contractual operating charge once, at deadline. These charges are separate from government enforcement and reduce operating profit and taxable income.

## Resolution and feedback

1. Read current staffing, opened buildings, obligations, country rates and market state.
2. Compute churn and new acquisition using the shared offer/price/evidence model and market factors.
3. Receive scheduled stock; enforce storage and physical service capacity.
4. Serve subscribers, then contracts due this week. Compute missed promises and charges.
5. Apply produce spoilage; value COGS and remaining stock.
6. Reconcile sales, payroll/upkeep, grants, expenses, input tax, corporate tax, payments and reserves.
7. Commit the report once. Apply research, service trust effects and rival adaptation.
8. Open construction scheduled for the next week, refresh both order budgets, and present any founder event.

A live preview uses exactly the same pure calculation as week close. Forecasting cannot mutate inventory or spend money. The report includes the limiting factor, fulfilled/missed subscribers, contract delivery, arrivals, spoilage, closing inventory, procurement and the financial bridge.

Five district objectives supplement the founder milestones: legal launch, a connected studio/depot, one fulfilled trade promise, 120 delivered units, and two weeks of positive operating profit. The final reflection reports these independently from the original curriculum score. A complete strategy from the untouched starting state is tested to establish that all five goals can be achieved within twelve weeks.

## UX and accessibility

The world occupies a fixed full-screen game surface. A floating command bar opens Build, Crew, Supply, Market, Contracts and Plan. Desktop instruments remain visible beside the world; phone controls become a compact forecast and bottom command bar. Every plot is also selectable inside the build panel. Camera drag, zoom buttons, wheel zoom, day/night, optional sound and fullscreen remain available.

Keys **1–6** open operating panels; **Escape** closes them. Existing **H/M/B/L/J/C/?** shortcuts open the world, founder objectives, blueprint, policy, journal, codex and help. Shortcuts are suppressed while typing or inside a modal. Scrollable inspectors are keyboard-focusable. Phaser sleeps while a dossier or modal obscures the scene, and reduced-motion preferences suppress moving people and traffic.

## Persistence and verification

`src/simulation.js` owns pure operations rules. `src/engine.js` integrates the financial and weekly transitions. Rendering never owns accounting. The save validator checks bounded labor, valid plots, buildings, orders, contracts and rivals. Existing campaigns receive a prospective district endowment without changing historical cash, tax, notes or ledger entries; explicit classic-mode fixtures remain valid for core regression tests.

Verification includes all country/venture combinations, a viable fresh-start campaign, delays, stock value, input tax, deadlines, shortages, spoilage, constraints, immutable previews, corrupt saves, keyboard camera controls, mobile panel accessibility and a network-disabled production campaign that actually builds a depot and opens it. The GitHub Pages workflow runs these alongside the original founder and PWA suites before publishing.
