import { test, expect } from "@playwright/test";

const SAVE_KEY = "foundry.venture.v1";
const dialog = (page) => page.getByRole("dialog");
const readState = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);

async function openWorld(page) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Founder district", exact: true })
    .click();
  const world = page.getByRole("region", {
    name: "Entrepreneurship game world",
    exact: true,
  });
  await expect(world).toHaveAttribute("data-engine", "phaser");
  await expect(world).toHaveAttribute("data-engine-ready", "true", {
    timeout: 20000,
  });
  const canvas = world.locator(
    'canvas[aria-label="Foundry interactive district"]',
  );
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toBeVisible();
}

test("travel through the Phaser district leads to an experiment with real consequences", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openWorld(page);
  const before = await readState(page);
  const missions = page.getByRole("complementary", {
    name: "Location missions",
    exact: true,
  });

  await expect(
    page.getByRole("button", { name: "Visit Market square", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Visit Product studio", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Visit Product studio", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    missions.getByRole("heading", { name: /^Product studio/ }),
  ).toBeVisible();
  expect(await readState(page), "Travel must not spend cash or a turn").toEqual(
    before,
  );

  await missions
    .getByRole("button", { name: "Build a tiny prototype", exact: true })
    .click();
  await dialog(page)
    .getByRole("radio", { name: /One problem, one useful feature/ })
    .check();
  await dialog(page)
    .getByRole("button", { name: "Run this experiment", exact: true })
    .click();
  await expect(
    dialog(page).getByRole("heading", {
      name: "One problem, one useful feature",
      exact: true,
    }),
  ).toBeVisible();
  await dialog(page)
    .getByRole("button", { name: "Keep building", exact: true })
    .click();

  const after = await readState(page);
  expect(after.actionsLeft).toBe(before.actionsLeft - 1);
  expect(after.cash).toBeLessThan(before.cash);
  expect(after.quality).toBeGreaterThan(before.quality);
  expect(after.log[0].actionId).toBe("prototype");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Let’s build something real." }),
  ).toBeVisible();
  expect(await readState(page)).toEqual(after);
  expect(errors).toEqual([]);
});

test("nightfall, camera and optional sound work without changing the venture", async ({
  page,
}) => {
  await openWorld(page);
  const before = await readState(page);
  const zoom = page.getByLabel("Camera zoom", { exact: true });
  await expect(zoom).toHaveText("100%");
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(zoom).toHaveText("110%");
  await page.getByRole("button", { name: "Reset camera", exact: true }).click();
  await expect(zoom).toHaveText("100%");
  await page.getByRole("button", { name: "Zoom out", exact: true }).click();
  await expect(zoom).toHaveText("90%");
  await page.getByRole("button", { name: "Reset camera", exact: true }).click();
  await expect(zoom).toHaveText("100%");

  const sound = page.getByRole("button", { name: "Enable sound", exact: true });
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await sound.click();
  const mute = page.getByRole("button", { name: "Mute sound", exact: true });
  await expect(mute).toHaveAttribute("aria-pressed", "true");
  await mute.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");

  await page
    .getByRole("button", { name: "Switch to night", exact: true })
    .click();
  await expect(page.locator(".game-experience")).toHaveClass(
    /game-phase-night/,
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Switch to day", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".game-experience")).toHaveClass(
    /game-phase-night/,
  );
  expect(await readState(page)).toEqual(before);
  await page
    .getByRole("button", { name: "Switch to day", exact: true })
    .click();
  await expect(page.locator(".game-experience")).toHaveClass(/game-phase-day/);
});

test("country selection persists and exposes the selected tax and public-support scenario", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Morrow Your first big thing", exact: true })
    .click();
  await dialog(page)
    .getByRole("radiogroup", { name: "Country scenario" })
    .getByRole("radio", { name: /Türkiye/ })
    .check();
  await dialog(page)
    .getByLabel("Make the name your own")
    .fill("Bosphorus Seed");
  await dialog(page)
    .getByRole("button", { name: "Start this venture" })
    .click();
  expect(await readState(page)).toMatchObject({
    countryId: "tr",
    name: "Bosphorus Seed",
    cash: 25000,
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Country & policy", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Build where you belong.", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator(".country-banner").getByRole("heading", { name: /Türkiye/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tax office", exact: true }).click();
  await expect(page.locator(".tax-rate").first()).toHaveText("25%");
  await page
    .getByRole("button", { name: "Public support", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Innovation challenge", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".grant-award").first()).toContainText("$2,800");
  await page
    .getByRole("button", { name: "Country briefing", exact: true })
    .click();
  await expect(page.getByRole("link", { name: /KOSGEB/ })).toHaveAttribute(
    "href",
    /^https:\/\/www.kosgeb.gov.tr\//,
  );
});

test("operating files use actual actions and cash, and unqualified grants cannot be submitted", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Country & policy", exact: true })
    .click();
  const launch = page.locator(".obligation-card").filter({
    has: page.getByRole("heading", {
      name: "Launch & food-safety file",
      exact: true,
    }),
  });
  await launch.getByRole("button", { name: "Prepare this file" }).click();
  await expect(
    dialog(page).getByRole("radio", {
      name: /Prepare the launch & safety file/,
    }),
  ).toBeChecked();
  await dialog(page)
    .getByRole("button", { name: "Run this experiment" })
    .click();
  await dialog(page)
    .getByRole("button", { name: "Keep building", exact: true })
    .click();
  expect(await readState(page)).toMatchObject({
    cash: 24550,
    actionsLeft: 1,
    compliance: { launch: { completedWeek: 1 } },
  });
  const privacy = page.locator(".obligation-card").filter({
    has: page.getByRole("heading", {
      name: "Privacy & consumer contracts",
      exact: true,
    }),
  });
  await privacy.getByRole("button", { name: "Prepare this file" }).click();
  // A compliance family can be used only once in a week: exploring is allowed.
  await expect(
    dialog(page).getByRole("button", { name: "Run this experiment" }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Public support", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Review this challenge" })
    .first()
    .click();
  await expect(
    dialog(page).getByRole("button", { name: "Run this experiment" }),
  ).toBeDisabled();
  await expect(
    dialog(page)
      .getByText(/Build 30 customer insight and 25 product quality first/)
      .first(),
  ).toBeVisible();
  expect((await readState(page)).grants.applications).toEqual([]);
});
