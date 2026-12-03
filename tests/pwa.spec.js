import { test as base, expect } from "@playwright/test";

const SAVE_KEY = "foundry.venture.v1";
const OFFLINE_STATUS = "You’re offline. Keep building.";

// Audit worker requests as well as page requests. Block unexpected remote
// resources so a regression cannot make these tests depend on the internet.
const test = base.extend({
  app: [
    async ({ context, baseURL }, use) => {
      const url = new URL(baseURL);
      expect(url.pathname).toBe("/foundry-test/");
      const leaks = [];
      const inspect = (request) => {
        const resource = new URL(request.url());
        if (!/^https?:$/.test(resource.protocol)) return;
        if (
          resource.origin !== url.origin ||
          !resource.pathname.startsWith(url.pathname)
        ) {
          leaks.push(`${request.resourceType()}: ${resource.href}`);
        }
      };
      context.on("request", inspect);
      await context.route(
        (resource) =>
          /^https?:$/.test(resource.protocol) && resource.origin !== url.origin,
        (route) => route.abort(),
      );
      await use({ url: url.href });
      context.off("request", inspect);
      expect(
        leaks,
        "Scripts, fonts, icons and worker requests must stay inside the deployment base",
      ).toEqual([]);
    },
    { auto: true },
  ],
});

test.use({ serviceWorkers: "allow" });

const dialog = (page) => page.getByRole("dialog");
const readState = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);

function expectUnderBase(resource, baseURL) {
  const url = new URL(resource, baseURL);
  const baseURLObject = new URL(baseURL);
  expect(url.origin, resource).toBe(baseURLObject.origin);
  expect(url.pathname, resource).toMatch(
    new RegExp(
      `^${baseURLObject.pathname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
    ),
  );
  return url;
}

async function disableHttpCache(context, page) {
  const session = await context.newCDPSession(page);
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  return session;
}

async function emulateOffline(page, session) {
  // Chromium can leave navigator.onLine true when Network is controlled by
  // both Playwright and a second CDP session. Keep emulation in the same
  // session that disables HTTP caching; do not override navigator or events.
  if (await page.evaluate(() => navigator.onLine)) {
    await session.send("Network.emulateNetworkConditions", {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0,
    });
  }
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
}

async function networkIsBlocked(page, appURL) {
  // A unique non-navigation URL cannot match the precache or app fallback.
  // A 404 still resolves fetch online; only a real network failure passes.
  const probe = new URL("__offline-network-probe__.json", appURL);
  probe.searchParams.set("nonce", `${Date.now()}-${Math.random()}`);
  return page.evaluate(async (url) => {
    try {
      await fetch(url, { cache: "no-store" });
      return false;
    } catch (error) {
      if (error.name !== "TypeError") throw error;
      return true;
    }
  }, probe.href);
}

async function goOffline(context, page, session, appURL) {
  expect(await networkIsBlocked(page, appURL)).toBe(false);
  await context.setOffline(true);
  await emulateOffline(page, session);
  expect(await networkIsBlocked(page, appURL)).toBe(true);
}

async function openProductionApp(page, context, appURL) {
  const session = await disableHttpCache(context, page);
  await page.goto(appURL);
  await expect(
    page.getByRole("heading", { name: "Let’s build something real." }),
  ).toBeVisible();
  await expect(
    page.getByText("Ready for offline play", { exact: true }),
  ).toBeVisible({ timeout: 25000 });
  const worker = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    return {
      scope: registration.scope,
      script: registration.active?.scriptURL,
      state: registration.active?.state,
    };
  });
  expect(worker.scope).toBe(appURL);
  expect(worker.state).toBe("activated");
  expectUnderBase(worker.script, appURL);
  // Registration alone is insufficient: the page must actually be controlled.
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  return session;
}

async function fontFaces(page) {
  return page.evaluate(() =>
    [...document.styleSheets].flatMap((sheet) =>
      [...sheet.cssRules]
        .filter((rule) => rule instanceof CSSFontFaceRule)
        .map((rule) => {
          const source = rule.style.getPropertyValue("src");
          const match = source.match(/url\(["']?([^"')]+)["']?\)/);
          return {
            family: rule.style
              .getPropertyValue("font-family")
              .replace(/^["']|["']$/g, ""),
            weight: rule.style.getPropertyValue("font-weight") || "400",
            url: match
              ? new URL(match[1], sheet.href || document.baseURI).href
              : null,
          };
        }),
    ),
  );
}

async function runFirstExperiment(page) {
  await page.getByRole("button", { name: "Make your first move" }).click();
  await dialog(page)
    .getByRole("radio", { name: /Five focused conversations/ })
    .check();
  await dialog(page)
    .getByRole("button", { name: "Run this experiment", exact: true })
    .click();
  await expect(
    dialog(page).getByRole("heading", { name: "Five focused conversations" }),
  ).toBeVisible();
  await dialog(page)
    .getByRole("button", { name: "Keep building", exact: true })
    .click();
}

test("install metadata and actual PNG dimensions respect the Pages project base", async ({
  page,
  context,
  app,
}) => {
  await openProductionApp(page, context, app.url);
  const manifestHref = await page
    .locator('link[rel="manifest"]')
    .getAttribute("href");
  expect(manifestHref).toBeTruthy();
  const manifestURL = expectUnderBase(manifestHref, app.url).href;
  const manifest = await page.evaluate(async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Manifest returned ${response.status}`);
    return response.json();
  }, manifestURL);
  expect(manifest.display).toBe("standalone");
  expect(manifest.name).toContain("Foundry");
  for (const field of ["id", "scope", "start_url"]) {
    expect(manifest[field], `${field} must be explicit`).toBeTruthy();
    expect(new URL(manifest[field], manifestURL).href, field).toBe(app.url);
  }
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  for (const size of ["192x192", "512x512"]) {
    expect(
      manifest.icons.some(
        (icon) =>
          icon.sizes.split(/\s+/).includes(size) &&
          icon.type === "image/png" &&
          (icon.purpose || "any").split(/\s+/).includes("any"),
      ),
      `An installable PNG icon is required at ${size}`,
    ).toBe(true);
  }
  expect(
    manifest.icons.some((icon) =>
      (icon.purpose || "any").split(/\s+/).includes("maskable"),
    ),
  ).toBe(true);
  const icons = manifest.icons.map((icon) => {
    const url = expectUnderBase(new URL(icon.src, manifestURL).href, app.url);
    expect(icon.type).toBe("image/png");
    expect(url.pathname).toMatch(/\.png$/);
    return { ...icon, url: url.href };
  });
  const appleHref = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  expect(appleHref).toBeTruthy();
  const appleURL = expectUnderBase(appleHref, app.url).href;
  const dimensions = await page.evaluate(
    async (urls) => {
      return Promise.all(
        urls.map(async (url) => {
          const image = new Image();
          image.src = url;
          await image.decode();
          return { width: image.naturalWidth, height: image.naturalHeight };
        }),
      );
    },
    [...icons.map((icon) => icon.url), appleURL],
  );
  for (const [index, icon] of icons.entries()) {
    const { width, height } = dimensions[index];
    expect(width).toBe(height);
    expect(icon.sizes.split(/\s+/)).toContain(`${width}x${height}`);
  }
  expect(dimensions.at(-1)).toEqual({ width: 180, height: 180 });
});

