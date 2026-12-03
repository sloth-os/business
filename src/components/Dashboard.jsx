import React, { useState } from "react";
import {
  currentStage,
  money,
  runway,
  milestones,
  recommendedActions,
  actionAvailability,
  MAX_WEEKS,
  getVenture,
  fixedCost,
} from "../engine.js";
import { Icon, Pill, Avatar, Progress, MiniChart } from "./ui.jsx";
import VentureIllustration from "./VentureIllustration.jsx";

const chapters = [
  [
    "THE FIRST SPARK",
    "Small steps.",
    "Big possibilities.",
    "Every lasting business starts with a question. Get curious, meet your customers, and give your idea a little room to grow.",
  ],
  [
    "FROM IDEA TO EVIDENCE",
    "Less guessing.",
    "More discovering.",
    "Put your assumptions to the test. A small, honest experiment can tell you more than a perfect business plan.",
  ],
  [
    "SOMETHING REAL",
    "Open doors.",
    "Open possibilities.",
    "A real customer changes everything. Launch thoughtfully, listen closely, and make the experience a little better.",
  ],
  [
    "A LITTLE MOMENTUM",
    "Find your rhythm.",
    "Build your future.",
    "Keep an eye on the numbers and an ear on your customers. Thoughtful growth is a practice, not a finish line.",
  ],
];

