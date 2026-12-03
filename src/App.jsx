import React, { useCallback, useEffect, useState } from "react";
import {
  SAVE_KEY,
  initialState,
  validateSave,
  migrateSave,
  getCountry,
  getVenture,
  endWeek,
  performAction,
  resolveEvent,
  MAX_WEEKS,
} from "./engine.js";
import { manageDistrict } from "./simulation.js";
import { Icon } from "./components/ui.jsx";
import GameExperience from "./components/GameExperience.jsx";
import CountryPolicy from "./components/CountryPolicy.jsx";
import useGameAudio from "./useGameAudio.js";
import { Journey, Canvas, Journal, Playbook } from "./components/Views.jsx";
import GameModal from "./components/GameModal.jsx";

function loadGame() {
  try {
    const saved = migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
    if (validateSave(saved)) return saved;
  } catch {
    /* The app also works when local storage is unavailable. */
  }
  return initialState();
}

export default function App() {
  const [game, setGame] = useState(loadGame);
  const [page, setPage] = useState("dashboard");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [saveStatus, setSaveStatus] = useState("saved");
  const venture = getVenture(game);
  const country = getCountry(game);
  const audio = useGameAudio();

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(game));
      setSaveStatus("saved");
    } catch {
      setSaveStatus("unavailable");
    }
  }, [game]);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(""), 4200);
    return () => clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  const open = useCallback((type, data = {}) => {
    setModal({ type, ...data });
  }, []);
  const close = useCallback(
    () =>
      setModal((previous) =>
        previous?.type === "report" && game.pendingEvent
          ? { type: "event" }
          : previous?.type === "report" && game.finished
            ? { type: "assessment" }
            : null,
      ),
    [game.pendingEvent, game.finished],
  );
  const navigate = (id) => {
    setPage(id);
  };

  function runAction(actionId, optionId) {
    try {
      const next = performAction(game, actionId, optionId);
      setGame(next.state);
      audio.cue();
      setModal({ type: "result", result: next.result });
    } catch (error) {
      setToast(error.message);
    }
  }
  function runManagement(command) {
    try {
      const next = manageDistrict(game, command);
      setGame(next.state);
      audio.cue();
      setToast(next.result.feedback);
    } catch (error) {
      setToast(error.message);
    }
  }
  function advanceWeek() {
    try {
      const next = endWeek(game);
      setGame(next.state);
      audio.cue("week");
      setModal({ type: "report", report: next.result });
    } catch (error) {
      setToast(error.message);
    }
  }
  function respond(optionId) {
    try {
      const next = resolveEvent(game, optionId);
      setGame(next.state);
      audio.cue();
      setModal({ type: "result", result: next.result });
    } catch (error) {
      setToast(error.message);
    }
  }
  function newVenture(id, name, countryId) {
    setGame(initialState(id, name, countryId));
    setPage("dashboard");
    setModal(null);
    setToast("A fresh start. Let’s build something good.");
  }
  function passLesson(id) {
    setGame((prev) =>
      prev.passedLessons.includes(id)
        ? prev
        : { ...prev, passedLessons: [...prev.passedLessons, id] },
    );
  }
  function addNote(title, body) {
    setGame((prev) => ({
      ...prev,
      notes: [
        {
          id: `note-${Date.now()}`,
          week: Math.min(prev.week, 12),
          title,
          body,
        },
        ...prev.notes,
      ],
    }));
    setModal(null);
    setToast("A little learning, captured. Field note saved.");
  }

  function exportJournal() {
    const lines = [
      `# ${game.name} — Foundry field notes`,
      "",
      `Week ${Math.min(game.week, MAX_WEEKS)} of ${MAX_WEEKS} · ${venture.category} · ${country.name}`,
      "",
      "This is an educational simulation, not a business forecast.",
      "",
      "## Your business model",
      ...Object.entries(game.canvas).flatMap(([key, value]) => [
        `### ${key}`,
        value,
        "",
      ]),
      "## Experiment log",
      ...[...game.log]
        .reverse()
        .flatMap((entry) => [
          `### Week ${entry.week}: ${entry.title}`,
          entry.feedback,
          "",
          `Learning: ${entry.learning}`,
          "",
        ]),
      "## Personal field notes",
      ...[...game.notes]
        .reverse()
        .flatMap((note) => [
          `### Week ${note.week}: ${note.title}`,
          note.body,
          "",
        ]),
      ...(game.simulation
        ? [
            "## District operations",
            `Inventory: ${game.simulation.inventory.units} units, USD ${game.simulation.inventory.value} at cost`,
            `Delivered: ${game.simulation.totalFulfilled} units; missed: ${game.simulation.totalMissed}`,
            ...game.simulation.contracts.map(
              (c) => `${c.name}: ${c.status}, due week ${c.dueWeek}`,
            ),
            "",
          ]
        : []),
      "## Weekly finances",
      "| Week | Net sales | Grants | Variable costs | Fixed costs | Experiments / events | Inventory cash adjustment | Contract charges | Tax paid | Enforcement | Financing | Bank cash | Tax reserve | Available cash |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      ...game.history
        .filter((h) => h.week > 0)
        .map(
          (h) =>
            `| ${h.week} | ${h.revenue} | ${h.grantIncome || 0} | ${h.variableCosts} | ${h.fixedCosts} | ${h.experiments} | ${h.inventoryCashAdjustment || 0} | ${h.operatingCharges || 0} | ${h.taxPaid || 0} | ${h.penalties || 0} | ${h.financing} | ${h.cash} | ${h.taxReserve || 0} | ${h.availableCash ?? h.cash} |`,
        ),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${game.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}-foundry-notes.md`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setToast("Your field notes are ready to take with you.");
  }

  const shared = { game, open, navigate };
  return (
    <div className="app-shell game-root">
      <a href="#main-content" className="skip-link">
        Skip to your game
      </a>
      <GameExperience
        game={game}
        country={country}
        page={page}
        navigate={navigate}
        open={open}
        modalOpen={!!modal}
        saveStatus={saveStatus}
        onEndWeek={() => open(game.finished ? "assessment" : "endweek")}
        audio={audio}
        onManage={runManagement}
      >
        {page === "journey" && <Journey {...shared} />}
        {page === "canvas" && (
          <Canvas
            {...shared}
            onEdit={(key, value) =>
              setGame((previous) => ({
                ...previous,
                canvas: { ...previous.canvas, [key]: value },
              }))
            }
          />
        )}
        {page === "policy" && <CountryPolicy {...shared} />}
        {page === "journal" && (
          <Journal
            {...shared}
            onExport={exportJournal}
            onDeleteNote={(id) =>
              setGame((previous) => ({
                ...previous,
                notes: previous.notes.filter((note) => note.id !== id),
              }))
            }
          />
        )}
        {page === "playbook" && <Playbook {...shared} />}
      </GameExperience>
      {toast && (
        <div className="toast" role="status">
          <Icon name="CheckCircle2" size={19} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      )}
      {modal && (
        <GameModal
          modal={modal}
          game={game}
          open={open}
          onClose={close}
          onAction={runAction}
          onAdvance={advanceWeek}
          onRespond={respond}
          onNewGame={newVenture}
          onPass={passLesson}
          onAddNote={addNote}
          onExport={exportJournal}
          navigate={navigate}
        />
      )}
    </div>
  );
}
