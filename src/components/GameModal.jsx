import React, { useState } from "react";
import {
  actions,
  actionAvailability,
  optionAvailability,
  money,
  getVenture,
  getEvent,
  ventures,
  projectWeek,
  assessment,
  milestones,
  conceptChecks,
  unitCost,
  contribution,
  breakEven,
  countries,
  getCountry,
  availableCash,
  taxReserve,
} from "../engine.js";
import { districtObjectives } from "../simulation.js";
import { lessons } from "../curriculum.js";
import { Modal, Icon, Pill, Progress, Brand } from "./ui.jsx";
import { ExperimentGrid } from "./Views.jsx";

export default function GameModal(props) {
  const { modal, game, onClose } = props;
  const labels = {
    action: "Choose your experiment",
    result: "What you learned",
    endweek: "Close the week",
    report: "Your week in review",
    welcome: "Welcome to Foundry",
    event: "A founder moment",
    allactions: "Explore all experiments",
    lesson: "Your founder field guide",
    newgame: "Choose your venture",
    note: "Write a field note",
    assessment: "Your founder reflection",
    model: "How the simulation works",
    strategyguide: "District field manual",
  };
  return (
    <Modal
      onClose={onClose}
      label={labels[modal.type] || "Foundry"}
      wide={[
        "allactions",
        "lesson",
        "assessment",
        "model",
        "newgame",
        "strategyguide",
      ].includes(modal.type)}
    >
      <ModalContents
        key={`${modal.type}-${modal.actionId || modal.lessonId || ""}`}
        {...props}
      />
    </Modal>
  );
}

