import { test, expect } from "@playwright/test";
import { actions, conceptChecks } from "../src/engine.js";

const readState = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("foundry.venture.v1")));
const dialog = (page) => page.getByRole("dialog");

async function runExperiment(page, id, optionId) {
  const action = actions.find((a) => a.id === id);
  await page
    .getByRole("button", { name: "Explore all experiments", exact: true })
    .click();
  await dialog(page)
    .getByRole("button")
    .filter({
      has: page.getByRole("heading", { name: action.title, exact: true }),
    })
    .click();
  await expect(
    dialog(page).getByRole("heading", {
      name: `${action.title}.`,
      exact: true,
    }),
  ).toBeVisible();
  const option = action.options.find((o) => o.id === optionId);
  await dialog(page)
    .getByRole("radio", {
      name: new RegExp(option.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    })
    .check();
  await dialog(page)
    .getByRole("button", { name: "Run this experiment" })
    .click();
  await expect(dialog(page).getByText("THE TAKEAWAY")).toBeVisible();
  await dialog(page)
    .getByRole("button", { name: "Keep building", exact: true })
    .click();
}

async function closeWeek(page) {
  await page.getByRole("button", { name: "End week", exact: true }).click();
  await dialog(page)
    .getByRole("button", { name: /^Close week/ })
    .click();
  const state = await readState(page);
  await expect(
    dialog(page).getByRole("heading", { name: /in the books/ }),
  ).toBeVisible();
  const next = dialog(page).getByRole("button", {
    name: /On to the next chapter|A founder moment awaits|Your founder reflection/,
  });
  await next.click();
  if (state.pendingEvent) {
    await dialog(page).getByRole("radio").first().check();
    await dialog(page)
      .getByRole("button", { name: "Make the call", exact: true })
      .click();
    await dialog(page)
      .getByRole("button", { name: "Keep building", exact: true })
      .click();
  }
}

test("experiments have costs and consequences; progress survives a reload", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Let’s build something real." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Make your first move" }).click();
  await expect(dialog(page).getByText("$25,000 available")).toBeVisible();
  await dialog(page)
    .getByRole("button", { name: "Run this experiment" })
    .click();
  await expect(
    dialog(page).getByRole("heading", { name: "Five focused conversations" }),
  ).toBeVisible();
  await dialog(page)
    .getByRole("button", { name: "Keep building", exact: true })
    .click();
  let state = await readState(page);
  expect(state.cash).toBe(24650);
  expect(state.fit).toBe(24);
  expect(state.actionsLeft).toBe(1);
  await page.reload();
  expect((await readState(page)).fit).toBe(24);
  await runExperiment(page, "prototype", "lean");
  state = await readState(page);
  expect(state.cash).toBe(22850);
  expect(state.actionsLeft).toBe(0);
  expect(state.quality).toBe(32);
  await closeWeek(page);
  state = await readState(page);
  expect(state.week).toBe(2);
  expect(state.cash).toBe(22350);
  expect(state.history.at(-1).experiments).toBe(2150);
  expect(errors).toEqual([]);
});

test("a full twelve-week venture reaches a reviewable outcome with reconciled cash", async ({
  page,
}) => {
  test.setTimeout(240000);
  await page.goto("/");
  const strategy = [
    [
      ["interview", "focused"],
      ["prototype", "lean"],
    ],
    [
      ["experiment", "concierge"],
      ["compliance", "launch"],
    ],
    [
      ["pricing", "value"],
      ["compliance", "privacy"],
    ],
    [
      ["launch", "small"],
      ["marketing", "referral"],
    ],
    [
      ["retention", "listen"],
      ["operations", "supplier"],
    ],
    [
      ["marketing", "content"],
      ["retention", "roadmap"],
    ],
    [
      ["funding", "accelerator"],
      ["operations", "automate"],
    ],
    [
      ["marketing", "referral"],
      ["retention", "listen"],
    ],
    [
      ["operations", "supplier"],
      ["marketing", "paid"],
    ],
    [
      ["retention", "listen"],
      ["team", "cofounder"],
    ],
    [
      ["marketing", "referral"],
      ["compliance", "employment"],
    ],
    [
      ["retention", "roadmap"],
      ["marketing", "referral"],
    ],
  ];
  for (const week of strategy) {
    for (const [id, option] of week) await runExperiment(page, id, option);
    await closeWeek(page);
  }
  const state = await readState(page);
  expect(state.finished).toBe(true);
  expect(state.week).toBe(13);
  expect(state.history).toHaveLength(13);
  expect(state.log.filter((l) => l.type === "experiment")).toHaveLength(24);
  expect(state.customers).toBeGreaterThan(40);
  expect(state.cash).toBeGreaterThan(0);
  expect(state.funding).toBe(10000);
  for (let i = 1; i < state.history.length; i++) {
    const h = state.history[i],
      previous = state.history[i - 1];
    expect(
      Math.abs(h.cash - (previous.cash + h.net + h.financing)),
    ).toBeLessThan(0.01);
  }
  await expect(
    dialog(page).getByText("Teaching score", { exact: true }),
  ).toBeVisible();
  await expect(
    dialog(page).getByRole("heading", { name: "Your next good questions" }),
  ).toBeVisible();
  await page.screenshot({
    path: "artifacts/founder-reflection.png",
    fullPage: true,
    animations: "disabled",
  });
});

