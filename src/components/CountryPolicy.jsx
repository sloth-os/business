import React, { useState } from "react";
import {
  Landmark,
  ShieldCheck,
  Wallet,
  ReceiptText,
  Globe2,
  ArrowUpRight,
  Check,
  Clock3,
  AlertTriangle,
  FileCheck2,
  ExternalLink,
  Sprout,
} from "lucide-react";
import {
  getCountry,
  governmentSummary,
  grantProgram,
  actions,
  actionAvailability,
  optionAvailability,
  money,
  netPrice,
} from "../engine.js";
import { COUNTRY_MODEL } from "../countries.js";
import { PageHeading } from "./Views.jsx";
import { Pill, Progress } from "./ui.jsx";
import "../policy.css";

const preciseMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const percent = (value) => `${Math.round(value * 10000) / 100}%`;
export default function CountryPolicy({ game, open }) {
  const [tab, setTab] = useState("obligations");
  const country = getCountry(game),
    summary = governmentSummary(game),
    { readiness } = summary;
  return (
    <div className="country-policy">
      <PageHeading
        eyebrow="CITY HALL · THE RULES AROUND YOUR VENTURE"
        title="Build where you belong."
        description="Country, public institutions, and the promises that give your business permission to grow."
      >
        <button
          className="button button-outline"
          onClick={() => open("newgame")}
        >
          <Globe2 size={15} /> Choose a new campaign
        </button>
      </PageHeading>
      <section className="country-banner">
        <span className="country-emblem">
          <Landmark size={38} strokeWidth={1.3} />
          <small>{country.code}</small>
        </span>
        <div>
          <div className="small-eyebrow">YOUR COUNTRY SCENARIO</div>
          <h2>
            {country.flag} {country.name}
          </h2>
          <p>{country.tagline}</p>
        </div>
        <div className="country-readiness">
          <strong>
            {readiness.score}
            <small>%</small>
          </strong>
          <span>Operating readiness</span>
          <Progress value={readiness.score} label="Operating readiness" />
        </div>
      </section>
      <div className="policy-stat-grid">
        <PolicyStat
          icon={Wallet}
          label="Available to spend"
          value={money(summary.availableCash)}
          caption="After your protected tax reserve"
        />
        <PolicyStat
          icon={ReceiptText}
          label="Tax reserve"
          value={money(summary.taxReserve)}
          caption="Held for future settlement"
        />
        <PolicyStat
          icon={Sprout}
          label="Public support received"
          value={money(summary.totalGrantIncome)}
          caption="Company income · no equity issued"
        />
        <PolicyStat
          icon={ShieldCheck}
          label="Open obligations"
          value={
            readiness.obligations.filter(
              (item) => item.required && item.status !== "complete",
            ).length
          }
          caption={
            readiness.nextDeadline
              ? `Next scenario deadline: week ${readiness.nextDeadline}`
              : "Your operating files are in order"
          }
        />
      </div>
      <div className="view-tabs policy-tabs">
        {[
          ["obligations", "Operating obligations"],
          ["tax", "Tax office"],
          ["grants", "Public support"],
          ["briefing", "Country briefing"],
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
      {tab === "obligations" && (
        <>
          <div className="policy-context">
            <ShieldCheck size={20} />
            <p>
              <strong>Permission is part of the product.</strong> Complete the
              relevant file before launch, protect customers, and prepare
              employment obligations as your team grows. Costs, checkpoints, and
              enforcement amounts here are fictional teaching rules.
            </p>
          </div>
          <div className="obligation-grid">
            {readiness.obligations.map((item) => (
              <article
                key={item.id}
                className={`obligation-card obligation-${item.status}`}
              >
                <div className="obligation-card-top">
                  <span className="obligation-symbol">
                    {item.status === "complete" ? (
                      <Check size={25} />
                    ) : item.overdue ? (
                      <AlertTriangle size={24} />
                    ) : (
                      <FileCheck2 size={24} />
                    )}
                  </span>
                  <Pill
                    className={
                      item.status === "complete"
                        ? "pill-soft-green"
                        : "pill-neutral"
                    }
                  >
                    {item.status === "complete"
                      ? "File complete"
                      : item.status === "not-required"
                        ? "Before your first hire"
                        : item.overdue
                          ? "Action overdue"
                          : `Due by week ${item.dueWeek}`}
                  </Pill>
                </div>
                <h2>{item.title}</h2>
                <p>{item.topics}</p>
                <div className="obligation-rule">
                  <Clock3 size={14} />
                  <span>
                    {item.status === "complete"
                      ? `Prepared in week ${item.completedWeek}`
                      : item.required
                        ? `Scenario enforcement: ${money(item.penaltyPerWeek)} / overdue week`
                        : "Prepare when you add a teammate"}
                  </span>
                </div>
                <button
                  className="button button-outline"
                  onClick={() =>
                    open("action", {
                      actionId: "compliance",
                      optionId: item.id,
                    })
                  }
                >
                  {item.status === "complete"
                    ? "Review your file"
                    : "Prepare this file"}
                  <ArrowUpRight size={15} />
                </button>
              </article>
            ))}
          </div>
          <div className="policy-reflection">
            <strong>A useful question for a real founder</strong>
            <p>
              Who regulates this activity, what must happen before the first
              transaction, and what evidence would show that you are meeting the
              obligation?
            </p>
          </div>
        </>
      )}
      {tab === "tax" && (
        <>
          <div className="policy-context">
            <ReceiptText size={21} />
            <p>
              <strong>A tax reserve is not spending money.</strong> Your country
              and product affect tax-inclusive prices, input credits, income
              tax, and the timing of cash payments. Actual filing calendars
              differ from the game’s checkpoints.
            </p>
          </div>
          <div className="tax-rate-cards">
            <section className="panel">
              <div className="small-eyebrow">{country.taxLabel}</div>
              <h2>Income tax scenario</h2>
              <div className="tax-rate">
                {percent(summary.taxes.incomeTaxRate)}
              </div>
              <p>
                Applied to cumulative simulated taxable income after eligible
                experiments and company grants. Prior game losses offset later
                profits. Fines do not reduce the taxable base.
              </p>
              <dl>
                <div>
                  <dt>Cumulative taxable income</dt>
                  <dd>{money(summary.taxes.taxableIncome || 0)}</dd>
                </div>
                <div>
                  <dt>Income tax accrued</dt>
                  <dd>{money(summary.taxes.incomeAccrued || 0)}</dd>
                </div>
                <div>
                  <dt>Already paid</dt>
                  <dd>{money(summary.taxes.incomePaid || 0)}</dd>
                </div>
                <div>
                  <dt>Outstanding reserve</dt>
                  <dd>{money(summary.taxes.incomePayable)}</dd>
                </div>
                <div>
                  <dt>Next game settlement</dt>
                  <dd>
                    {summary.taxes.nextIncomePaymentWeek
                      ? `Week ${summary.taxes.nextIncomePaymentWeek}`
                      : "Season settled"}
                  </dd>
                </div>
              </dl>
            </section>
            <section className="panel">
              <div className="small-eyebrow">YOUR VENTURE'S SUPPLIES</div>
              <h2>VAT / GST scenario</h2>
              <div className="tax-rate">
                {percent(summary.taxes.indirectTaxRate)}
              </div>
              <p>
                Posted subscription prices include modeled indirect tax. Revenue
                excludes tax collected on the government’s behalf. Eligible
                direct inputs receive modeled credits.
              </p>
              <dl>
                <div>
                  <dt>Customer pays per week</dt>
                  <dd>{preciseMoney(game.price)}</dd>
                </div>
                <div>
                  <dt>Revenue before indirect tax</dt>
                  <dd>{preciseMoney(netPrice(game))}</dd>
                </div>
                <div>
                  <dt>Tax collected to date</dt>
                  <dd>{money(summary.taxes.indirectCollected || 0)}</dd>
                </div>
                <div>
                  <dt>Input credits to date</dt>
                  <dd>{money(summary.taxes.indirectCredits || 0)}</dd>
                </div>
                <div>
                  <dt>Next game settlement</dt>
                  <dd>
                    {summary.taxes.nextIndirectPaymentWeek
                      ? `Week ${summary.taxes.nextIndirectPaymentWeek}`
                      : "Season settled"}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
          <div className="tax-cash-explainer">
            <span>
              Bank balance<strong>{money(game.cash)}</strong>
            </span>
            <i>−</i>
            <span>
              Protected tax reserve<strong>{money(summary.taxReserve)}</strong>
            </span>
            <i>=</i>
            <span>
              Available for decisions
              <strong>{money(summary.availableCash)}</strong>
            </span>
          </div>
          <div className="policy-reflection">
            <strong>Timing matters as much as the rate.</strong>
            <p>
              The game uses accelerated settlement checkpoints. A real
              corporation’s VAT/GST returns, income-tax installments, and annual
              assessments follow different rules. Read your country briefing for
              the official context.
            </p>
          </div>
        </>
      )}
      {tab === "grants" && (
        <>
          <div className="policy-context">
            <Landmark size={21} />
            <p>
              <strong>Public support funds a purpose.</strong> These two
              fictional challenges teach applications, eligibility, new eligible
              project costs, matching funds, and delayed reimbursement. Official
              links describe real programs with their own terms.
            </p>
          </div>
          <div className="grant-grid">
            {["innovation", "green"].map((id) => {
              const program = grantProgram(game, id),
                action = actions.find((item) => item.id === "grant"),
                option = action.options.find((item) => item.id === id),
                unavailable =
                  optionAvailability(game, option) ||
                  actionAvailability(game, action),
                application = summary.grants.find(
                  (item) => item.programId === id,
                );
              return (
                <article className="grant-card" key={id}>
                  <span className="small-eyebrow">
                    FICTIONAL PUBLIC CALL · {country.code}
                  </span>
                  <h2>{program.title}</h2>
                  <strong className="grant-award">
                    {money(program.award)}
                    <small>conditional award</small>
                  </strong>
                  <p>
                    {id === "innovation"
                      ? "An evidence-led product or service experiment, supported after you fund and document the eligible work."
                      : "A circular-economy experiment for produce rescue or reusable essentials, supported after the conditions are met."}
                  </p>
                  <dl>
                    <div>
                      <dt>Application fee</dt>
                      <dd>$150 · 1 action</dd>
                    </div>
                    <div>
                      <dt>Public share</dt>
                      <dd>{percent(program.publicShare)}</dd>
                    </div>
                    <div>
                      <dt>New eligible project spending</dt>
                      <dd>{money(program.requiredProjectSpend)}</dd>
                    </div>
                    <div>
                      <dt>Your matched share</dt>
                      <dd>{money(program.requiredMatch)}</dd>
                    </div>
                    <div>
                      <dt>Review delay</dt>
                      <dd>{program.reviewWeeks} weeks</dd>
                    </div>
                    <div>
                      <dt>Evidence required</dt>
                      <dd>{program.evidenceRequired} customer experiments</dd>
                    </div>
                  </dl>
                  <div className="grant-status">
                    <span>
                      {application
                        ? `Application: ${application.status}`
                        : unavailable ||
                          "You can apply. Review the conditions first."}
                    </span>
                  </div>
                  <button
                    className="button button-dark"
                    onClick={() =>
                      open("action", { actionId: "grant", optionId: id })
                    }
                  >
                    Review this challenge
                    <ArrowUpRight size={15} />
                  </button>
                </article>
              );
            })}
          </div>
          {summary.grants.length > 0 && (
            <section className="panel grant-history">
              <h2>Your public-support record</h2>
              {summary.grants.map((application, index) => (
                <div key={index}>
                  <span>
                    <strong>
                      {application.programId === "green"
                        ? "Circular-economy challenge"
                        : "Innovation challenge"}
                    </strong>
                    <small>
                      Applied week {application.submittedWeek} · review week{" "}
                      {application.decisionWeek}
                    </small>
                  </span>
                  <Pill
                    className={
                      application.status === "paid"
                        ? "pill-soft-green"
                        : "pill-neutral"
                    }
                  >
                    {application.status}
                  </Pill>
                  <strong>
                    {money(application.award || application.amount || 0)}
                  </strong>
                </div>
              ))}
            </section>
          )}
          <div className="policy-reflection">
            <strong>Do not spend the same cost twice.</strong>
            <p>
              Only qualifying project spending made after the application can
              support a claim. A pending application is not cash. Keep enough
              available money to finance the work while the panel reviews it.
            </p>
          </div>
        </>
      )}
      {tab === "briefing" && (
        <>
          <div className="country-briefing">
            <section>
              <div className="small-eyebrow">
                OFFICIAL CONTEXT · VERIFIED {country.references[0]?.verifiedOn}
              </div>
              <h2>Institutions shape your options.</h2>
              {country.officialFacts.map((fact, index) => (
                <article key={index}>
                  <h3>{fact.title}</h3>
                  <p>{fact.detail}</p>
                  <div>
                    {country.references
                      .filter((source) => fact.sourceIds.includes(source.id))
                      .map((source) => (
                        <a
                          key={source.id}
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {source.title}
                          <ExternalLink size={12} />
                        </a>
                      ))}
                  </div>
                </article>
              ))}
            </section>
            <aside className="model-assumptions">
              <span className="small-eyebrow">HOW THE GAME SIMPLIFIES IT</span>
              <h2>
                One shared currency.
                <br />
                Five different contexts.
              </h2>
              {COUNTRY_MODEL.assumptions.map((assumption, index) => (
                <p key={index}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {assumption}
                </p>
              ))}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
function PolicyStat({ icon: StatIcon, label, value, caption }) {
  return (
    <article>
      <span>
        <StatIcon size={18} />
        {label}
      </span>
      <strong>{value}</strong>
      <small>{caption}</small>
    </article>
  );
}