export default function Dashboard({ game, open, navigate, onEndWeek }) {
  const chapter =
    chapters[game.week <= 2 ? 0 : game.week <= 4 ? 1 : game.week <= 7 ? 2 : 3];
  const done = milestones(game).filter((m) => m.complete).length;
  const run = runway(game);
  const last = game.history.at(-1);
  const suggestions = recommendedActions(game);
  const venture = getVenture(game);
  const displayedWeek = game.finished ? game.lastReport?.week || 12 : game.week;
  const stageLesson =
    game.week <= 2
      ? "discovery"
      : game.week <= 4
        ? "validation"
        : game.week <= 7
          ? "economics"
          : "growth";
  const mentorTitles = {
    discovery: "Fall in love with the problem.",
    validation: "A small test beats a big guess.",
    economics: "Revenue is a start. Margin matters.",
    growth: "Make it worth coming back for.",
  };
  const mentorText = {
    discovery:
      "Before you build something people can use, understand something they can’t ignore. Your first job is to listen.",
    validation:
      "The goal isn’t to prove you’re right. It’s to learn what is true—while you still have room to change your mind.",
    economics:
      "A growing customer count feels good. A healthy contribution margin gives you the room to keep serving them.",
    growth:
      "Your happiest customers are more than a metric. Understand what brought them value, and keep delivering it.",
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR VENTURE, IN THE MAKING</div>
          <h1>
            {game.finished
              ? "Look how far you’ve come."
              : "Let’s build something real."}
          </h1>
          <p>A little courage, a little curiosity. You’ve got this.</p>
        </div>
        <div className="week-control">
          <span className="week-label">
            <span className="week-dot" />
            Week{" "}
            <strong>
              {String(Math.min(displayedWeek, 12)).padStart(2, "0")}
            </strong>
            <span>/ 12</span>
          </span>
          <button
            className="button button-dark"
            onClick={onEndWeek}
            disabled={!!game.pendingEvent}
          >
            {game.finished ? "Your reflection" : "End week"}
            <Icon name="ArrowRight" size={17} />
          </button>
        </div>
      </div>

      <section className="venture-hero" aria-label="Your current chapter">
        <div className="hero-copy">
          <div className="hero-chapter">
            <span className="chapter-dot" />
            CHAPTER{" "}
            {String(
              game.week <= 2 ? 1 : game.week <= 4 ? 2 : game.week <= 7 ? 3 : 4,
            ).padStart(2, "0")}
            <span className="chapter-line" />
            {chapter[0]}
          </div>
          <h2>
            {chapter[1]}
            <br />
            <span>{chapter[2]}</span>
          </h2>
          <p>{chapter[3]}</p>
          <div className="hero-actions">
            <button
              className="button button-dark"
              disabled={game.finished || !!game.pendingEvent}
              onClick={() =>
                !game.actionsLeft
                  ? open("endweek")
                  : open("action", {
                      actionId:
                        suggestions.find((a) => !actionAvailability(game, a))
                          ?.id || "interview",
                    })
              }
            >
              {!game.actionsLeft
                ? "See your progress"
                : game.week === 1 && game.actionsLeft === 2
                  ? "Make your first move"
                  : "Make your next move"}
              <Icon name="ArrowUpRight" size={17} />
            </button>
            <button className="text-button" onClick={() => open("welcome")}>
              How to play <Icon name="CircleHelp" size={15} />
            </button>
          </div>
        </div>
        <div className="hero-illustration">
          <VentureIllustration />
          <div className="hero-sticker">
            <span className="sticker-icon">
              <Icon name="Sprout" size={22} />
            </span>
            <div>
              A good idea.
              <br />
              <strong>A better tomorrow.</strong>
            </div>
            <span className="sticker-star">✳</span>
          </div>
        </div>
        <span className="hero-corner">EST. THIS MOMENT</span>
      </section>

      <div className="journey-strip">
        <div>
          <span className="stage-icon">
            <Icon name="Compass" size={16} />
          </span>
          <strong>{currentStage(game)}</strong>
          <span className="strip-divider" />
          <span>Every small step counts.</span>
        </div>
        <button onClick={() => navigate("journey")}>
          <span>{done} of 8 milestones</span>
          <Progress value={(done / 8) * 100} label="Completed milestones" />
          <Icon name="ArrowRight" size={16} />
        </button>
      </div>

      <section className="metrics-grid" aria-label="Your venture at a glance">
        <Metric
          title="Cash on hand"
          value={money(game.cash)}
          icon="Wallet"
          color="green"
          help="Cash available now. Investment increases cash but is not revenue."
          footer={
            game.history.length === 1
              ? "Your starting fuel"
              : `${last.net >= 0 ? "+" : "−"}${money(Math.abs(last.net))} last week before financing`
          }
          trend={game.history.map((h) => h.cash)}
        />
        <Metric
          title="Active customers"
          value={game.customers.toLocaleString()}
          icon="UsersRound"
          color="orange"
          help="Paying weekly subscribers. New customers join and existing customers can churn at each week’s close."
          footer={
            game.launched
              ? `${last.newCustomers || 0} joined · ${last.churned || 0} left last week`
              : "Your first fans are out there"
          }
          trend={game.history.map((h) => h.customers)}
        />
        <Metric
          title="Customer insight"
          value={
            <>
              {game.fit}
              <span className="metric-unit">/ 100</span>
            </>
          }
          icon="Lightbulb"
          color="purple"
          help="A teaching index for how well you understand your target customer. It is not a measured product-market fit probability."
          footer={
            game.fit < 30
              ? "An idea with room to learn"
              : game.fit < 65
                ? "Turning questions into clarity"
                : "A clearer picture of the problem"
          }
          trend={game.history.map((h) => h.fit)}
        />
        <Metric
          title="Cash runway"
          value={
            Number.isFinite(run) ? (
              <>
                {run.toFixed(1)}
                <span className="metric-unit">weeks</span>
              </>
            ) : (
              <span className="profitable-value">Cash positive</span>
            )
          }
          icon="Hourglass"
          color="sand"
          help="Cash divided by average weekly net cash use from the last three closed weeks, excluding financing. Before week 1, it uses fixed operating costs. It is a scenario estimate, not a forecast."
          footer={
            game.history.length === 1
              ? `At ${money(fixedCost(game))} weekly overhead`
              : "Based on recent cash use"
          }
          trend={game.history.map((h) => h.cash / Math.max(1, fixedCost(game)))}
        />
      </section>

      <div className="dashboard-main-grid">
        <section className="panel experiments-panel">
          <div className="panel-heading">
            <div>
              <div className="small-eyebrow">LEARNING BY DOING</div>
              <h2>Your next small steps</h2>
            </div>
            <Pill
              className={game.actionsLeft ? "pill-soft-green" : "pill-neutral"}
            >
              <span className="pill-dot" />
              {game.finished
                ? "Season complete"
                : `${game.actionsLeft} ${game.actionsLeft === 1 ? "action" : "actions"} left`}
            </Pill>
          </div>
          <p className="section-description">
            Pick an experiment. Make a little progress.
          </p>
          <div className="experiment-list">
            {suggestions.map((action, index) => {
              const unavailable = actionAvailability(game, action);
              const complete = game.weekActions.includes(action.id);
              return (
                <button
                  key={action.id}
                  className={`experiment-row ${complete ? "experiment-complete" : ""}`}
                  onClick={() => open("action", { actionId: action.id })}
                  aria-label={`${action.title}${complete ? ", completed" : ""}`}
                >
                  <span
                    className={`action-symbol action-symbol-${["green", "orange", "purple"][index]}`}
                  >
                    <Icon name={complete ? "Check" : action.icon} size={22} />
                  </span>
                  <span className="experiment-copy">
                    <strong>
                      {action.title}
                      {index === 0 && !complete && !unavailable && (
                        <span className="recommended-label">
                          GOOD FIRST STEP
                        </span>
                      )}
                    </strong>
                    <span>
                      {complete
                        ? "Experiment complete. An insight worth keeping."
                        : action.short}
                    </span>
                    <small>
                      {complete
                        ? "Completed this week"
                        : unavailable ||
                          `From ${money(Math.min(...action.options.map((o) => o.cost)))} · 1 action`}
                    </small>
                  </span>
                  <span
                    className={`experiment-arrow ${complete ? "done" : ""}`}
                  >
                    <Icon
                      name={complete ? "Check" : "ArrowUpRight"}
                      size={18}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <button
            className="panel-bottom-link"
            onClick={() => open("allactions")}
          >
            Explore all experiments <Icon name="ArrowRight" size={16} />
          </button>
        </section>

        <aside className="mentor-card">
          <div className="mentor-top">
            <div className="mentor-label">
              <Icon name="Sparkles" size={16} /> A LITTLE WISDOM
            </div>
            <span className="mentor-decoration">✳</span>
          </div>
          <h2>{mentorTitles[stageLesson]}</h2>
          <p>{mentorText[stageLesson]}</p>
          <div className="mentor-person">
            <Avatar mentor />
            <div>
              <strong>Alex, your founder mentor</strong>
              <span>Here for the learning curve.</span>
            </div>
          </div>
          <button onClick={() => open("lesson", { lessonId: stageLesson })}>
            Read the field guide <Icon name="ArrowUpRight" size={16} />
          </button>
          <div className="mentor-card-bottom">
            <span>
              <Icon name="Clock3" size={13} /> A 4-minute perspective shift
            </span>
            <span className="mentor-dots">
              <i />
              <i />
              <i />
            </span>
          </div>
        </aside>
      </div>

      <div className="dashboard-bottom-grid">
        <section className="panel chart-panel">
          <RevenueChart game={game} />
        </section>
        <section className="panel milestone-panel">
          <div className="panel-heading">
            <div>
              <div className="small-eyebrow">THE BIGGER PICTURE</div>
              <h2>Little wins add up.</h2>
            </div>
            <span className="milestone-fraction">
              {done}
              <span>/8</span>
            </span>
          </div>
          <div className="mini-milestones">
            {milestones(game)
              .slice(0, 4)
              .map((milestone, i) => (
                <button
                  key={milestone.id}
                  onClick={() => open("lesson", { lessonId: milestone.lesson })}
                >
                  <span
                    className={`milestone-check ${milestone.complete ? "is-complete" : ""}`}
                  >
                    {milestone.complete ? (
                      <Icon name="Check" size={13} />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <span>{milestone.title}</span>
                  <Icon name="ChevronRight" size={14} />
                </button>
              ))}
          </div>
          <button
            className="panel-bottom-link"
            onClick={() => navigate("journey")}
          >
            See your whole journey <Icon name="ArrowRight" size={16} />
          </button>
        </section>
      </div>
      <section className="venture-pulse" aria-label="Your venture’s pulse">
        <div className="pulse-heading">
          <Icon name="Heart" size={20} />
          <div>
            <h2>The health behind the numbers.</h2>
            <p>A business runs on more than cash.</p>
          </div>
        </div>
        <div className="pulse-signals">
          {[
            ["Product quality", game.quality, "Blocks"],
            ["Customer trust", game.trust, "HeartHandshake"],
            ["Team morale", game.morale, "UsersRound"],
          ].map(([label, value, icon]) => (
            <div className="pulse-signal" key={label}>
              <div>
                <span>
                  <Icon name={icon} size={14} />
                  {label}
                </span>
                <strong>
                  {value}
                  <small>/100</small>
                </strong>
              </div>
              <Progress value={value} label={label} />
            </div>
          ))}
        </div>
        <button
          className="pulse-ownership"
          onClick={() => {
            navigate("canvas");
          }}
        >
          <strong>
            {game.equity.toFixed(0)}
            <small>%</small>
          </strong>
          <span>
            Your ownership <Icon name="ArrowUpRight" size={13} />
          </span>
        </button>
      </section>
      <div className="reflection-prompt">
        <Icon name="NotebookPen" size={20} />
        <p>
          <strong>One thing you learned today?</strong> The best insights are
          the ones you keep.
        </p>
        <button onClick={() => open("note")}>
          Write a field note <Icon name="Plus" size={16} />
        </button>
      </div>
    </>
  );
}

function Metric({ title, value, icon, color, help, footer, trend }) {
  return (
    <article className="metric-card">
      <div className="metric-label">
        <span>{title}</span>
        <span
          className={`metric-icon ${color}`}
          role="img"
          title={help}
          tabIndex={0}
          aria-label={help}
        >
          <Icon name={icon} size={17} />
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-footer">
        <span>{footer}</span>
        <MiniChart
          points={trend.length > 1 ? trend : [trend[0], trend[0]]}
          color={
            color === "orange"
              ? "#d38a6b"
              : color === "purple"
                ? "#aaa0c5"
                : "#8da69a"
          }
        />
      </div>
    </article>
  );
}

export function RevenueChart({ game }) {
  const [metric, setMetric] = useState("revenue");
  const history = game.history;
  const max =
    metric === "cash"
      ? Math.max(30000, ...history.map((h) => h.cash))
      : metric === "customers"
        ? Math.max(50, ...history.map((h) => h.customers))
        : Math.max(1000, ...history.map((h) => h.revenue));
  const min =
    metric === "cash" && Math.min(...history.map((h) => h.cash)) < 0
      ? Math.min(...history.map((h) => h.cash))
      : 0;
  const x = (week) => 50 + (week / 12) * 505;
  const y = (value) => 158 - ((value - min) / (max - min)) * 130;
  const points = history.map((h) => `${x(h.week)},${y(h[metric])}`);
  const last = history.at(-1);
  return (
    <>
      <div className="panel-heading chart-heading">
        <div>
          <div className="small-eyebrow">PROGRESS, NOT PERFECTION</div>
          <h2>Your venture, in numbers</h2>
        </div>
        <div className="chart-toggle" aria-label="Chart metric">
          {["revenue", "cash", "customers"].map((key) => (
            <button
              key={key}
              className={metric === key ? "active" : ""}
              aria-pressed={metric === key}
              onClick={() => setMetric(key)}
            >
              {key === "revenue"
                ? "Revenue"
                : key === "cash"
                  ? "Cash"
                  : "People"}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-value">
        {metric === "customers" ? last.customers : money(last[metric])}
        <span>
          {metric === "revenue"
            ? "weekly revenue"
            : metric === "cash"
              ? "at last week’s close"
              : "active subscribers"}
        </span>
      </div>
      <div className="revenue-chart">
        <svg
          viewBox="0 0 590 190"
          role="img"
          aria-label={`${metric} by week, most recent value ${last[metric]}`}
        >
          <defs>
            <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ab4a3" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#9ab4a3" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((f) => (
            <g key={f}>
              <line
                x1="50"
                y1={y(min + (max - min) * f)}
                x2="555"
                y2={y(min + (max - min) * f)}
                stroke="#e9ece6"
                strokeDasharray="3 5"
              />
              <text
                x="37"
                y={y(min + (max - min) * f) + 4}
                textAnchor="end"
                fill="#92978f"
                fontSize="10"
              >
                {metric === "customers"
                  ? Math.round(min + (max - min) * f)
                  : money(min + (max - min) * f, true)}
              </text>
            </g>
          ))}
          {[0, 3, 6, 9, 12].map((w) => (
            <text
              key={w}
              x={x(w)}
              y="184"
              textAnchor="middle"
              fill="#92978f"
              fontSize="10"
            >
              {w === 0 ? "Start" : `Week ${w}`}
            </text>
          ))}
          {history.length > 1 && (
            <>
              <path
                d={`M${points.join(" L")} L${x(last.week)},158 L50,158 Z`}
                fill="url(#chart-fill)"
              />
              <polyline
                points={points.join(" ")}
                fill="none"
                stroke="#6a8d78"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
          {history.map((h) => (
            <circle
              key={h.week}
              cx={x(h.week)}
              cy={y(h[metric])}
              r="4"
              fill="#6a8d78"
              stroke="white"
              strokeWidth="2"
            >
              <title>
                Week {h.week}:{" "}
                {metric === "customers" ? h[metric] : money(h[metric])}
              </title>
            </circle>
          ))}
        </svg>
        {history.length === 1 && (
          <div className="chart-empty">
            <Icon name="TrendingUp" size={21} />
            <span>Your story is just getting started.</span>
            <small>End your first week to see your progress.</small>
          </div>
        )}
      </div>
      <div className="chart-legend">
        <span>
          <i /> Your{" "}
          {getVenture(game).name === game.name ? game.name : "venture"} journey
        </span>
        <span>A little better, week by week.</span>
      </div>
    </>
  );
}
