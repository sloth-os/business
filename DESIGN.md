# Foundry: an immersive entrepreneurship strategy game

## Version 2: SLG / SIM district

The default experience is now a persistent, buildable business district with three management orders plus two founder actions each week. Phaser renders nine plots, facilities, construction stages, people and traffic. Staff allocation, stock procurement, weighted-average inventory, lead times, spoilage, positioning, responsive rivals and dated contracts now determine what the venture can deliver. The existing country, tax and subsidy systems remain connected to the same treasury.

Read [RESEARCH-SLG.md](RESEARCH-SLG.md) for the current research, complete rule specification, weekly resolution order, UI design, model boundaries and verification. Its district rules extend the core model below; its inventory, service, staffing and market rules take precedence over earlier simplified assumptions.

## Current game architecture

The campaign is presented as a playable isometric district, rendered by **Phaser 3**. The market, product studio, city hall, capital house and harbor lead to meaningful decisions. Camera dragging, zoom, location hit testing, render-loop animation and decision feedback use the game engine. React supplies keyboard-accessible HUD controls, financial dossiers, research guides and decision dialogs. Original SVG level artwork is rasterized into an engine texture and changes with day/night, launch status and product development. Sound is explicitly opt-in, and motion preferences are respected.

Country scenarios add a resident-company setting for the United States, United Kingdom, Germany, Singapore and Türkiye. All money stays in USD; there is no live FX conversion and local statutory thresholds are not compared to USD balances. Official facts and their primary references are stored separately from invented numerical scenario rules in `src/countries.js`.

## Country systems and cash flows

A launch/safety operating file is required before trading. Privacy and consumer duties have deadlines, and hiring triggers worker-classification and employment obligations. Enforcement charges, trust loss and capacity effects are fictional learning consequences rather than a claim about statutory fine schedules. Data misuse reopens a recorded breach instead of being erased by an index increase.

Posted prices include modeled VAT/GST. Net customer revenue, tax collected, direct-input credits, and remittances are separate. Corporate tax accrues on cumulative game taxable income after expensed experiments and conditional company grants, with game losses offsetting later profit. Fines are nondeductible. Already paid tax becomes a carry-forward credit after a later loss rather than a fictional immediate cash refund.

```text
net customer revenue = gross subscriptions − indirect tax collected
operating profit = net customer revenue − variable costs − fixed costs
taxable income = operating profit − experiments + grant income
net cash before financing = net sales + grants − cash expenses
                           + VAT/GST collected − input VAT/GST − VAT/GST remitted
bank cash at close = previous bank cash + net cash + equity financing
protected reserve = unpaid accrued income tax + positive unpaid VAT/GST balance
available cash = bank cash − protected reserve
```

No amount is deducted twice: experiment cash leaves during the week; closing totals reconcile those earlier payments. Accrual tax affects the after-tax result and reserve, while actual payments affect bank cash and release the associated liability. Weeks 4, 8 and 12 are accelerated teaching checkpoints, with country-specific income settlement timing. They are not statutory filing calendars.

Public support is modeled through two clearly labeled fictional challenges. Evidence, venture eligibility, completed legal files, future specified cost categories, matching finance and a review delay determine approval. Pending applications provide no cash. Qualifying awards are company grant income, not customer sales or equity financing. Pre-application costs and simultaneous double claims cannot establish a match. Real program eligibility and repayment conditions must be read in the official sources linked in the country briefing.

Legacy saves are migrated prospectively: historic cash, ownership, actions, notes, pending events and ledger amounts remain intact. Previously launched campaigns retain their launch file and receive a short compliance transition period. The previous `foundry.venture.v1` storage key is retained.

## Verification and deployment

The core and country unit suites cover 79 cases, including fifteen complete country/venture combinations and the prior capital-path cases. The district suite adds construction, supply, labor, contracts and a viable fresh-start campaign. Browser suites cover the engine-driven world, mobile controls, country selection, real decisions, a complete twelve-week playthrough, concept checks, notes, downloads and accessibility. The production PWA suite checks repository-path scoping, all local font caches, network-disabled reloads, reopening, gameplay and learning. Phaser is cached with the app. GitHub Actions tests before deploying to Pages with the correct site base.

The following sections preserve the original curriculum and core model rationale. Where the original simplified economic explanation omits tax or public support, the current country-system rules above and the in-app country briefing take precedence.

---

# Core curriculum and model rationale

## Purpose

Help a learner understand entrepreneurship as a connected system of decisions under uncertainty. The game asks the learner to reason about customers, evidence, value creation, delivery, cash, people, ownership, and responsibility together.

The player begins inside an approachable founder workspace. There is no onboarding wall: the first dashboard is already playable, and the “How to play” guide is available at any time. The visual language uses a forest-green workspace, warm paper surfaces, terracotta accents, and an original isometric workshop illustration. The tone is curious and encouraging without treating every outcome as success.

The core game is deterministic. Changing decisions changes the result; replaying the same decisions reproduces it. That makes classroom comparison and debugging useful. Uncertainty is taught through evidence quality and untested assumptions rather than hidden dice rolls presented as business science.