test("an activated production worker precaches the shell, icons and every local font", async ({
  page,
  context,
  app,
}) => {
  await openProductionApp(page, context, app.url);
  const resources = await page.evaluate(() =>
    [...document.querySelectorAll("script[src], link[href]")]
      .filter(
        (node) =>
          node.tagName === "SCRIPT" ||
          /stylesheet|modulepreload|icon|manifest/.test(node.rel),
      )
      .map((node) => node.src || node.href),
  );
  for (const resource of resources) expectUnderBase(resource, app.url);
  const fonts = await fontFaces(page);
  expect(fonts.length).toBeGreaterThanOrEqual(9);
  expect(fonts.map((font) => font.family)).toEqual(
    expect.arrayContaining(["DM Sans", "Manrope"]),
  );
  const cachedURLs = await page.evaluate(async () => {
    const entries = await Promise.all(
      (await caches.keys()).map(async (name) => {
        const cache = await caches.open(name);
        return (await cache.keys()).map((request) => request.url);
      }),
    );
    return entries.flat();
  });
  expect(cachedURLs.length).toBeGreaterThan(0);
  const cachedPaths = cachedURLs.map(
    (resource) => expectUnderBase(resource, app.url).pathname,
  );
  expect(cachedPaths).toContain(new URL("index.html", app.url).pathname);
  expect(cachedPaths.some((path) => path.endsWith(".js"))).toBe(true);
  expect(cachedPaths.some((path) => path.endsWith(".css"))).toBe(true);
  for (const font of fonts) {
    expect(font.url).toBeTruthy();
    expect(cachedPaths).toContain(expectUnderBase(font.url, app.url).pathname);
  }
  for (const resource of resources.filter((url) =>
    /\.(?:png|svg)$/.test(url),
  )) {
    expect(cachedPaths).toContain(new URL(resource).pathname);
  }
});

