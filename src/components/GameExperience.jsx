import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  Coins,
  Flag,
  Globe2,
  HelpCircle,
  Landmark,
  Leaf,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Users,
  Lightbulb,
  Circle,
  Sparkles,
  ShieldCheck,
  Menu,
  ChevronRight,
  Radio,
} from "lucide-react";
import {
  money,
  actions,
  actionAvailability,
  recommendedActions,
  milestones,
  currentStage,
  availableCash,
} from "../engine.js";
import { Brand, Icon, Progress } from "./ui.jsx";
import StrategyDistrict from "./StrategyDistrict.jsx";
import { Building2, Map } from "lucide-react";
import GameWorld, { locations } from "./GameWorld.jsx";
import PwaAvailability from "./PwaAvailability.jsx";
import "../game.css";

export default function GameExperience({
  game,
  country,
  page,
  navigate,
  open,
  modalOpen,
  saveStatus,
  onEndWeek,
  onManage,
  children,
  audio,
}) {
  const [mapMode, setMapMode] = useState(() => {
    try {
      return localStorage.getItem("foundry.map.mode") || "strategy";
    } catch {
      return "strategy";
    }
  });
  const strategyMode = !!game.simulation && mapMode === "strategy";
  function changeMap(mode) {
    setMapMode(mode);
    try {
      localStorage.setItem("foundry.map.mode", mode);
    } catch {}
  }
  const [selected, setSelected] = useState("market");
  const [phase, setPhase] = useState(() => {
    try {
      return localStorage.getItem("foundry.world.phase") || "day";
    } catch {
      return "day";
    }
  });
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
  const [mobileNav, setMobileNav] = useState(false);
  const [missionExpanded, setMissionExpanded] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const location =
    locations.find((item) => item.id === selected) || locations[0];
  const allMilestones = milestones(game),
    complete = allMilestones.filter((item) => item.complete).length;
  const currentMission = allMilestones.find((item) => !item.complete);
  const displayWeek = game.finished ? game.lastReport?.week || 12 : game.week;
  const available = location.actions
    .map((id) => actions.find((action) => action.id === id))
    .filter(Boolean);
  const topActions = available.slice(0, 3);
  const navItems = [
    ["dashboard", "Venture HQ", "Compass", "World"],
    ["journey", "The journey", "Flag", "Objectives"],
    ["canvas", "Business model", "PanelsTopLeft", "Blueprint"],
    ["policy", "Country & policy", "Landmark", "City hall"],
    ["journal", "Field notes", "NotebookPen", "Journal"],
    ["playbook", "The playbook", "BookOpen", "Codex"],
  ];

  useEffect(() => {
    const changed = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* Browser controls remain available when fullscreen is unavailable. */
    }
  }
  function togglePhase() {
    setPhase((previous) => {
      const next = previous === "day" ? "night" : "day";
      try {
        localStorage.setItem("foundry.world.phase", next);
      } catch {}
      return next;
    });
  }
  function go(id) {
    navigate(id);
    setMobileNav(false);
  }
  useEffect(() => {
    const shortcut = (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target.closest("input,textarea,select,[contenteditable=true]")
      )
        return;
      if (modalOpen) return;
      if (event.key === "Escape") {
        go("dashboard");
        return;
      }
      const destination = {
        m: "journey",
        b: "canvas",
        l: "policy",
        j: "journal",
        c: "playbook",
        h: "dashboard",
      }[event.key.toLowerCase()];
      if (destination) {
        event.preventDefault();
        go(destination);
      }
      if (event.key === "?") open("welcome");
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [modalOpen, navigate, open]);
  const actionId =
    game.week === 1 && game.actionsLeft === 2
      ? "interview"
      : recommendedActions(game).find(
          (action) => !actionAvailability(game, action),
        )?.id || "interview";

  return (
    <div
      className={`game-experience ${strategyMode ? "strategy-mode" : "founder-mode"} game-phase-${phase} ${page !== "dashboard" ? "has-dossier" : ""}`}
    >
      <div className="game-atmosphere" aria-hidden="true">
        <div className="atmosphere-orb" />
        <div className="atmosphere-grain" />
        <div className="atmosphere-vignette" />
      </div>
      <header className="game-hud">
        <div className="game-identity">
          <button
            className="game-brand"
            onClick={() => go("dashboard")}
            aria-label="Foundry home"
          >
            <Brand compact />
          </button>
          <button
            className="campaign-name"
            aria-label={`${game.name} Your first big thing`}
            onClick={() => open("newgame")}
          >
            <span>FOUNDER CAMPAIGN</span>
            <strong>
              {game.name}
              <ChevronRight size={13} />
            </strong>
          </button>
        </div>
        <button
          className="country-switch"
          aria-label={`Country & policy: ${country.name}`}
          onClick={() => go("policy")}
        >
          <Globe2 size={18} />
          <span>
            <small>YOUR JURISDICTION</small>
            <strong>{country.name}</strong>
          </span>
          <ChevronRight size={13} />
        </button>
        <div className="hud-resources" aria-label="Venture resources">
          <HudResource
            icon={Coins}
            label="Treasury"
            value={money(availableCash(game))}
            detail="USD · available after tax reserves"
          />
          <HudResource
            icon={Users}
            label="Customers"
            value={game.customers}
            detail={game.launched ? "active subscribers" : "awaiting launch"}
          />
          <HudResource
            icon={Lightbulb}
            label="Insight"
            value={game.fit}
            detail="of 100 · understanding"
          />
        </div>
        <div className="turn-control">
          <span>
            WEEK <strong>{String(displayWeek).padStart(2, "0")}</strong>
            <i>/ 12</i>
          </span>
          <button
            className="game-end-turn"
            disabled={!!game.pendingEvent}
            onClick={onEndWeek}
          >
            {game.finished ? "Your reflection" : "End week"}
            <ArrowRight size={17} />
          </button>
        </div>
      </header>

      <main
        id={page === "dashboard" ? "main-content" : undefined}
        className={`world-view ${locationOpen ? "location-active" : ""}`}
        aria-hidden={page !== "dashboard" ? true : undefined}
        inert={page !== "dashboard" ? true : undefined}
      >
        <div className="district-title">
          <span>
            <i />{" "}
            {strategyMode
              ? "SCENARIO 01 · FROM SPARK TO SYSTEM"
              : "STORY 01 · THE FIRST SPARK"}
          </span>
          <h2>
            The Founder's District<span>.</span>
          </h2>
          <p>
            {country.name} <span> / </span> {currentStage(game)}{" "}
            <span> / </span>{" "}
            {phase === "day" ? "A new day to build" : "The ideas stay awake"}
          </p>
        </div>
        {game.simulation && (
          <div className="map-mode-switch" aria-label="Map mode">
            <button
              aria-pressed={strategyMode}
              onClick={() => changeMap("strategy")}
            >
              <Building2 size={14} />
              District management
            </button>
            <button
              aria-pressed={!strategyMode}
              onClick={() => changeMap("founder")}
            >
              <Map size={14} />
              Founder district
            </button>
          </div>
        )}
        {strategyMode && (
          <StrategyDistrict
            game={game}
            phase={phase}
            active={page === "dashboard" && !modalOpen}
            open={open}
            navigate={navigate}
            onManage={onManage}
          />
        )}
        {!strategyMode && (
          <>
            <GameWorld
              active={page === "dashboard" && !modalOpen}
              game={game}
              phase={phase}
              selected={selected}
              onSelect={(id) => {
                setSelected(id);
                if (window.matchMedia("(max-width:760px)").matches)
                  setLocationOpen(true);
              }}
            />
            <div className="world-chapter-stamp" aria-hidden="true">
              <span>EXPLORE. EXPERIMENT. EVOLVE.</span>
              <i />
              <span>YOUR NEXT CHAPTER IS UNWRITTEN.</span>
            </div>

            <aside
              className={`mission-control ${missionExpanded ? "is-expanded" : ""}`}
              aria-label="Current mission"
            >
              <div className="mission-eyebrow">
                <span>
                  <Flag size={13} /> YOUR STORY, IN MOTION
                </span>
                <button
                  aria-label={
                    missionExpanded ? "Collapse mission" : "Expand mission"
                  }
                  onClick={() => setMissionExpanded(!missionExpanded)}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
              <h1>
                {game.finished
                  ? "Look how far you’ve come."
                  : "Let’s build something real."}
              </h1>
              <p className="mission-intro">
                A place to start. A problem to solve.
                <br />A little courage can change everything.
              </p>
              <div className="active-mission">
                <span className="quest-number">
                  {String(Math.min(complete + 1, 8)).padStart(2, "0")}
                </span>
                <div>
                  <small>YOUR NEXT MILESTONE</small>
                  <strong>
                    {currentMission?.title || "A business with a future"}
                  </strong>
                </div>
              </div>
              <button
                className="game-primary-action"
                disabled={!!game.pendingEvent}
                onClick={() =>
                  game.finished
                    ? open("assessment")
                    : !game.actionsLeft
                      ? open("endweek")
                      : open("action", { actionId })
                }
              >
                {game.finished
                  ? "See your founder reflection"
                  : !game.actionsLeft
                    ? "See your progress"
                    : game.week === 1 && game.actionsLeft === 2
                      ? "Make your first move"
                      : "Make your next move"}
                <ArrowUpRight size={17} />
              </button>
              <button
                className="mission-progress"
                onClick={() => go("journey")}
              >
                <Progress
                  value={(complete / 8) * 100}
                  label="Milestones completed"
                />
                <span>
                  {complete} / 8 milestones <ArrowRight size={12} />
                </span>
              </button>
              <button
                className="mobile-all-missions"
                onClick={() => open("allactions")}
              >
                Explore all experiments <ArrowRight size={12} />
              </button>
            </aside>

            <aside
              className={`location-console ${locationOpen ? "mobile-open" : ""}`}
              aria-label="Location missions"
            >
              <button
                className="close-location"
                aria-label="Close location"
                onClick={() => setLocationOpen(false)}
              >
                <Icon name="X" size={17} />
              </button>
              <div className="location-console-top">
                <span className="live-dot" /> LOCATION {location.marker}
                <span className="location-coordinates">
                  {location.x} · {location.y}
                </span>
              </div>
              <span className="location-category">{location.category}</span>
              <h2>
                {location.name}
                <span>↗</span>
              </h2>
              <p>{location.description}</p>
              <div className="action-slots">
                <span>THIS WEEK'S CAPACITY</span>
                <div>
                  {[0, 1].map((index) => (
                    <span
                      key={index}
                      className={
                        index < game.actionsLeft ? "slot-open" : "slot-used"
                      }
                    >
                      {index < game.actionsLeft ? (
                        <Circle size={12} />
                      ) : (
                        <Check size={12} />
                      )}
                    </span>
                  ))}
                  <strong>{game.actionsLeft} actions left</strong>
                </div>
              </div>
              <div className="location-action-list">
                {selected === "civic" && (
                  <button
                    className="location-action civic-action"
                    onClick={() => go("policy")}
                  >
                    <span className="mission-action-icon">
                      <Landmark size={20} />
                    </span>
                    <span>
                      <strong>Country, law & public support</strong>
                      <small>Obligations · taxes · grant opportunities</small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                )}
                {topActions.map((action) => (
                  <button
                    key={action.id}
                    className={`location-action ${game.weekActions.includes(action.id) ? "action-is-done" : ""}`}
                    aria-label={action.title}
                    onClick={() => open("action", { actionId: action.id })}
                  >
                    <span className="mission-action-icon">
                      <Icon
                        name={
                          game.weekActions.includes(action.id)
                            ? "Check"
                            : action.icon
                        }
                        size={20}
                      />
                    </span>
                    <span>
                      <strong>{action.title}</strong>
                      <small>
                        {actionAvailability(game, action) ||
                          `${money(Math.min(...action.options.map((option) => option.cost)))}+ · 1 action`}
                      </small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </div>
              <button
                className="all-missions-link"
                onClick={() => open("allactions")}
              >
                Explore all experiments
                <ArrowRight size={15} />
              </button>
              <div className="console-footnote">
                <ShieldCheck size={12} />
                <span>Every choice leaves a mark.</span>
                <span className="console-dot" />
              </div>
            </aside>
          </>
        )}
        {game.pendingEvent && (
          <button
            className="founder-transmission"
            onClick={() => open("event")}
          >
            <span className="transmission-pulse">
              <Radio size={20} />
            </span>
            <span>
              <small>INCOMING · A FOUNDER MOMENT</small>
              <strong>Your next choice matters.</strong>
            </span>
            <ArrowRight size={18} />
          </button>
        )}
        {game.finished && (
          <button
            className="founder-transmission campaign-complete"
            onClick={() => open("assessment")}
          >
            <Flag size={23} />
            <span>
              <small>CAMPAIGN COMPLETE</small>
              <strong>Your founder story is ready.</strong>
            </span>
            <ArrowRight size={18} />
          </button>
        )}
      </main>

      <nav
        className={`game-dock ${mobileNav ? "dock-expanded" : ""}`}
        aria-label="Game navigation"
      >
        {navItems.map(([id, label, icon, caption]) => (
          <button
            key={id}
            onClick={() => go(id)}
            aria-label={label}
            aria-current={page === id ? "page" : undefined}
            className={page === id ? "active" : ""}
          >
            <span>
              <Icon name={icon} size={20} />
              {id === "journal" && game.log.length > 0 && <i />}
            </span>
            <small>{caption}</small>
          </button>
        ))}
      </nav>
      <div className="game-utilities">
        <button
          className="mobile-menu-game"
          aria-label="Open navigation"
          aria-expanded={mobileNav}
          onClick={() => setMobileNav(!mobileNav)}
        >
          <Menu size={17} />
        </button>
        <button
          aria-label={phase === "day" ? "Switch to night" : "Switch to day"}
          onClick={togglePhase}
          title={phase === "day" ? "Nightfall" : "Daybreak"}
        >
          {phase === "day" ? <Moon size={17} /> : <Sun size={17} />}
        </button>
        <button
          aria-label={audio.enabled ? "Mute sound" : "Enable sound"}
          aria-pressed={audio.enabled}
          onClick={audio.toggle}
          title="Ambient sound"
        >
          {audio.enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
        <button
          className="fullscreen-control"
          aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          aria-pressed={fullscreen}
          onClick={toggleFullscreen}
        >
          {fullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
        <button
          aria-label="How to play"
          title="How to play (?)"
          onClick={() => open("welcome")}
        >
          <HelpCircle size={17} />
        </button>
      </div>
      <div
        className={`game-save-status ${saveStatus !== "saved" ? "save-unavailable" : ""}`}
      >
        <CheckCheck size={13} />
        {saveStatus === "saved" ? "Progress saved" : "Saving unavailable"}
      </div>
      <div className="game-pwa-slot">
        <PwaAvailability />
      </div>
      {page !== "dashboard" && (
        <section
          className="game-dossier"
          aria-label={
            navItems.find((item) => item[0] === page)?.[1] || "Venture dossier"
          }
        >
          <div className="dossier-topline">
            <span>
              <Icon
                name={
                  navItems.find((item) => item[0] === page)?.[2] || "BookOpen"
                }
                size={17}
              />{" "}
              FOUNDER'S DOSSIER <i />{" "}
              {navItems.find((item) => item[0] === page)?.[3]}
            </span>
            <button
              aria-label="Return to world"
              onClick={() => go("dashboard")}
            >
              Return to world <Icon name="X" size={17} />
            </button>
          </div>
          <div className="dossier-content" id="main-content">
            {children}
          </div>
        </section>
      )}
    </div>
  );
}

function HudResource({ icon: ResourceIcon, label, value, detail }) {
  return (
    <div className="hud-resource" title={detail}>
      <span className="hud-resource-icon">
        <ResourceIcon size={18} strokeWidth={1.5} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