## Curriculum map

| Learning area          | Question the player practices                                           | In-game decisions                                                          | Evidence of understanding                                                          |
| ---------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Customer discovery     | Whose recurring problem matters enough to solve?                        | Focused interviews, broad surveys, observation                             | Specific segment and problem hypotheses; past behavior distinguished from opinions |
| Validation             | What result would change my next commitment?                            | Landing page, paid message test, concierge delivery                        | Defined action and denominator; commitment distinguished from attention            |
| Minimum viable product | What is the smallest credible way to learn?                             | Focused build, existing tools, complete product                            | Product scope related to an unresolved assumption                                  |
| Unit economics         | Does another sale create contribution, and does the week generate cash? | Sustainable pricing, discounting, premium positioning, process improvement | Contribution, operating profit, financing, and cash flow kept separate             |
| Growth and retention   | Can we acquire and serve people who return?                             | Organic content, paid acquisition, referrals, churn interviews, loyalty    | Acquisition cost and cohort retention examined together                            |
| Team and operations    | What bottleneck justifies a recurring commitment?                       | Contractor, cofounder, documentation, supplier negotiation, automation     | Capacity gains weighed against cash, ownership, and recurring overhead             |
| Funding                | What useful milestone will the capital finance?                         | Bootstrap, angel round, accelerator                                        | Ownership dilution understood; financing separated from revenue                    |
| Responsibility         | Who bears the effects of this decision?                                 | Privacy, supplier reliability, promotion pressure, team recovery           | Customer harm, obligations, trust, and sustainable work included in the decision   |

Each of the eight field guides contains a conceptual explanation, limitations, a concrete example, a real-world exercise, source links, and a concept check. Correct concept checks are persisted separately from the venture score. Learners can revisit a wrong answer and reconsider without losing game resources.

## Starting scenarios

| Venture    | Customer                                  | Offer                         | Weekly price | Variable cost per customer |
| ---------- | ----------------------------------------- | ----------------------------- | -----------: | -------------------------: |
| Morrow     | Busy, sustainability-conscious households | Rescued produce box           |          $24 |                        $10 |
| Taskbird   | Independent creative professionals        | Workflow and invoice software |          $12 |                         $2 |
| Loop Goods | Households reducing disposable packaging  | Refilled household essentials |          $18 |                         $7 |

Each starts with $25,000, $500 weekly fixed overhead, zero paying customers, 12 customer insight, 8 product quality, 4 awareness, 75 trust, 80 morale, and full founder ownership. The shared subscription convention is deliberate: it enables comparisons while keeping the arithmetic inspectable. The software venture does not attempt to model a complete real SaaS cost structure; the physical ventures omit inventory timing and delivery geography.

## Weekly flow

There are twelve weeks and two actions each week. One experiment family can be used once in the same week. A choice spends cash immediately and changes specified teaching indices or business parameters. Some actions unlock with time or product readiness; launch requires at least 20 quality, marketing and retention require launch, and capital choices open in week seven. Launch and funding can each happen only once.

The player can end a week with unused actions after seeing a warning. At the close, churn occurs, new customers join within available acquisition capacity, all active subscribers pay, delivery and overhead are deducted, and a reconciled report is recorded. Unused actions expire. Existing leads fall to 35% of their previous number and awareness falls by 6%, rounded.

Founder moments occur after weeks 2, 4, 6, 8, and 10. They do not consume an action. Their cash effects belong to the next open week and must be resolved before further experiments or advancing again.

## Economic rules

All amounts use U.S. dollars and weekly periods. Transaction amounts are rounded to cents. Break-even divides integer cents to avoid binary floating-point rounding adding an extra customer.

```text
unit cost = starting variable cost × (1 − cost reduction)
contribution per subscriber = weekly price − unit cost
weekly revenue = ending active subscribers × weekly price
weekly variable costs = ending active subscribers × unit cost
operating result = revenue − variable costs − fixed costs
net cash flow before financing = operating result − experiment / event cash use
ending cash = previous closing cash + net cash flow + financing
operating break-even customers = ceil(fixed costs / positive contribution)
```

Upfront experiments are separated from operating profit, while remaining part of net cash use. The data-sale event is a one-time cash receipt recorded as negative event cash use, not subscription revenue or financing. This explicit convention keeps the ledger reconcilable without calling the receipt operating success.

Fixed overhead is bounded below at $250 per week. Variable-cost reductions are bounded at 50% of the starting unit cost. Retention improvements are bounded at four percentage points. Insight, quality, trust, and morale range from 0 to 100; awareness ranges to 240. At a savings cap, actions can still improve other attributes; the modeled bound prevents unlimited cost reductions.

Runway uses current cash divided by average weekly net cash use across up to three completed weeks, excluding financing. The initial estimate uses fixed overhead. Zero or negative average cash use produces a “Cash positive” label rather than a finite quotient. This is a description of the recent game periods, not a forecast.

## Customer dynamics

