import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { initialState } from "../src/engine.js";
const SAVE_KEY = "foundry.venture.v1";
const state = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
const inspector = (page) =>
  page.getByRole("complementary", { name: "District inspector", exact: true });
async function start(page) {
  await page.goto("/");
  await expect(
    page.getByRole("region", {
      name: "Entrepreneurship game world",
      exact: true,
    }),
  ).toHaveAttribute("data-engine-ready", "true", { timeout: 25000 });
}
async function closeWeek(page) {
  await page.getByRole("button", { name: "End week", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^Close week/ })
    .click();
  await expect(
    page.getByRole("region", {
      name: "District operations report",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: /On to the next chapter|A founder moment awaits/,
    })
    .click();
  if ((await state(page)).pendingEvent) {
    await page.getByRole("dialog").getByRole("radio").first().check();
    await page
      .getByRole("button", { name: "Make the call", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Keep building", exact: true })
      .click();
  }
}

test("a plot becomes a constructed, connected facility after the week resolves", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await start(page);
  await expect(
    page.getByRole("button", { name: "District management", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", {
      name: "Select plot P1: Available land",
      exact: true,
    })
    .click();
  await inspector(page)
    .getByRole("button", { name: /Build Supply depot/ })
    .click();
  let s = await state(page);
  expect(s).toMatchObject({
    cash: 23900,
    spend: 1100,
    actionsLeft: 2,
    simulation: { points: 2 },
  });
  expect(s.simulation.buildings.find((b) => b.plotId === "P1")).toMatchObject({
    type: "warehouse",
    level: 0,
    pendingLevel: 1,
    readyWeek: 2,
  });
  await expect(inspector(page)).toContainText("Level 1 opens in week 2");
  await page.reload();
  expect((await state(page)).simulation.buildings).toEqual(
    s.simulation.buildings,
  );
  await closeWeek(page);
  s = await state(page);
  expect(s.cash).toBe(23335);
  expect(s.simulation.points).toBe(3);
  expect(s.simulation.buildings.find((b) => b.plotId === "P1")).toMatchObject({
    level: 1,
    pendingLevel: null,
  });
  await page
    .getByRole("button", { name: "Select plot P1: Supply depot", exact: true })
    .click();
  await expect(inspector(page)).toContainText("Supply depot · level 1");
  await page.screenshot({
    path: "artifacts/slg-constructed.png",
    animations: "disabled",
  });
  expect(errors).toEqual([]);
});

test("hiring and assignments change people, payroll and the live production forecast", async ({
  page,
}) => {
  await start(page);
  await page.getByRole("button", { name: "Crew", exact: true }).click();
  await inspector(page)
    .getByRole("button", { name: /Hire a colleague/ })
    .click();
  expect(await state(page)).toMatchObject({
    cash: 24750,
    compliance: { workforceSince: 1 },
    simulation: { employees: 1, points: 2 },
  });
  await inspector(page)
    .getByRole("spinbutton", { name: "Production staff", exact: true })
    .fill("2");
  await inspector(page)
    .getByRole("button", { name: /Apply staff assignments/ })
    .click();
  expect((await state(page)).simulation.assignments).toEqual({
    production: 2,
    sales: 0,
    research: 1,
    support: 0,
  });
  expect((await state(page)).simulation.points).toBe(1);
  await expect(
    page
      .getByRole("complementary", { name: "District command", exact: true })
      .locator(".sim-system-flow"),
  ).toContainText("52");
  await page.reload();
  await page.getByRole("button", { name: "Crew", exact: true }).click();
  await expect(
    inspector(page).getByRole("spinbutton", {
      name: "Production staff",
      exact: true,
    }),
  ).toHaveValue("2");
});

test("supplier lead time is visible and purchase cash is retained across a reload", async ({
  page,
}) => {
  await start(page);
  await page.getByRole("button", { name: "Supply", exact: true }).click();
  await inspector(page)
    .getByLabel("Order quantity", { exact: true })
    .fill("20");
  await inspector(page)
    .getByRole("button", { name: /Order supply units/ })
    .click();
  let s = await state(page);
  expect(s.cash).toBe(24800);
  expect(s.spend).toBe(0);
  expect(s.simulation.inventory.units).toBe(60);
  expect(s.simulation.pipeline).toMatchObject([
    { supplier: "local", quantity: 20, cost: 200, arrivalWeek: 2 },
  ]);
  await expect(inspector(page)).toContainText(
    "Week 2 · $200 net cost · prepaid",
  );
  await page.reload();
  expect((await state(page)).simulation.pipeline).toEqual(
    s.simulation.pipeline,
  );
  await closeWeek(page);
  s = await state(page);
  expect(s.cash).toBe(24235);
  expect(s.simulation.inventory.units).toBe(56);
  expect(s.simulation.pipeline).toHaveLength(1);
  await closeWeek(page);
  s = await state(page);
  expect(s.simulation.pipeline).toHaveLength(0);
  expect(s.simulation.inventory.units).toBe(70);
});

test("trade promises have no advance cash and resolve to an actual delivery", async ({
  page,
}) => {
  const prepared = initialState("loop", "Harbor Works");
  prepared.launched = true;
  prepared.quality = 60;
  prepared.fit = 70;
  prepared.awareness = 8;
  for (const topic of ["launch", "privacy", "employment"])
    prepared.compliance[topic].completedWeek = 1;
  await page.addInitScript(
    ({ key, save }) => localStorage.setItem(key, JSON.stringify(save)),
    { key: SAVE_KEY, save: prepared },
  );
  await start(page);
  await page.getByRole("button", { name: "Contracts", exact: true }).click();
  await inspector(page)
    .getByRole("button", { name: /Accept trade contract/ })
    .first()
    .click();
  let s = await state(page);
  expect(s.cash).toBe(25000);
  expect(s.simulation.contracts[0]).toMatchObject({
    status: "active",
    dueWeek: 3,
    quantity: 12,
  });
  await closeWeek(page);
  await closeWeek(page);
  await closeWeek(page);
  s = await state(page);
  expect(s.simulation.contracts[0]).toMatchObject({
    status: "fulfilled",
    delivered: 12,
    grossSales: 194.4,
    penalty: 0,
  });
  expect(s.history.at(-1).operations.contractUnits).toBe(12);
});

test("strategy camera, day/night and map switching keep the simulation intact", async ({
  page,
}) => {
  await start(page);
  const before = await state(page);
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(page.getByLabel("Camera zoom", { exact: true })).toHaveText(
    "110%",
  );
  await page.getByRole("button", { name: "Reset camera", exact: true }).click();
  await expect(page.getByLabel("Camera zoom", { exact: true })).toHaveText(
    "100%",
  );
  await page
    .getByRole("button", { name: "Switch to night", exact: true })
    .click();
  await expect(page.locator(".strategy-mode")).toHaveClass(/game-phase-night/);
  await page
    .getByRole("button", { name: "Founder district", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Visit Product studio", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "District management", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Select plot P5: Founder HQ",
      exact: true,
    }),
  ).toBeVisible();
  expect(await state(page)).toEqual(before);
  await page.screenshot({
    path: "artifacts/slg-night.png",
    animations: "disabled",
  });
});

test("all strategy panels fit a phone and pass automated accessibility checks", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await page.addStyleTag({
    content:
      "*,*::before,*::after{animation:none!important;transition:none!important}",
  });
  for (const name of [
    "Build",
    "Crew",
    "Supply",
    "Market",
    "Contracts",
    "Plan",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(inspector(page)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      name,
    ).toBe(390);
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      name,
    ).toEqual([]);
    await page.screenshot({
      path: `artifacts/slg-mobile-${name.toLowerCase()}.png`,
      animations: "disabled",
    });
  }
  await inspector(page)
    .getByRole("button", {
      name: "Read the strategy field manual",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("dialog", { name: "District field manual", exact: true }),
  ).toBeVisible();
  const manualAudit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(manualAudit.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Close district controls", exact: true })
    .click();
  await page.keyboard.press("6");
  await expect(
    inspector(page).getByRole("heading", {
      name: "Think a week ahead.",
      exact: true,
    }),
  ).toBeVisible();
  await inspector(page)
    .getByRole("button", { name: "View district objectives", exact: true })
    .click();
  await expect(inspector(page).locator(".sim-objective")).toHaveCount(5);
  await page.keyboard.press("Escape");
  await expect(inspector(page)).toHaveCount(0);
  await page.screenshot({
    path: "artifacts/slg-mobile.png",
    animations: "disabled",
  });
});