function ModalContents(props) {
  const {
    modal,
    game,
    open,
    onClose,
    onAction,
    onAdvance,
    onRespond,
    onNewGame,
    onPass,
    onAddNote,
    onExport,
    navigate,
  } = props;
  if (modal.type === "action")
    return (
      <ActionDialog
        game={game}
        actionId={modal.actionId}
        initialOptionId={modal.optionId}
        onAction={onAction}
        open={open}
        onClose={onClose}
      />
    );
  if (modal.type === "lesson")
    return (
      <LessonDialog lessonId={modal.lessonId} game={game} onPass={onPass} />
    );
  if (modal.type === "newgame")
    return <NewGameDialog game={game} onNewGame={onNewGame} />;
  if (modal.type === "note")
    return <NoteDialog onAddNote={onAddNote} initialText={modal.initialText} />;
  if (modal.type === "event")
    return <EventDialog game={game} onRespond={onRespond} onClose={onClose} />;
  if (modal.type === "result") {
    const result = modal.result;
    return (
      <>
        <div className="modal-symbol success-symbol">
          <Icon name="Sprout" size={30} />
        </div>
        <div className="eyebrow">A LITTLE ACTION. A LITTLE WISER.</div>
        <h2 className="modal-title">{result.title}</h2>
        <p className="modal-intro">{result.feedback}</p>
        <div className="learning-callout">
          <Icon name="Lightbulb" size={24} />
          <div>
            <span className="small-eyebrow">THE TAKEAWAY</span>
            <p>{result.learning}</p>
          </div>
        </div>
        <div className="result-signals">
          <div>
            <span>Customer insight</span>
            <strong>
              {game.fit}
              <small>/100</small>
            </strong>
          </div>
          <div>
            <span>Product quality</span>
            <strong>
              {game.quality}
              <small>/100</small>
            </strong>
          </div>
          <div>
            <span>Customer trust</span>
            <strong>
              {game.trust}
              <small>/100</small>
            </strong>
          </div>
        </div>
        <div className="result-footer-note">
          <Icon name="NotebookPen" size={16} /> This insight has been added to
          your field notes.
        </div>
        <div className="modal-actions">
          <button
            className="button button-outline"
            onClick={() => open("lesson", { lessonId: result.lesson })}
          >
            Explore the concept <Icon name="BookOpen" size={16} />
          </button>
          <button className="button button-dark" onClick={onClose}>
            Keep building <Icon name="ArrowRight" size={16} />
          </button>
        </div>
      </>
    );
  }
  if (modal.type === "welcome")
    return (
      <>
        {game.simulation && (
          <section className="sim-report-summary">
            <h3>Your district is a living system.</h3>
            <p>
              Each week you have 3 management orders and 2 founder actions.
              Select a plot to build; assign your crew, order stock ahead of
              time, then close the week to resolve operations. Depot–studio and
              depot–dispatch neighbors add capacity. Research and prepare legal
              files before launching. Subscribers take priority over trade
              contracts.
            </p>
            <p>
              You begin with two founders, one studio and 60 endowed supply
              units. Produce loses 8% of remaining stock each week. Switch to
              Founder district to explore the original learning locations.
            </p>
          </section>
        )}
        <div className="welcome-brand">
          <Brand />
        </div>
        <div className="eyebrow">WELCOME TO THE BEAUTIFULLY UNCERTAIN</div>
        <h2 className="modal-title welcome-title">
          An idea is a beginning.
          <br />
          <span>What will you make of it?</span>
        </h2>
        <p className="modal-intro">
          You have 12 weeks, $25,000, and a business worth exploring. Build your
          understanding of entrepreneurship by building a little venture.
        </p>
        <div className="welcome-steps">
          {[
            [
              "01",
              "Ask a better question",
              "Understand a real customer problem before falling in love with a solution.",
              "MessagesSquare",
            ],
            [
              "02",
              "Try something small",
              "Run two experiments each week. Every decision costs time; many also use cash.",
              "FlaskConical",
            ],
            [
              "03",
              "Follow the evidence",
              "End the week to see revenue, churn, costs, and cash flow. Respond to founder moments.",
              "TrendingUp",
            ],
            [
              "04",
              "Keep what you learn",
              "Update your business model, check concepts in the playbook, and reflect in your field notes.",
              "NotebookPen",
            ],
          ].map(([n, title, description, icon]) => (
            <div key={n}>
              <span className="welcome-number">{n}</span>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
              <Icon name={icon} size={23} />
            </div>
          ))}
        </div>
        <div className="welcome-footnote">
          <Icon name="Compass" size={19} />
          <p>
            There is room to try again. Progress saves in this browser. The
            numerical rules are a teaching model; your decisions shape the
            outcome.
          </p>
        </div>
        <div className="modal-actions">
          <button className="text-button" onClick={() => open("model")}>
            A look under the hood <Icon name="ArrowUpRight" size={16} />
          </button>
          <button className="button button-dark" onClick={onClose}>
            Let’s build something <Icon name="ArrowRight" size={16} />
          </button>
        </div>
      </>
    );
  if (modal.type === "allactions")
    return (
      <>
        <div className="eyebrow">TRY. LEARN. BUILD. REPEAT.</div>
        <h2 className="modal-title">What’s your next small step?</h2>
        <p className="modal-intro">
          {game.actionsLeft} actions remain this week. Open any experiment to
          explore its tradeoffs, even before it unlocks.
        </p>
        <ExperimentGrid game={game} open={open} />
      </>
    );
  if (modal.type === "endweek") {
    const preview = projectWeek(game);
    return (
      <>
        <div className="modal-symbol">
          <Icon name="Hourglass" size={29} />
        </div>
        <div className="eyebrow">TIME TO SEE WHAT YOU’VE LEARNED</div>
        <h2 className="modal-title">
          Ready to close week {String(game.week).padStart(2, "0")}?
        </h2>
        <p className="modal-intro">
          Your venture keeps running between decisions. Customers join or leave,
          operating costs come due, and your country’s tax and legal rules
          apply.
        </p>
        {game.actionsLeft > 0 && (
          <div className="gentle-warning">
            <Icon name="Clock3" size={19} />
            <span>
              You still have{" "}
              <strong>
                {game.actionsLeft} unused{" "}
                {game.actionsLeft === 1 ? "action" : "actions"}
              </strong>
              . Unused actions don’t carry into next week.
            </span>
          </div>
        )}
        {game.simulation?.points > 0 && (
          <div className="gentle-warning">
            <Icon name="Clock3" size={19} />
            <span>
              {game.simulation.points} unused management{" "}
              {game.simulation.points === 1 ? "order" : "orders"} will expire.
              Construction and deliveries keep their scheduled dates.
            </span>
          </div>
        )}
        {preview.operations && <OperationsSummary report={preview} />}
        <div className="week-preview">
          <h3>At this week’s close</h3>
          <FinanceLine
            label="Projected weekly revenue"
            value={money(preview.revenue)}
          />
          <FinanceLine
            label="Variable delivery costs"
            value={`−${money(preview.variableCosts)}`}
          />
          <FinanceLine
            label="Fixed operating costs"
            value={`−${money(preview.fixedCosts)}`}
          />
          {preview.operatingCharges > 0 && (
            <FinanceLine
              label="Trade contract shortfall charges"
              value={`−${money(preview.operatingCharges)}`}
            />
          )}
          <FinanceLine
            label="Operating profit / loss"
            value={money(preview.profit)}
            strong
          />
          <FinanceLine
            label="Tax payments"
            value={`−${money(preview.taxPaid || 0)}`}
          />
          <FinanceLine
            label="Compliance / enforcement costs"
            value={`−${money(preview.penalties || 0)}`}
          />
          <FinanceLine
            label="Conditional grant income"
            value={money(preview.grantIncome || 0)}
          />
          <FinanceLine
            label="Protected tax reserve"
            value={money(preview.taxReserve || 0)}
          />
          <FinanceLine
            label="Available cash at close"
            value={money(preview.availableCash ?? preview.cash)}
            strong
          />
          <FinanceLine
            label="Projected cash at close"
            value={money(preview.cash)}
            strong
          />
        </div>
        <p className="fine-print">
          Experiment costs have already left your cash balance. Weekly revenue
          begins after launch. This preview uses the current game rules;
          advancing commits the week.
        </p>
        <div className="modal-actions">
          <button className="button button-outline" onClick={onClose}>
            Keep experimenting
          </button>
          <button className="button button-dark" onClick={onAdvance}>
            Close week {game.week}
            <Icon name="ArrowRight" size={17} />
          </button>
        </div>
      </>
    );
  }
  if (modal.type === "report") {
    const r = modal.report;
    return (
      <>
        <div className="modal-symbol success-symbol">
          <Icon name="TrendingUp" size={28} />
        </div>
        <div className="eyebrow">ANOTHER CHAPTER, A LITTLE MORE CLARITY</div>
        <h2 className="modal-title">
          Week {String(r.week).padStart(2, "0")}, in the books.
        </h2>
        <p className="modal-intro">
          {game.launched
            ? `${r.newCustomers} people joined, ${r.churned} left, and ${r.customers} customers are now part of your story.`
            : "You’re laying the groundwork. Revenue starts once you launch; discovery and building are investments in what comes next."}
        </p>
        {r.operations && <OperationsSummary report={r} />}
        <div className="report-hero">
          <span>Cash at the end of the week</span>
          <strong>{money(r.cash)}</strong>
          <small>
            {r.net >= 0 ? "+" : "−"}
            {money(Math.abs(r.net))} net cash before equity financing
            {r.financing > 0 ? ` · +${money(r.financing)} financing` : ""}
          </small>
        </div>
        <div className="finance-list report-finances">
          <FinanceLine
            label="Net customer & contract sales"
            value={money(r.revenue)}
          />
          <FinanceLine
            label="Variable delivery costs"
            value={`−${money(r.variableCosts)}`}
          />
          <FinanceLine
            label="Fixed operating costs"
            value={`−${money(r.fixedCosts)}`}
          />
          {r.operatingCharges > 0 && (
            <FinanceLine
              label="Trade contract shortfall charges"
              value={`−${money(r.operatingCharges)}`}
            />
          )}
          <FinanceLine
            label="Operating profit / loss"
            value={money(r.profit)}
            strong
          />
          <FinanceLine
            label="Experiments / construction / recruitment"
            value={money(r.experiments)}
          />
          {r.operations && (
            <FinanceLine
              label="Inventory cash adjustment (COGS less purchases)"
              value={money(r.inventoryCashAdjustment)}
            />
          )}
          <FinanceLine label="Financing received" value={money(r.financing)} />
          <FinanceLine
            label="Conditional public support"
            value={money(r.grantIncome || 0)}
          />
          <FinanceLine
            label="Income tax paid"
            value={`−${money(r.incomeTaxPaid || 0)}`}
          />
          <FinanceLine
            label="VAT / GST remitted"
            value={`−${money(r.indirectTaxPaid || 0)}`}
          />
          <FinanceLine
            label="Compliance / enforcement"
            value={`−${money(r.penalties || 0)}`}
          />
          <FinanceLine
            label="Tax reserve still protected"
            value={money(r.taxReserve || 0)}
          />
          <FinanceLine
            label="Available cash"
            value={money(r.availableCash ?? r.cash)}
            strong
          />
        </div>
        <div className="learning-callout">
          <Icon name="Lightbulb" size={22} />
          <p>
            {!game.launched
              ? "An unlaunched venture uses cash without earning subscription revenue. Keep learning, and make the smallest credible launch when the product is ready."
              : r.profit > 0 && r.net < 0
                ? "Your operation made a profit, but experiment spending still used more cash than you earned. Profit and cash flow tell different stories."
                : r.profit > 0
                  ? "Your subscriptions covered this week’s operating costs. Keep testing whether acquisition, service quality, and retention make that repeatable."
                  : "Your subscriptions do not yet cover operating costs. You can change contribution per customer, fixed costs, or the number of customers you serve."}
          </p>
        </div>
        <div className="modal-actions">
          <span className="fine-print">Week {r.week} of 12 complete</span>
          <button className="button button-dark" onClick={onClose}>
            {game.finished
              ? "Your founder reflection"
              : game.pendingEvent
                ? "A founder moment awaits"
                : "On to the next chapter"}
            <Icon name="ArrowRight" size={17} />
          </button>
        </div>
      </>
    );
  }
  if (modal.type === "assessment")
    return (
      <AssessmentDialog
        game={game}
        open={open}
        onExport={onExport}
        onClose={onClose}
        navigate={navigate}
      />
    );
  if (modal.type === "strategyguide")
    return (
      <>
        <div className="eyebrow">THE ART OF THE WHOLE SYSTEM</div>
        <h2 className="modal-title">A founder's strategy field manual.</h2>
        <p className="modal-intro">
          A turn-based business simulation: commit orders, let a week resolve,
          read the evidence, and adapt. Your founder experiments and operating
          district share one treasury.
        </p>
        <div className="model-grid">
          {[
            [
              "01",
              "Find the constraint",
              "Output is limited by the smallest of product capacity, staffed production, dispatch, available stock and demand. A bigger studio cannot fix an empty depot. Follow the limiting-factor readout, then inspect its inputs.",
            ],
            [
              "02",
              "Commit with lead time",
              "A studio takes one week to open; a lab takes two. Local stock takes one week; wholesale takes two and costs 22% less. Express supply is available at this week's close for a 30% premium. Storage must cover stock and all outstanding orders.",
            ],
            [
              "03",
              "Allocate scarce people",
              "The two founders can produce, research, sell or provide care. Recruitment uses $250 now and $180 in wages each week. Each production person supports 34 units. Unassigned employees still receive wages; hiring creates country-specific employment obligations.",
            ],
            [
              "04",
              "Design the neighborhood",
              "A depot beside a studio adds eight production slots. Beside dispatch it adds ten delivery slots. A staffed market house beside a studio gains two extra demand. Only plots sharing an edge are neighbors. Build costs are immediately expensed in this teaching model.",
            ],
            [
              "05",
              "Protect working capital",
              "Ordering consumes cash and creates an inventory asset. Sold units become cost of goods sold at weighted-average cost. Produce loses 8% of remaining stock at close, rounded down. Software uses prepaid service credits, without spoilage. Input VAT is modeled at purchase; credit and income-tax settlements follow the country scenario.",
            ],
            [
              "06",
              "Compete and keep promises",
              "Seasonality, rival pressure and your position affect demand. Rivals react deterministically to your quality, acquisitions and positioning. Trade contracts have no advance payment. Subscribers are served first; each undelivered contract unit costs $2 at the deadline. Repeated growth can consume the spare capacity you promised.",
            ],
          ].map(([n, title, text]) => (
            <section key={n}>
              <div className="eyebrow">FIELD NOTE {n}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
        <section className="sim-report-summary">
          <h3>A useful first experiment</h3>
          <p>
            Start with a customer interview and a small prototype. Commission a
            depot on P1 beside the existing studio. Compare the forecast before
            and after it opens. Prepare launch and privacy files, then launch.
            Order before stock runs out; hire only when you can name the
            bottleneck. In Plan, inspect what arrives before a contract falls
            due.
          </p>
          <p>
            Keys 1–6 open Build, Crew, Supply, Market, Contracts and Plan. Drag
            the world to pan; scroll or use +/− to zoom. Escape closes district
            controls. The season resolves only when you close a week.
          </p>
        </section>
        <div className="lesson-sources">
          <span className="small-eyebrow">DESIGN & OPERATIONS REFERENCES</span>
          <p>
            <a
              href="https://users.cs.northwestern.edu/~hunicke/MDA.pdf"
              target="_blank"
              rel="noreferrer"
            >
              Hunicke, LeBlanc & Zubek: MDA framework
            </a>{" "}
            ·{" "}
            <a
              href="https://factorio.com/blog/post/fff-249"
              target="_blank"
              rel="noreferrer"
            >
              Factorio: consistent tools and blueprints
            </a>{" "}
            ·{" "}
            <a
              href="https://www.capitalismlab.com/product/"
              target="_blank"
              rel="noreferrer"
            >
              Capitalism Lab: expertise and competitors
            </a>
          </p>
          <p>
            <a
              href="https://ocw.mit.edu/courses/15-760a-operations-management-spring-2002/pages/lecture-notes/"
              target="_blank"
              rel="noreferrer"
            >
              MIT Sloan: operations, inventory and constraints
            </a>{" "}
            ·{" "}
            <a
              href="https://theleanstartup.com/principles"
              target="_blank"
              rel="noreferrer"
            >
              The Lean Startup: build–measure–learn
            </a>
          </p>
          <p>
            These sources inform the design. Numerical rules, city artwork,
            rival behavior and scenarios are original teaching choices.
          </p>
        </div>
        <div className="modal-actions">
          <span className="fine-print">
            Five district objectives · twelve-week season
          </span>
          <button className="button button-dark" onClick={onClose}>
            Back to the district
            <Icon name="ArrowRight" size={16} />
          </button>
        </div>
      </>
    );
  if (modal.type === "model")
    return (
      <>
        {game.simulation && (
          <section className="sim-report-summary">
            <h3>District rules extend the founder model.</h3>
            <p>
              Capacity is also limited by assigned people, facilities, stock and
              dispatch. Subscribers are billed only when served. Staff research
              improves quality and insight at close; care changes churn. Market
              position, seasonality and rivals modify demand. Contract
              deliveries add customer sales; shortfalls incur charges. Stock
              purchases use cash before COGS becomes an expense.
            </p>
            <button
              className="text-button"
              onClick={() => open("strategyguide")}
            >
              Read the full district field manual{" "}
              <Icon name="ArrowUpRight" size={15} />
            </button>
          </section>
        )}
        <div className="eyebrow">A LOOK UNDER THE HOOD</div>
        <h2 className="modal-title">A small world. Connected decisions.</h2>
        <p className="modal-intro">
          Foundry uses a deterministic model so that choices are understandable
          and repeatable. These are game assumptions, not empirical predictions
          or advice for a real venture.
        </p>
        <div className="model-grid">
          <section>
            <Icon name="Wallet" />
            <h3>Cash and profit</h3>
            <p>
              Posted subscription prices include modeled VAT/GST where
              applicable. Net sales exclude tax collected for the authority.
              Operating profit is net sales minus variable delivery and fixed
              operating costs.
            </p>
            <div className="formula-box">
              Available cash = bank cash − protected tax reserve
            </div>
            <p>
              Experiment costs leave cash immediately. Event costs are included
              in the next open week. Financing is recorded separately from
              customer revenue. Country rules separately track grants,
              income-tax accrual, VAT/GST collections, input credits,
              remittances and cash settlements. Debt, inventory timing and
              broader working capital remain outside this model.
            </p>
          </section>
          <section>
            <Icon name="UsersRound" />
            <h3>Demand and capacity</h3>
            <p>
              New subscriptions increase with awareness, interested leads,
              customer insight, product quality, and trust. Higher prices reduce
              demand using a fixed elasticity of 1.35. Leads decay after each
              week; awareness decays by 6%.
            </p>
            <p>
              Capacity = 25 + 1.35 × quality + 40 × teammates, rounded to whole
              customers. You can acquire only as many customers as available
              capacity permits. Existing subscribers are retained until normal
              churn even if capacity later falls; overload and partial
              fulfillment are not separately modeled. Overdue employment
              obligations reduce modeled operating capacity by 20%.
            </p>
          </section>
          <section>
            <Icon name="Heart" />
            <h3>Customer retention</h3>
            <p>
              Weekly churn rate = 14.5% − 0.065% × insight − 0.055% × trust −
              retention improvements. It is bounded between 1.5% and 18%, then
              applied to existing customers and rounded.
            </p>
            <p>
              New customers join after churn. Served customers pay for the
              closed week when the launch/safety file permits trading. The
              district also limits billing by stock and service capacity. The
              model omits trials, partial periods and refunds.
            </p>
          </section>
          <section>
            <Icon name="Hourglass" />
            <h3>Runway and margins</h3>
            <p>
              Runway = available cash ÷ average weekly net cash use across the
              last three closed weeks, excluding financing. At the start, it
              uses fixed weekly costs. “Cash positive” means the recent average
              net cash use is zero or less.
            </p>
            <p>
              Break-even customers = fixed weekly costs ÷ contribution per
              customer, rounded up. It covers operating costs, excluding
              experiments.
            </p>
          </section>
          <section>
            <Icon name="ShieldCheck" />
            <h3>Country, law & tax</h3>
            <p>
              Five resident-company country scenarios use a shared USD teaching
              currency. Income tax accrues on cumulative game taxable income,
              after expensed experiments and grants. Game losses offset later
              profit; already-paid tax becomes a credit after later losses.
            </p>
            <p>
              Unpaid income tax and positive VAT/GST liabilities are protected
              reserves. Accelerated game checkpoints settle liabilities without
              charging cash twice. Real filing calendars differ. Operating files
              gate launch; unresolved privacy and employment duties have
              fictional enforcement costs and trust or capacity consequences.
            </p>
          </section>
          <section>
            <Icon name="Landmark" />
            <h3>Conditional public support</h3>
            <p>
              The fictional innovation and circular-economy calls require
              evidence, completed operating files, matching funds and qualifying
              project costs incurred after application. Review takes two or
              three weeks depending on the scenario. An application provides no
              cash.
            </p>
            <p>
              Paid reimbursement is company grant income, not customer revenue
              or equity financing. Unsupported claims are declined. City hall’s
              country briefing links official institutions and explains how each
              scenario differs from real programs.
            </p>
          </section>
          <section>
            <Icon name="Landmark" />
            <h3>Capital and ownership</h3>
            <p>
              Investor dilution multiplies your current ownership by the share
              remaining after the round. A cofounder allocation transfers 15
              percentage points of your stake in this simplified cap table.
            </p>
            <p>
              Each funding action can be taken once. There is no modeled exit or
              investor return; capital helps fund learning and operations.
            </p>
          </section>
          <section>
            <Icon name="GraduationCap" />
            <h3>Learning and reflection</h3>
            <p>
              Insight, product quality, trust, and morale are teaching indices
              from 0 to 100. Insight is not a product-market fit probability.
              They change through explicit decisions.
            </p>
            <p>
              The final teaching score weights insight 18%, quality 12%,
              customers 15%, remaining cash less cumulative outside financing
              12%, trust and morale 18%, milestones 15%, and experiment
              diversity 10%. Unspent financing alone cannot raise the score.
              Concepts checked are reported separately. No score predicts real
              success.
            </p>
          </section>
        </div>
        <div className="modal-actions">
          <span className="fine-print">
            12 weeks · 2 actions each week · 3 starting ventures
          </span>
          <button className="button button-dark" onClick={onClose}>
            Back to building <Icon name="ArrowRight" size={16} />
          </button>
        </div>
      </>
    );
  return null;
}

function OperationsSummary({ report }) {
  const o = report.operations;
  return (
    <section
      className="sim-report-summary"
      aria-label="District operations report"
    >
      <h3>District operations · week {report.week}</h3>
      <p>
        {o.served} subscribers fulfilled · {o.unserved} missed ·{" "}
        {o.contractUnits} contract units
      </p>
      <FinanceLine
        label="Production / dispatch limit"
        value={`${o.capacity} units`}
      />
      <FinanceLine
        label="Purchases paid this week, before input tax"
        value={money(o.procurement)}
      />
      <FinanceLine
        label="Closing stock / inventory value"
        value={`${o.inventory.units} units · ${money(o.inventory.value)}`}
      />
      {(o.spoiled > 0 || o.overflow > 0) && (
        <FinanceLine
          label="Spoilage / storage overflow"
          value={`${o.spoiled} / ${o.overflow} units`}
        />
      )}
      <p>
        Limiting factor: <strong>{o.bottleneck}</strong>.{" "}
        {o.arrivals.length
          ? `${o.arrivals.reduce((n, a) => n + a.quantity, 0)} supply units arrive this week.`
          : "No supply arrivals this week."}
      </p>
      {o.contractResults.map((c) => (
        <p key={c.id}>
          {c.name}: {c.delivered} / {c.quantity} delivered, {money(c.penalty)}{" "}
          shortfall charge.
        </p>
      ))}
    </section>
  );
}

function FinanceLine({ label, value, strong = false }) {
  return (
    <div className={`finance-line ${strong ? "finance-strong" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ActionDialog({
  game,
  actionId,
  initialOptionId,
  onAction,
  open,
  onClose,
}) {
  const action = actions.find((a) => a.id === actionId) || actions[0];
  const [selected, setSelected] = useState(
    action.options.find((option) => option.id === initialOptionId)?.id ||
      action.options[0].id,
  );
  const unavailable = actionAvailability(game, action);
  const choice = action.options.find((o) => o.id === selected);
  const choiceReason = optionAvailability(game, choice);
  return (
    <>
      <div className="modal-symbol">
        <Icon name={action.icon} size={29} />
      </div>
      <div className="eyebrow">
        {action.category.toUpperCase()} · ONE SMALL EXPERIMENT
      </div>
      <h2 className="modal-title">{action.title}.</h2>
      <p className="modal-intro">
        {action.short} Choose an approach that fits what your venture needs
        right now.
      </p>
      <div className="action-context">
        <span>
          <Icon name="Wallet" size={16} />
          {money(availableCash(game))} available
        </span>
        <span>
          <Icon name="Clock3" size={16} />
          {game.actionsLeft} actions left
        </span>
      </div>
      {unavailable && (
        <div className="gentle-warning">
          <Icon name="CircleHelp" size={18} />
          {unavailable}. You can still explore the options and read the field
          guide.
        </div>
      )}
      <div
        className="option-list"
        role="radiogroup"
        aria-label="Experiment approach"
      >
        {action.options.map((option) => (
          <label
            className={`decision-option ${selected === option.id ? "selected" : ""} ${game.cash < option.cost ? "unaffordable" : ""}`}
            key={option.id}
          >
            <input
              type="radio"
              name="approach"
              value={option.id}
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
            />
            <div className="option-content">
              <div className="option-title">
                <strong>{option.title}</strong>
                <span>{money(option.cost)}</span>
              </div>
              <p>{option.description}</p>
              <small>
                <Icon name="ArrowUpRight" size={13} />
                {option.signal}
              </small>
              {optionAvailability(game, option) && (
                <span className="insufficient-funds">
                  {optionAvailability(game, option)}
                </span>
              )}
            </div>
          </label>
        ))}
      </div>
      <div className="action-bottom-note">
        <Icon name="Lightbulb" size={16} /> Outcomes are simplified learning
        signals. Read the tradeoffs before committing.
      </div>
      <div className="modal-actions">
        <button
          className="text-button"
          onClick={() => open("lesson", { lessonId: action.lesson })}
        >
          Read the field guide <Icon name="ArrowUpRight" size={15} />
        </button>
        <button
          className="button button-dark"
          onClick={() => onAction(action.id, selected)}
          disabled={!!unavailable || !!choiceReason}
        >
          Run this experiment <Icon name="ArrowRight" size={16} />
        </button>
      </div>
    </>
  );
}

function EventDialog({ game, onRespond, onClose }) {
  const event = getEvent(game);
  const [selected, setSelected] = useState(null);
  if (!event)
    return (
      <>
        <h2 className="modal-title">You’re all caught up.</h2>
        <button className="button button-dark" onClick={onClose}>
          Keep building
        </button>
      </>
    );
  return (
    <>
      <div className="modal-symbol orange-symbol">
        <Icon name="Zap" size={28} />
      </div>
      <div className="eyebrow">
        FOUNDER MOMENT · {event.eyebrow.toUpperCase()}
      </div>
      <h2 className="modal-title">{event.title}</h2>
      <p className="modal-intro">{event.description}</p>
      <div className="event-context">
        <Icon name="Compass" size={17} /> This response does not use an action.
        Its cash effects apply to week {game.week}.
      </div>
      <div className="option-list" role="radiogroup" aria-label="Your response">
        {event.options.map((option) => (
          <label
            className={`decision-option ${selected === option.id ? "selected" : ""}`}
            key={option.id}
          >
            <input
              type="radio"
              name="event-response"
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
            />
            <div className="option-content">
              <div className="option-title">
                <strong>{option.title}</strong>
                <span>
                  {option.cash ? `+${money(option.cash)}` : money(option.cost)}
                </span>
              </div>
              <p>{option.description}</p>
              {game.cash < option.cost && (
                <span className="insufficient-funds">
                  Not enough cash for this response
                </span>
              )}
            </div>
          </label>
        ))}
      </div>
      <div className="modal-actions">
        <span className="fine-print">
          Your values show up in your decisions.
        </span>
        <button
          className="button button-dark"
          onClick={() => onRespond(selected)}
          disabled={
            !selected ||
            game.cash <
              (event.options.find((o) => o.id === selected)?.cost || 0)
          }
        >
          Make the call <Icon name="ArrowRight" size={17} />
        </button>
      </div>
    </>
  );
}

function LessonDialog({ lessonId, game, onPass }) {
  const lesson = lessons.find((l) => l.id === lessonId) || lessons[0];
  const quiz = conceptChecks[lesson.id];
  const [answer, setAnswer] = useState(null);
  const [checked, setChecked] = useState(false);
  const correct = answer === quiz?.correct;
  return (
    <article className="lesson-dialog">
      <div className="lesson-dialog-meta">
        <Pill className="pill-soft-green">{lesson.category}</Pill>
        <span>
          <Icon name="Clock3" size={14} />
          {lesson.readTime || "4 min"}
        </span>
        {game.passedLessons.includes(lesson.id) && (
          <span className="lesson-passed">
            <Icon name="CheckCircle2" size={15} /> Concept checked
          </span>
        )}
      </div>
      <h2 className="modal-title">{lesson.title}</h2>
      <p className="lesson-deck">{lesson.summary}</p>
      <div className="lesson-body">
        {(lesson.body || []).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {lesson.formula && (
        <div className="lesson-formula">
          <Icon name="Calculator" size={20} />
          {lesson.formula}
        </div>
      )}
      {lesson.example && (
        <div className="lesson-example">
          <span className="small-eyebrow">A LITTLE EXAMPLE</span>
          <p>{lesson.example}</p>
        </div>
      )}
      <div className="lesson-try">
        <Icon name="FlaskConical" size={23} />
        <div>
          <h3>Put it into practice</h3>
          <p>{lesson.tryThis}</p>
        </div>
      </div>
      {quiz && (
        <section className="concept-check">
          <div className="small-eyebrow">
            <Icon name="GraduationCap" size={16} /> CHECK YOUR UNDERSTANDING
          </div>
          <h3>{quiz.question}</h3>
          <div
            className="quiz-options"
            role="radiogroup"
            aria-label="Concept check answer"
          >
            {quiz.options.map((option, i) => (
              <label
                key={i}
                className={`quiz-option ${answer === i ? "selected" : ""} ${checked && i === quiz.correct ? "correct" : ""}`}
              >
                <input
                  type="radio"
                  name="quiz"
                  checked={answer === i}
                  onChange={() => {
                    setAnswer(i);
                    setChecked(false);
                  }}
                />
                <span>{option}</span>
                {checked && i === quiz.correct && (
                  <Icon name="Check" size={17} />
                )}
              </label>
            ))}
          </div>
          {checked && (
            <div
              className={`quiz-feedback ${correct ? "correct" : ""}`}
              role="status"
            >
              <Icon name={correct ? "CheckCircle2" : "Lightbulb"} size={20} />
              <p>
                <strong>
                  {correct
                    ? "You’ve got the idea."
                    : "A useful moment to reconsider."}
                </strong>{" "}
                {quiz.explanation}
              </p>
            </div>
          )}
          <button
            className="button button-dark"
            disabled={answer === null || checked}
            onClick={() => {
              setChecked(true);
              if (correct) onPass(lesson.id);
            }}
          >
            {checked && correct ? "Concept checked" : "Check my thinking"}
            <Icon
              name={checked && correct ? "Check" : "ArrowRight"}
              size={16}
            />
          </button>
        </section>
      )}
      <div className="lesson-sources">
        <span className="small-eyebrow">FOLLOW THE THINKING</span>
        {lesson.sources?.map((source, i) => (
          <a key={i} href={source.url} target="_blank" rel="noreferrer">
            {source.title}
            <Icon name="ExternalLink" size={13} />
          </a>
        ))}
      </div>
    </article>
  );
}

function NewGameDialog({ game, onNewGame }) {
  const [selected, setSelected] = useState(game.ventureId);
  const [name, setName] = useState(getVenture(game).name);
  const [countryId, setCountryId] = useState(game.countryId || "us");
  const country = getCountry(countryId);
  return (
    <>
      <div className="modal-symbol">
        <Icon name="Sprout" size={28} />
      </div>
      <div className="eyebrow">WHAT WILL YOU PUT INTO THE WORLD?</div>
      <h2 className="modal-title">Pick a little possibility.</h2>
      <p className="modal-intro">
        Three different starting points. The same chance to learn how a business
        works.
      </p>
      <div
        className="venture-options"
        role="radiogroup"
        aria-label="Starting venture"
      >
        {ventures.map((venture) => (
          <label
            className={`venture-option ${selected === venture.id ? "selected" : ""}`}
            key={venture.id}
          >
            <input
              type="radio"
              name="venture"
              checked={selected === venture.id}
              onChange={() => {
                setSelected(venture.id);
                setName(venture.name);
              }}
            />
            <span className={`venture-monogram ${venture.color}`}>
              <Icon name={venture.icon} size={26} />
            </span>
            <div>
              <span className="small-eyebrow">{venture.category}</span>
              <h3>{venture.name}</h3>
              <p>{venture.detail}</p>
              <small>
                {money(venture.price)} / week · {money(venture.unitCost)}{" "}
                variable cost per customer
              </small>
            </div>
          </label>
        ))}
      </div>
      <div className="form-label">Where will your story begin?</div>
      <div
        className="country-selector"
        role="radiogroup"
        aria-label="Country scenario"
      >
        {countries.map((item) => (
          <label
            key={item.id}
            className={`country-choice ${countryId === item.id ? "selected" : ""}`}
          >
            <input
              type="radio"
              name="country"
              checked={countryId === item.id}
              onChange={() => setCountryId(item.id)}
            />
            <span aria-hidden="true">{item.flag}</span>
            <strong>{item.name}</strong>
            <small>
              {Math.round(item.scenario.incomeTaxRate * 100)}% company tax
              scenario
            </small>
          </label>
        ))}
      </div>
      <p className="country-selection-note">
        <strong>{country.name}:</strong> {country.tagline} All game amounts stay
        in USD. Country tax rates, legal obligations, and fictional grant
        conditions change your decisions.
      </p>
      <label className="form-label" htmlFor="venture-name">
        Make the name your own
      </label>
      <input
        id="venture-name"
        className="form-input"
        maxLength={30}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your venture name"
      />
      {(game.log.length > 0 || game.notes.length > 0 || game.week > 1) && (
        <p className="gentle-warning">
          <Icon name="RefreshCw" size={18} /> Starting a new venture replaces
          your current saved journey. Export your field notes first if you want
          to keep them.
        </p>
      )}
      <div className="modal-actions">
        <span className="fine-print">$25,000 · 12 weeks · a fresh page</span>
        <button
          className="button button-dark"
          disabled={!name.trim()}
          onClick={() => onNewGame(selected, name, countryId)}
        >
          Start this venture <Icon name="ArrowRight" size={17} />
        </button>
      </div>
    </>
  );
}

function NoteDialog({ onAddNote, initialText }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState(initialText || "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim() && body.trim()) onAddNote(title.trim(), body.trim());
      }}
    >
      <div className="modal-symbol">
        <Icon name="NotebookPen" size={29} />
      </div>
      <div className="eyebrow">A THOUGHT WORTH KEEPING</div>
      <h2 className="modal-title">What did you notice?</h2>
      <p className="modal-intro">
        A surprise, a question, an assumption you changed. Give the learning a
        place to land.
      </p>
      <label className="form-label" htmlFor="note-title">
        A name for this thought
      </label>
      <input
        className="form-input"
        id="note-title"
        data-autofocus
        maxLength={90}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        placeholder="I used to think… Now I wonder…"
      />
      <label className="form-label" htmlFor="note-body">
        Your field note
      </label>
      <textarea
        className="form-input note-textarea"
        id="note-body"
        maxLength={3000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
        placeholder="What happened? What did it teach you? What will you try next?"
      />
      <div className="note-prompt">
        <Icon name="Lightbulb" size={17} />
        <p>
          Try: “My assumption was ___. The evidence showed ___. Next, I’ll test
          ___.”
        </p>
      </div>
      <div className="modal-actions">
        <span className="fine-print">For your eyes, and your future self.</span>
        <button
          type="submit"
          className="button button-dark"
          disabled={!title.trim() || !body.trim()}
        >
          Keep this thought <Icon name="Check" size={17} />
        </button>
      </div>
    </form>
  );
}

function AssessmentDialog({ game, open, onExport, onClose, navigate }) {
  const a = assessment(game);
  return (
    <>
      <div className="reflection-header">
        <div className="reflection-badge">
          <Icon name="Sprout" size={40} />
          <span className="badge-star one">✳</span>
          <span className="badge-star two">✦</span>
        </div>
        <div className="eyebrow">YOU STARTED SOMETHING. THAT MATTERS.</div>
        <h2 className="modal-title">{a.title}</h2>
        <p className="modal-intro">
          {game.name} is a story of{" "}
          {game.log.filter((l) => l.type === "experiment").length} experiments,{" "}
          {a.completed} milestones, and the decisions only you could make.
        </p>
      </div>
      <div className="reflection-stats">
        <div>
          <strong>
            {a.score}
            <small>/100</small>
          </strong>
          <span>Teaching score</span>
        </div>
        <div>
          <strong>{money(a.totalRevenue)}</strong>
          <span>Total revenue</span>
        </div>
        <div>
          <strong>
            {a.completed}
            <small>/8</small>
          </strong>
          <span>Milestones reached</span>
        </div>
        <div>
          <strong>
            {game.passedLessons.length}
            <small>/8</small>
          </strong>
          <span>Concepts checked</span>
        </div>
      </div>
      {game.simulation && (
        <section className="sim-report-summary">
          <h3>
            Your district legacy ·{" "}
            {districtObjectives(game).filter((o) => o.complete).length} / 5
            objectives
          </h3>
          {districtObjectives(game).map((o) => (
            <p key={o.name}>
              {o.complete ? "✓" : "○"} {o.name}: {o.detail}
            </p>
          ))}
          <p>
            {game.simulation.totalFulfilled} units delivered ·{" "}
            {game.simulation.totalMissed} subscriber promises missed ·{" "}
            {money(game.simulation.inventory.value)} inventory still on hand.
          </p>
        </section>
      )}
      <div className="assessment-columns">
        <section>
          <h3>The business you built</h3>
          {[
            ["Customer understanding", game.fit],
            ["Product quality", game.quality],
            ["Customer trust", game.trust],
            ["Team morale", game.morale],
          ].map(([label, value]) => (
            <div className="assessment-signal" key={label}>
              <div>
                <span>{label}</span>
                <strong>{value}/100</strong>
              </div>
              <Progress value={value} label={label} />
            </div>
          ))}
          <p className="fine-print">
            Teaching indices describe this game, not your ability or the
            likelihood of real-world success.
          </p>
        </section>
        <section>
          <h3>Your next good questions</h3>
          {a.advice.map((advice, index) => (
            <div className="reflection-advice" key={index}>
              <span>{index + 1}</span>
              <p>{advice}</p>
            </div>
          ))}
        </section>
      </div>
      <div className="reflection-question">
        <Icon name="NotebookPen" size={25} />
        <div>
          <h3>What would you do differently?</h3>
          <p>
            The most useful thing you take away may be a better question for
            your next beginning.
          </p>
          <button
            className="text-button"
            onClick={() =>
              open("note", {
                initialText:
                  "The assumption I would test earlier is…\n\nThe decision I would make differently is…\n\nOne idea I can use in the real world is…",
              })
            }
          >
            Capture your founder reflection{" "}
            <Icon name="ArrowUpRight" size={15} />
          </button>
        </div>
      </div>
      <div className="modal-actions">
        <button className="button button-outline" onClick={onExport}>
          <Icon name="Download" size={16} /> Keep your field notes
        </button>
        <button className="button button-dark" onClick={() => open("newgame")}>
          A new beginning <Icon name="ArrowRight" size={16} />
        </button>
      </div>
    </>
  );
}