```text
churn rate = 0.145 − 0.00065 × insight − 0.00055 × trust − retention improvement
churn rate is bounded between 0.015 and 0.18
customers lost = round(existing subscribers × churn rate)

price effect = (starting reference price / current price) ^ 1.35
raw demand = (0.2 × awareness + 0.2 × leads + 3)
             × (0.35 + insight / 100)
             × (0.4 + quality / 100)
             × price effect
             × (0.65 + trust / 200)

capacity = round(25 + 1.35 × quality + 40 × teammates)
new customers = rounded demand, limited to nonnegative capacity remaining after churn
ending customers = existing customers − customers lost + new customers
```

Capacity restricts acquisition. If quality falls and capacity contracts, existing customers remain until ordinary churn; overload and partial fulfillment are not modeled separately. This convention is disclosed in the in-app model explanation. The fixed demand elasticity and capacity limit can make premium pricing attractive in these scenarios; that is a property to investigate, not a general recommendation for real businesses.

## Capital and people

A contractor adds capacity, quality, morale, and recurring fixed expense. A cofounder transfers 15 percentage points of the player’s ownership and adds recurring overhead. A player with less than 15% cannot promise that grant. Documentation improves the operation without adding a teammate.

An angel round provides $15,000 and leaves existing holders with 85% of their prior stakes. An accelerator provides $10,000 and leaves existing holders with 93%. Upfront transaction costs are deducted separately. The alternatives are deliberately simple priced equity choices; the curriculum discusses why actual financing and SAFE calculations need more complete terms.

Trust affects demand and churn. Morale contributes to stewardship in the final reflection and changes through decisions; it does not secretly alter revenue or capacity. The teaching model makes that limit explicit rather than implying empirically calibrated effects.

## Outcomes and debrief

Milestones organize the learning path without forcing a strictly linear order. A learner can revisit discovery after launch, improve unit economics before seeking capital, or bootstrap throughout.

The final score is a transparent teaching heuristic:

| Component            | Weight | Normalization                                                                        |
| -------------------- | -----: | ------------------------------------------------------------------------------------ |
| Customer insight     |    18% | Insight out of 100                                                                   |
| Product quality      |    12% | Quality out of 100                                                                   |
| Customer base        |    15% | 80 subscribers reaches the capped component                                          |
| Cash discipline      |    12% | Remaining cash minus cumulative outside financing, relative to $25,000; capped 0–100 |
| Stewardship          |    18% | Average of trust and morale                                                          |
| Milestones           |    15% | Completed milestones out of eight                                                    |
| Experiment diversity |    10% | Unique experiment families, capped at nine                                           |

Unspent outside financing cannot by itself increase the cash component. The score does not measure personal ability or predict success. The debrief explains specific strengths and unresolved questions, based on discovery, launch, operating results, trust, and team health.

Useful facilitator prompts:

1. Which customer assumption changed? What evidence caused the change?
2. What did you treat as demand that was actually only attention or politeness?
3. Which experiment answered the wrong question? How would you redesign it?
4. Did your cash improve because of customer operations, reduced spending, or financing?
5. What happened to contribution and break-even when you changed price or hired?
6. When did acquisition conflict with retention or delivery capacity?
7. What did you give up in exchange for outside money or a cofounder?
8. Which choice improved a metric while making the business less trustworthy or sustainable?
9. What would a real company need to measure that this simplified model leaves out?
10. If you replay, change one major assumption or strategy and compare its effects.

## Primary sources

The curriculum source module contains descriptions and citations for each lesson. Pages were retrieved and checked on December 3, 2026.

1. Strategyzer: [The Business Model Canvas](https://www.strategyzer.com/library/the-business-model-canvas).
2. Strategyzer: [The Value Proposition Canvas](https://www.strategyzer.com/library/the-value-proposition-canvas).
3. Alexander Osterwalder / Strategyzer: [What is a Business Model?](https://www.strategyzer.com/library/what-is-a-business-model).
4. Steve Blank: [What’s A Startup? First Principles.](https://steveblank.com/2010/01/25/whats-a-startup-first-principles/).
5. Steve Blank: [Market Definition: The Front End of Customer Discovery](https://steveblank.com/2021/11/04/market-definition-its-the-front-end-of-customer-discovery/).
6. Eric Ries / The Lean Startup: [Methodology](https://theleanstartup.com/principles).
7. U.S. Small Business Administration: [Plan your business: break-even](https://www.sba.gov/counseling/plan-your-business/#breakeven-point).
8. Geoff Ralston / Y Combinator: [YC’s Essential Startup Advice](https://www.ycombinator.com/blog/ycs-essential-startup-advice).
9. Y Combinator: [SAFE documents and guidance](https://www.ycombinator.com/safe#downloads).
10. Federal Trade Commission: [Dark patterns report](https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers).
11. Federal Trade Commission: [Start with Security](https://www.ftc.gov/business-guidance/resources/start-security-guide-business).

The source frameworks inform the curriculum. Simulation formulas, prices, costs, scenarios, illustration, wording, and score are original teaching material rather than source findings.