test("a saved venture reloads and reopens in a new offline tab with real cached fonts", async ({
  page,
  context,
  app,
}) => {
  const network = await openProductionApp(page, context, app.url);
  await page
    .getByRole("button", { name: "Morrow Your first big thing" })
    .click();
  await dialog(page)
    .getByRole("radio", { name: /Taskbird/ })
    .check();
  await page.getByLabel("Make the name your own").fill("Offline Studio");
  await dialog(page)
    .getByRole("button", { name: "Start this venture" })
    .click();
  await runFirstExperiment(page);
  await page
    .getByRole("button", { name: "Business model", exact: true })
    .click();
  await page
    .getByLabel("Customer segments", { exact: true })
    .fill("Freelance designers working without a connection");
  await expect
    .poll(() => readState(page))
    .toMatchObject({
      ventureId: "taskbird",
      name: "Offline Studio",
      actionsLeft: 1,
      cash: 24650,
      canvas: { segments: "Freelance designers working without a connection" },
    });
  const saved = await readState(page);
  // This transition occurs only after SW.ready and controller acquisition.
  // HTTP caching is disabled on both tabs: the SW must serve the reloads.
  await goOffline(context, page, network, app.url);
  await expect(page.getByText(OFFLINE_STATUS, { exact: true })).toBeVisible();
  const reload = await page.reload();
  expect(reload.fromServiceWorker()).toBe(true);
  expect(await networkIsBlocked(page, app.url)).toBe(true);
  await expect(page.getByText(OFFLINE_STATUS, { exact: true })).toBeVisible();
  expect(await readState(page)).toEqual(saved);
  await page.close();

  const reopened = await context.newPage();
  const reopenedNetwork = await disableHttpCache(context, reopened);
  await emulateOffline(reopened, reopenedNetwork);
  const fontResponses = [];
  reopened.on("response", (response) => {
    if (response.request().resourceType() === "font") {
      fontResponses.push({
        url: response.url(),
        fromServiceWorker: response.fromServiceWorker(),
      });
    }
  });
  const navigation = await reopened.goto(app.url);
  expect(navigation.fromServiceWorker()).toBe(true);
  expect(await networkIsBlocked(reopened, app.url)).toBe(true);
  await expect(
    reopened.getByRole("region", {
      name: "Entrepreneurship game world",
      exact: true,
    }),
  ).toHaveAttribute("data-engine-ready", "true", { timeout: 30000 });
  await expect(
    reopened.locator('canvas[aria-label="Foundry interactive district"]'),
  ).toBeVisible();
  expect(await networkIsBlocked(reopened, app.url)).toBe(true);
  await expect(
    reopened.getByText(OFFLINE_STATUS, { exact: true }),
  ).toBeVisible();
  await expect(
    reopened.getByRole("button", {
      name: "Offline Studio Your first big thing",
    }),
  ).toBeVisible();
  expect(await readState(reopened)).toEqual(saved);
  const fonts = await fontFaces(reopened);
  expect(fonts.length).toBeGreaterThanOrEqual(9);
  const loaded = await reopened.evaluate(async (faces) => {
    return Promise.all(
      faces.map(async ({ family, weight }) => {
        const matches = await document.fonts.load(
          `${weight} 16px ${JSON.stringify(family)}`,
          "Foundry offline entrepreneurship",
        );
        return (
          matches.length > 0 &&
          matches.every((face) => face.status === "loaded")
        );
      }),
    );
  }, fonts);
  expect(loaded).toEqual(fonts.map(() => true));
  await reopened
    .getByRole("button", { name: "Country & policy", exact: true })
    .click();
  await expect(
    reopened.getByRole("heading", {
      name: "Build where you belong.",
      exact: true,
    }),
  ).toBeVisible();
  await reopened
    .getByRole("button", { name: "Tax office", exact: true })
    .click();
  await expect(reopened.locator(".tax-rate").first()).toHaveText("21%");
  for (const font of fonts) {
    expect(
      fontResponses,
      `${font.family} ${font.weight} must come from the SW`,
    ).toContainEqual({
      url: font.url,
      fromServiceWorker: true,
    });
  }
  await reopened
    .getByRole("button", { name: "Business model", exact: true })
    .click();
  await expect(
    reopened.getByLabel("Customer segments", { exact: true }),
  ).toHaveValue(saved.canvas.segments);
});

