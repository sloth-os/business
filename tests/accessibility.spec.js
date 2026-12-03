import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("the workspace and key learning dialogs pass automated WCAG A/AA checks", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content:
      "*,*::before,*::after{animation:none!important;transition:none!important}",
  });
  const audit = async (name) => {
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      name,
    ).toEqual([]);
  };
  await audit("Venture HQ");
  for (const name of [
    "The journey",
    "Business model",
    "Field notes",
    "The playbook",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await audit(name);
  }
  await page.getByRole("button", { name: "Start with the customer" }).click();
  await audit("Field guide and concept check");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "How to play", exact: true }).click();
  await audit("Welcome");
  await page.getByRole("button", { name: "A look under the hood" }).click();
  await audit("Simulation model");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Venture HQ", exact: true }).click();
  await page.getByRole("button", { name: "Make your first move" }).click();
  await audit("Experiment approaches");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "End week", exact: true }).click();
  await audit("Week close preview");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Country & policy", exact: true })
    .click();
  await audit("Country obligations");
  for (const name of ["Tax office", "Public support", "Country briefing"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await audit(name);
  }
});