test("canvas, lesson checks, reflections and export form a persistent learning record", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Business model", exact: true })
    .click();
  await page
    .getByLabel("Customer segments", { exact: true })
    .fill("Night-shift nurses living near the hospital");
  await page
    .getByLabel("The problem you’re here to solve")
    .fill("Fresh groceries are unavailable after late shifts.");
  await page.reload();
  await page
    .getByRole("button", { name: "Business model", exact: true })
    .click();
  await expect(
    page.getByLabel("Customer segments", { exact: true }),
  ).toHaveValue("Night-shift nurses living near the hospital");
  await page.getByRole("button", { name: "The playbook", exact: true }).click();
  await page.getByLabel("Search the playbook").fill("ownership");
  await page
    .getByRole("button")
    .filter({
      has: page.getByRole("heading", {
        name: "Finance the next evidence milestone",
      }),
    })
    .click();
  const quiz = conceptChecks.funding;
  await dialog(page)
    .getByRole("radio", { name: quiz.options[quiz.correct], exact: true })
    .check();
  await dialog(page).getByRole("button", { name: "Check my thinking" }).click();
  await expect(
    dialog(page).getByText("You’ve got the idea.", { exact: true }),
  ).toBeVisible();
  expect((await readState(page)).passedLessons).toContain("funding");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Field notes", exact: true }).click();
  await page
    .getByRole("button", { name: "Write a field note", exact: true })
    .click();
  await page
    .getByLabel("A name for this thought")
    .fill("Evidence before features");
  await page
    .getByLabel("Your field note", { exact: true })
    .fill("I will test real behavior before investing in automation.");
  await dialog(page).getByRole("button", { name: "Keep this thought" }).click();
  await expect(
    page.getByRole("heading", { name: "Evidence before features" }),
  ).toBeVisible();
  await page.getByLabel("Search field notes").fill("automation");
  await expect(
    page.getByRole("heading", { name: "Evidence before features" }),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export field notes" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("morrow-foundry-notes.md");
  const stream = await download.createReadStream();
  let content = "";
  for await (const chunk of stream) content += chunk.toString();
  expect(content).toContain("Night-shift nurses");
  expect(content).toContain("Evidence before features");
});

test("all workspace views and dialogs fit a phone and remain keyboard accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".game-dock")).toBeVisible();
  await expect(page.locator(".game-experience")).toHaveCSS("height", "844px");
  for (const route of [
    "The journey",
    "Business model",
    "Field notes",
    "The playbook",
    "Venture HQ",
  ]) {
    await page
      .getByRole("navigation", { name: "Game navigation", exact: true })
      .getByRole("button", { name: route, exact: true })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
  }
  await page.screenshot({
    path: "artifacts/dashboard-mobile.png",
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Make your first move" }).click();
  await expect(dialog(page)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog(page).getByRole("button", { name: "Run this experiment" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    dialog(page).getByRole("button", { name: "Close dialog" }),
  ).toBeFocused();
  await page.screenshot({
    path: "artifacts/action-mobile.png",
    fullPage: true,
    animations: "disabled",
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Make your first move" }),
  ).toBeFocused();
});

test("a fresh venture starts with the selected economics and a custom name", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Morrow Your first big thing" })
    .click();
  await dialog(page)
    .getByRole("radio", { name: /Taskbird/ })
    .check();
  await page.getByLabel("Make the name your own").fill("Studio Nest");
  await dialog(page)
    .getByRole("button", { name: "Start this venture" })
    .click();
  const state = await readState(page);
  expect(state.ventureId).toBe("taskbird");
  expect(state.name).toBe("Studio Nest");
  expect(state.price).toBe(12);
  expect(state.cash).toBe(25000);
  await page.reload();
  expect((await readState(page)).name).toBe("Studio Nest");
});

test("the app recovers from a corrupt save and explains unavailable persistence", async ({
  browser,
}) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    localStorage.setItem("foundry.venture.v1", '{"version":1,"cash":"broken"}');
  });
  const page = await context.newPage();
  await page.goto("/");
  expect((await readState(page)).cash).toBe(25000);
  await context.close();
  const blocked = await browser.newContext();
  await blocked.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new Error("Blocked");
    };
  });
  const other = await blocked.newPage();
  await other.goto("/");
  await expect(
    other.getByText("Saving unavailable", { exact: true }),
  ).toBeVisible();
  await other.getByRole("button", { name: "Make your first move" }).click();
  await dialog(other)
    .getByRole("button", { name: "Run this experiment" })
    .click();
  await expect(
    dialog(other).getByRole("heading", { name: "Five focused conversations" }),
  ).toBeVisible();
  await blocked.close();
});