test("lessons, quizzes, notes, exports, experiments and week closing all work offline", async ({
  page,
  context,
  app,
}) => {
  const network = await openProductionApp(page, context, app.url);
  // Only Venture HQ has been visited online: other views must be available
  // from the installed app, rather than relying on prior online interaction.
  await goOffline(context, page, network, app.url);
  const navigation = await page.reload();
  expect(navigation.fromServiceWorker()).toBe(true);
  expect(await networkIsBlocked(page, app.url)).toBe(true);
  await expect(page.getByText(OFFLINE_STATUS, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "The journey", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "From a spark to something real." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Business model", exact: true })
    .click();
  await page
    .getByLabel("Customer segments", { exact: true })
    .fill("Night-shift nurses near the hospital");
  await page.getByRole("button", { name: "The playbook", exact: true }).click();
  await expect(page.locator(".lesson-card")).toHaveCount(8);
  await page.getByLabel("Search the playbook").fill("ownership");
  await page
    .getByRole("button")
    .filter({
      has: page.getByRole("heading", {
        name: "Finance the next evidence milestone",
        exact: true,
      }),
    })
    .click();
  await expect(dialog(page).locator(".lesson-body p")).toHaveCount(4);
  await expect(
    dialog(page).getByRole("heading", { name: "Put it into practice" }),
  ).toBeVisible();
  await dialog(page).getByRole("radio", { name: "68%", exact: true }).check();
  await dialog(page).getByRole("button", { name: "Check my thinking" }).click();
  await expect(
    dialog(page).getByText("You’ve got the idea.", { exact: true }),
  ).toBeVisible();
  await expect
    .poll(async () => (await readState(page)).passedLessons)
    .toContain("funding");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Field notes", exact: true }).click();
  await page
    .getByRole("button", { name: "Write a field note", exact: true })
    .click();
  await page
    .getByLabel("A name for this thought")
    .fill("A lesson learned offline");
  await page
    .getByLabel("Your field note", { exact: true })
    .fill("I will validate demand before giving up ownership.");
  await dialog(page).getByRole("button", { name: "Keep this thought" }).click();
  await expect(
    page.getByRole("heading", { name: "A lesson learned offline" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Venture HQ", exact: true }).click();
  await runFirstExperiment(page);
  await expect
    .poll(() => readState(page))
    .toMatchObject({
      week: 1,
      cash: 24650,
      fit: 24,
      actionsLeft: 1,
    });
  await page.getByRole("button", { name: "Build", exact: true }).click();
  await page
    .getByRole("complementary", { name: "District inspector", exact: true })
    .getByRole("button", { name: /Build Supply depot/ })
    .click();
  expect(
    (await readState(page)).simulation.buildings.find((b) => b.plotId === "P1"),
  ).toMatchObject({ type: "warehouse", readyWeek: 2 });
  await page
    .getByRole("button", { name: "Close district controls", exact: true })
    .click();
  await page.getByRole("button", { name: "End week", exact: true }).click();
  await dialog(page)
    .getByRole("button", { name: /^Close week 1$/ })
    .click();
  await expect(
    dialog(page).getByRole("heading", { name: "Week 01, in the books." }),
  ).toBeVisible();
  await dialog(page)
    .getByRole("button", { name: "On to the next chapter", exact: true })
    .click();
  const saved = await readState(page);
  expect(saved).toMatchObject({ week: 2, cash: 22985, actionsLeft: 2 });
  expect(saved.history.at(-1)).toMatchObject({
    week: 1,
    experiments: 1450,
    fixedCosts: 565,
  });
  await page.getByRole("button", { name: "Field notes", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export field notes", exact: true })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("morrow-foundry-notes.md");
  expect(await download.failure()).toBeNull();
  const stream = await download.createReadStream();
  let contents = "";
  for await (const chunk of stream) contents += chunk.toString();
  for (const expected of [
    "Night-shift nurses near the hospital",
    "A lesson learned offline",
    "I will validate demand before giving up ownership.",
    "Five focused conversations",
    "## Weekly finances",
    "22985",
  ]) {
    expect(contents).toContain(expected);
  }
  const reloaded = await page.reload();
  expect(reloaded.fromServiceWorker()).toBe(true);
  await expect(page.getByText(OFFLINE_STATUS, { exact: true })).toBeVisible();
  expect(await readState(page)).toEqual(saved);
});
