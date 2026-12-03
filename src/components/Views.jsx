import React, { useState } from "react";
import { lessons, sources } from "../curriculum.js";
import {
  money,
  milestones,
  actions,
  actionAvailability,
  breakEven,
  contribution,
  unitCost,
  getVenture,
  fixedCost,
  netPrice,
  taxReserve,
  availableCash,
  assessment,
} from "../engine.js";
import { Icon, Pill, Progress, EmptyState } from "./ui.jsx";

const exactMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="page-heading view-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  );
}

export function Journey({ game, open }) {
  const items = milestones(game);
  const count = items.filter((m) => m.complete).length;
  const [tab, setTab] = useState("milestones");
  return (
    <>
      <PageHeading
        eyebrow="THE ROAD IS PART OF THE REWARD"
        title="From a spark to something real."
        description="Eight meaningful milestones. Plenty of room to find your own way."
      >
        <Pill className="pill-soft-green">
          <Icon name="Flag" size={15} />
          {count} of 8 milestones
        </Pill>
      </PageHeading>
      <div className="journey-intro">
        <span className="journey-intro-icon">
          <Icon name="Map" size={38} />
        </span>
        <div>
          <h2>A map, not a straight line.</h2>
          <p>
            Discovery, building, and growth overlap. Revisit an assumption
            whenever the evidence changes. Complete milestones in the order your
            venture needs.
          </p>
          <Progress value={(count / 8) * 100} label="Journey progress" />
        </div>
        <span className="journey-percentage">
          {Math.round((count / 8) * 100)}
          <small>% explored</small>
        </span>
      </div>
      <div className="view-tabs">
        <button
          className={tab === "milestones" ? "active" : ""}
          onClick={() => setTab("milestones")}
        >
          Your milestones
        </button>
        <button
          className={tab === "experiments" ? "active" : ""}
          onClick={() => setTab("experiments")}
        >
          All experiments <span>{actions.length}</span>
        </button>
      </div>
      {tab === "milestones" ? (
        <div className="journey-map">
          {items.map((m, index) => (
            <article
              className={`journey-card ${m.complete ? "complete" : ""}`}
              key={m.id}
            >
              <div className="journey-number">
                {m.complete ? (
                  <Icon name="Check" size={20} />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </div>
              <div className="journey-card-copy">
                <div className="small-eyebrow">
                  {
                    [
                      "DISCOVERY",
                      "VALIDATION",
                      "PRODUCT",
                      "ECONOMICS",
                      "LAUNCH",
                      "GROWTH",
                      "CAPITAL",
                      "RESILIENCE",
                    ][index]
                  }
                </div>
                <h2>{m.title}</h2>
                <p>{m.subtitle}</p>
              </div>
              <span className="journey-card-symbol">
                <Icon name={m.icon} size={34} />
              </span>
              <div className="journey-card-footer">
                <Pill
                  className={m.complete ? "pill-soft-green" : "pill-neutral"}
                >
                  {m.complete ? (
                    <>
                      <Icon name="Check" size={13} /> Milestone reached
                    </>
                  ) : (
                    "A little further ahead"
                  )}
                </Pill>
                <button onClick={() => open("lesson", { lessonId: m.lesson })}>
                  Field guide <Icon name="ArrowUpRight" size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <ExperimentGrid game={game} open={open} />
      )}
      <div className="reflection-prompt">
        <Icon name="Compass" size={22} />
        <p>
          <strong>The journey is yours.</strong> These milestones organize
          learning; they don’t predict business success.
        </p>
      </div>
    </>
  );
}

export function ExperimentGrid({ game, open }) {
  return (
    <div className="experiment-grid">
      {actions.map((action) => {
        const reason = actionAvailability(game, action);
        const complete =
          reason?.includes("completed") || reason?.includes("Completed");
        return (
          <button
            key={action.id}
            className={`experiment-tile ${reason ? "tile-muted" : ""}`}
            onClick={() => open("action", { actionId: action.id })}
          >
            <div className="tile-top">
              <span className="action-symbol action-symbol-green">
                <Icon name={action.icon} size={23} />
              </span>
              <Pill className={reason ? "pill-neutral" : "pill-soft-green"}>
                {reason
                  ? complete
                    ? "Completed"
                    : "View details"
                  : "Ready to try"}
              </Pill>
            </div>
            <span className="small-eyebrow">{action.category}</span>
            <h3>{action.title}</h3>
            <p>{action.short}</p>
            <div className="tile-footer">
              <span>
                {reason ||
                  `From ${money(Math.min(...action.options.map((o) => o.cost)))} · 1 action`}
              </span>
              <Icon
                name={reason && !complete ? "LockKeyhole" : "ArrowUpRight"}
                size={16}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}

const canvasFields = [
  {
    key: "partners",
    title: "Key partners",
    icon: "HeartHandshake",
    prompt: "Who helps you deliver the promise?",
    placeholder: "Suppliers, distributors, communities…",
  },
  {
    key: "activities",
    title: "Key activities",
    icon: "Settings2",
    prompt: "What must you do particularly well?",
    placeholder: "The work that creates value…",
  },
  {
    key: "resources",
    title: "Key resources",
    icon: "Blocks",
    prompt: "What does the business depend on?",
    placeholder: "People, tools, knowledge, assets…",
  },
  {
    key: "proposition",
    title: "Value proposition",
    icon: "Sparkles",
    prompt: "Why would someone choose you?",
    placeholder: "The outcome you create for a specific customer…",
  },
  {
    key: "relationships",
    title: "Customer relationships",
    icon: "MessagesSquare",
    prompt: "How do you earn and keep trust?",
    placeholder: "Onboarding, service, retention…",
  },
  {
    key: "channels",
    title: "Channels",
    icon: "Megaphone",
    prompt: "How will the right people find you?",
    placeholder: "Discovery, buying, and delivery channels…",
  },
  {
    key: "segments",
    title: "Customer segments",
    icon: "UsersRound",
    prompt: "Whose specific problem are you solving?",
    placeholder: "A focused first customer segment…",
  },
  {
    key: "costs",
    title: "Cost structure",
    icon: "Wallet",
    prompt: "What does it cost to deliver value?",
    placeholder: "Fixed costs, variable costs, acquisition…",
  },
  {
    key: "revenue",
    title: "Revenue streams",
    icon: "CircleDollarSign",
    prompt: "What will people actually pay for?",
    placeholder: "Who pays, for what, and how often…",
  },
];

export function Canvas({ game, open, onEdit }) {
  const [mode, setMode] = useState("canvas");
  const last = game.history.at(-1);
  const margin = contribution(game);
  const totalExperiments =
    game.history.reduce((sum, h) => sum + h.experiments, 0) + game.spend;
  return (
    <>
      <PageHeading
        eyebrow="SEE HOW THE PIECES FIT"
        title="A business is a system."
        description="Make your assumptions visible. Update them as the evidence comes in."
      >
        <button
          className="button button-outline"
          onClick={() => open("lesson", { lessonId: "economics" })}
        >
          <Icon name="BookOpen" size={16} /> A little guidance
        </button>
      </PageHeading>
      <div className="view-tabs">
        <button
          className={mode === "canvas" ? "active" : ""}
          onClick={() => setMode("canvas")}
        >
          Business model canvas
        </button>
        <button
          className={mode === "numbers" ? "active" : ""}
          onClick={() => setMode("numbers")}
        >
          The economics
        </button>
      </div>
      {mode === "canvas" ? (
        <>
          <div className="canvas-explainer">
            <Icon name="PencilLine" size={19} />
            <p>
              <strong>A living sketch of your business.</strong> Every box is
              editable and saves automatically. These are hypotheses until you
              test them.
            </p>
          </div>
          <div className="business-canvas">
            {canvasFields.map((field) => (
              <div
                key={field.key}
                className={`canvas-cell canvas-${field.key}`}
              >
                <div className="canvas-cell-title">
                  <Icon name={field.icon} size={18} />
                  <label htmlFor={`canvas-${field.key}`}>{field.title}</label>
                  <Icon name="PencilLine" size={12} />
                </div>
                <span className="canvas-prompt">{field.prompt}</span>
                <textarea
                  id={`canvas-${field.key}`}
                  value={game.canvas[field.key] || ""}
                  onChange={(e) => onEdit(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  maxLength={1500}
                />
                <span className="hypothesis-tag">WORKING HYPOTHESIS</span>
              </div>
            ))}
          </div>
          <div className="problem-note">
            <Icon name="Target" size={23} />
            <div>
              <label htmlFor="problem-hypothesis">
                The problem you’re here to solve
              </label>
              <input
                id="problem-hypothesis"
                value={game.canvas.problem || ""}
                onChange={(e) => onEdit("problem", e.target.value)}
                maxLength={500}
              />
            </div>
          </div>
          <p className="source-credit">
            Canvas structure adapted from{" "}
            <a
              href="https://www.strategyzer.com/library/the-business-model-canvas"
              target="_blank"
              rel="noreferrer"
            >
              Strategyzer’s Business Model Canvas{" "}
              <Icon name="ExternalLink" size={12} />
            </a>
            . Notes describe your hypothesis; they do not change the
            simulation’s numeric model.
          </p>
        </>
      ) : (
        <div className="economics-page">
          <section className="panel economics-formula">
            <div className="small-eyebrow">
              EVERY CUSTOMER HAS AN ECONOMIC STORY
            </div>
            <h2>What’s left after you deliver?</h2>
            <div className="formula-row">
              <div>
                <span>Net weekly revenue</span>
                <strong>{exactMoney(netPrice(game))}</strong>
                <small>per subscriber · tax excluded</small>
              </div>
              <Icon name="Minus" />
              <div>
                <span>Variable cost</span>
                <strong>{exactMoney(unitCost(game))}</strong>
                <small>per active subscriber</small>
              </div>
              <span className="equals">=</span>
              <div className="contribution-block">
                <span>Contribution</span>
                <strong>{exactMoney(margin)}</strong>
                <small>
                  {Math.round((margin / netPrice(game)) * 100)}% contribution
                  margin
                </small>
              </div>
            </div>
            <p>
              Contribution pays your fixed costs. It becomes operating profit
              only after those fixed costs are covered.
            </p>
          </section>
          <div className="economics-grid">
            <section className="panel">
              <span className="action-symbol action-symbol-green">
                <Icon name="Calculator" size={24} />
              </span>
              <h2>Your operating break-even</h2>
              <div className="big-number">
                {Number.isFinite(breakEven(game)) ? breakEven(game) : "∞"}
                <span>active customers</span>
              </div>
              <div className="formula-box">
                {money(fixedCost(game))} fixed costs ÷ {exactMoney(margin)}{" "}
                contribution
              </div>
              <p>
                Rounded up to a whole customer. This covers weekly variable and
                fixed operating costs. Experiment spend, taxes, founder pay
                beyond modeled costs, and financing are excluded.
              </p>
              <Progress
                value={
                  Number.isFinite(breakEven(game))
                    ? (game.customers / breakEven(game)) * 100
                    : 0
                }
                label="Progress to operating break-even"
              />
              <small>{game.customers} customers today</small>
            </section>
            <section className="panel">
              <span className="action-symbol action-symbol-orange">
                <Icon name="Wallet" size={24} />
              </span>
              <h2>Cash is a different story.</h2>
              <div className="finance-list">
                <div>
                  <span>Total outside financing</span>
                  <strong>{money(game.funding)}</strong>
                </div>
                <div>
                  <span>Total experiment / event cash use</span>
                  <strong>{money(totalExperiments)}</strong>
                </div>
                <div>
                  <span>Your current ownership</span>
                  <strong>{game.equity.toFixed(1)}%</strong>
                </div>
                <div>
                  <span>Latest weekly operating profit</span>
                  <strong>{money(last.profit)}</strong>
                </div>
              </div>
              <p>
                Investment increases cash, not revenue. Product experiments use
                cash even when operating profit is positive. Event cash receipts
                appear as negative event cash use.
              </p>
            </section>
          </div>
          <section className="panel ledger-panel">
            <h2>Your weekly ledger</h2>
            <p>
              Every closed week, reconciled. Bank cash includes customer
              receipts, grant income and equity financing, less delivery,
              operating, experiment, enforcement and tax payments. Available
              cash also protects unpaid tax reserves.{" "}
              {game.simulation &&
                "Inventory cash adjustment adds back goods expensed and subtracts purchases paid, so stock is never charged twice. Construction and recruitment are expensed in this simplified model."}
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Week</th>
                    <th>Net sales</th>
                    <th>Grant income</th>
                    <th>Tax paid</th>
                    <th>Enforcement</th>
                    <th>Variable</th>
                    <th>Fixed</th>
                    {game.simulation && (
                      <>
                        <th>Trade charges</th>
                        <th>Inventory cash adjustment</th>
                      </>
                    )}
                    <th>Experiments / events</th>
                    <th>Financing</th>
                    <th>Bank cash</th>
                    <th>Tax reserve</th>
                    <th>Available</th>
                  </tr>
                </thead>
                <tbody>
                  {game.history.length === 1 ? (
                    <tr>
                      <td
                        colSpan={game.simulation ? 14 : 12}
                        className="table-empty"
                      >
                        End your first week to begin the ledger.
                      </td>
                    </tr>
                  ) : (
                    game.history
                      .filter((h) => h.week > 0)
                      .map((h) => (
                        <tr key={h.week}>
                          <td>{String(h.week).padStart(2, "0")}</td>
                          <td>{money(h.revenue)}</td>
                          <td>{money(h.grantIncome || 0)}</td>
                          <td>{money(h.taxPaid || 0)}</td>
                          <td>{money(h.penalties || 0)}</td>
                          <td>{money(h.variableCosts)}</td>
                          <td>{money(h.fixedCosts)}</td>
                          {game.simulation && (
                            <>
                              <td>{money(h.operatingCharges || 0)}</td>
                              <td>{money(h.inventoryCashAdjustment || 0)}</td>
                            </>
                          )}
                          <td>{money(h.experiments)}</td>
                          <td>{money(h.financing)}</td>
                          <td>
                            <strong>{money(h.cash)}</strong>
                          </td>
                          <td>{money(h.taxReserve || 0)}</td>
                          <td>
                            <strong>{money(h.availableCash ?? h.cash)}</strong>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export function Journal({ game, open, onExport, onDeleteNote }) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const entries = [
    ...game.log,
    ...game.notes.map((n) => ({
      ...n,
      type: "note",
      category: "Your reflection",
    })),
  ]
    .filter(
      (e) =>
        (tab === "all" ||
          (tab === "notes" ? e.type === "note" : e.type !== "note")) &&
        `${e.title} ${e.feedback || e.body || ""} ${e.learning || ""}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) => b.week - a.week);
  return (
    <>
      <PageHeading
        eyebrow="YOUR LEARNING, CAPTURED"
        title="A notebook for the messy middle."
        description="Every experiment leaves a clue. Keep the ones that change your mind."
      >
        <button
          className="button button-outline"
          onClick={onExport}
          aria-label="Export field notes"
        >
          <Icon name="Download" size={17} />
          <span>Export</span>
        </button>
        <button className="button button-dark" onClick={() => open("note")}>
          <Icon name="Plus" size={17} /> Write a field note
        </button>
      </PageHeading>
      <div className="journal-toolbar">
        <div className="view-tabs">
          {[
            ["all", "All field notes"],
            ["decisions", "Experiment log"],
            ["notes", "Your reflections"],
          ].map(([id, label]) => (
            <button
              key={id}
              className={tab === id ? "active" : ""}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="search-box">
          <Icon name="Search" size={17} />
          <input
            aria-label="Search field notes"
            placeholder="Find an insight…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      {!entries.length ? (
        <EmptyState
          icon="NotebookPen"
          title={
            search
              ? "That insight isn’t here yet."
              : "A fresh page. A good place to start."
          }
          action={
            <button className="button button-dark" onClick={() => open("note")}>
              Capture a thought <Icon name="Plus" size={16} />
            </button>
          }
        >
          {search
            ? "Try another search, or capture a new reflection."
            : "Your experiment results will appear here automatically. Add a thought, a question, or something you want to test."}
        </EmptyState>
      ) : (
        <div className="journal-grid">
          {entries.map((entry) => (
            <article
              className={`journal-card ${entry.type === "note" ? "personal-note" : ""}`}
              key={entry.id}
            >
              <div className="journal-card-meta">
                <span>
                  <Icon
                    name={
                      entry.type === "note"
                        ? "PencilLine"
                        : entry.type === "moment"
                          ? "Zap"
                          : "FlaskConical"
                    }
                    size={15}
                  />
                  {entry.category}
                </span>
                <span>WEEK {String(entry.week).padStart(2, "0")}</span>
              </div>
              <h2>{entry.title}</h2>
              <p>{entry.feedback || entry.body}</p>
              {entry.learning && (
                <div className="journal-learning">
                  <Icon name="Lightbulb" size={17} />
                  <p>{entry.learning}</p>
                </div>
              )}
              <div className="journal-card-footer">
                {entry.lesson ? (
                  <button
                    onClick={() => open("lesson", { lessonId: entry.lesson })}
                  >
                    Explore the concept <Icon name="ArrowUpRight" size={15} />
                  </button>
                ) : (
                  <span>A thought worth keeping.</span>
                )}
                {entry.type === "note" ? (
                  <button
                    className="delete-note"
                    aria-label={`Delete note ${entry.title}`}
                    onClick={() => onDeleteNote(entry.id)}
                  >
                    Delete
                  </button>
                ) : (
                  <span>{money(entry.cost)} invested</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

const lessonIcons = {
  discovery: "MessagesSquare",
  validation: "FlaskConical",
  mvp: "Blocks",
  economics: "Calculator",
  growth: "TrendingUp",
  team: "UsersRound",
  funding: "Landmark",
  responsibility: "ShieldCheck",
};
export function Playbook({ game, open }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const filtered = lessons.filter(
    (l) =>
      (category === "all" ||
        (category === "checked" && game.passedLessons.includes(l.id)) ||
        (category === "unexplored" && !game.passedLessons.includes(l.id))) &&
      `${l.title} ${l.summary} ${l.category}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="A LITTLE KNOWLEDGE GOES A LONG WAY"
        title="Your founder’s field guide."
        description="Practical ideas for the decisions in front of you. Read, reflect, try something."
      >
        <Pill className="pill-soft-green">
          <Icon name="GraduationCap" size={17} />
          {game.passedLessons.length} of 8 concepts checked
        </Pill>
      </PageHeading>
      <div className="playbook-feature">
        <div>
          <span className="small-eyebrow">BUILT ON IDEAS THAT HOLD UP</span>
          <h2>
            Learn the thinking.
            <br />
            Practice the doing.
          </h2>
          <p>
            Customer development, lean experiments, business models, and
            responsible growth—connected to the choices you make in Foundry.
          </p>
          <button
            className="button button-dark"
            onClick={() => open("lesson", { lessonId: "discovery" })}
          >
            Start with the customer <Icon name="ArrowUpRight" size={17} />
          </button>
        </div>
        <div className="book-illustration" aria-hidden="true">
          <span className="book-star">✳</span>
          <div className="illustrated-book">
            <span>THE FOUNDER’S</span>
            <strong>
              Field
              <br />
              Guide<span>.</span>
            </strong>
            <Icon name="Sprout" size={56} />
            <small>STAY CURIOUS. KEEP BUILDING.</small>
          </div>
          <span className="book-leaf">
            <Icon name="Leaf" size={48} />
          </span>
        </div>
      </div>
      <div className="journal-toolbar">
        <div className="view-tabs">
          {[
            ["all", "All concepts"],
            ["unexplored", "To explore"],
            ["checked", "Checked"],
          ].map(([id, label]) => (
            <button
              key={id}
              className={category === id ? "active" : ""}
              onClick={() => setCategory(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="search-box">
          <Icon name="Search" size={17} />
          <input
            aria-label="Search the playbook"
            placeholder="What are you curious about?"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      {filtered.length ? (
        <div className="lesson-grid">
          {filtered.map((lesson, index) => (
            <button
              key={lesson.id}
              className="lesson-card"
              onClick={() => open("lesson", { lessonId: lesson.id })}
            >
              <div className="lesson-card-top">
                <span
                  className={`action-symbol action-symbol-${["green", "orange", "purple", "sand"][index % 4]}`}
                >
                  <Icon name={lessonIcons[lesson.id]} size={24} />
                </span>
                {game.passedLessons.includes(lesson.id) ? (
                  <Pill className="pill-soft-green">
                    <Icon name="Check" size={13} /> Concept checked
                  </Pill>
                ) : (
                  <span className="reading-time">
                    <Icon name="Clock3" size={13} />
                    {lesson.readTime || "4 min"}
                  </span>
                )}
              </div>
              <span className="small-eyebrow">{lesson.category}</span>
              <h2>{lesson.title}</h2>
              <p>{lesson.summary}</p>
              <div className="lesson-card-footer">
                Open the field guide <Icon name="ArrowUpRight" size={17} />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState icon="Search" title="A little more exploring ahead.">
          Try another search or check a different collection.
        </EmptyState>
      )}
      <section className="sources-panel">
        <div className="small-eyebrow">THE IDEAS BEHIND THE EXPERIENCE</div>
        <h2>Good thinking has roots.</h2>
        <p>
          Foundry draws on the sources below. The game’s numerical rules are
          simplified teaching choices, not results from these sources or
          predictions of business success.
        </p>
        <div className="source-list">
          {sources.map((source, index) => (
            <a key={index} href={source.url} target="_blank" rel="noreferrer">
              <span className="source-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <strong>{source.title}</strong>
                <span>{source.author}</span>
              </div>
              <Icon name="ExternalLink" size={16} />
            </a>
          ))}
        </div>
        <button className="text-button" onClick={() => open("model")}>
          How the simulation works <Icon name="ArrowUpRight" size={16} />
        </button>
      </section>
    </>
  );
}
