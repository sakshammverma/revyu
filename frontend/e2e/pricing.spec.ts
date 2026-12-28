/**
 * Country-aware pricing: the marketing pages show the visitor's market.
 * Relies on the seeded country_pricing / plans rows (python -m app.seeds.plans).
 * ?country=XX previews a market locally, where there is no IP header.
 */
import { expect, test } from "@playwright/test";

const monthlyCard = (page: import("@playwright/test").Page) => page.locator("main").first();

test("India shows rupees by default locally", async ({ page }) => {
  await page.goto("/pricing");
  await expect(monthlyCard(page)).toContainText("₹499");
  await expect(monthlyCard(page)).toContainText("₹4,499");
});

test("the launch offer shows the regular price struck through, in India only", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.locator("main s").first()).toContainText("₹999");
  await expect(monthlyCard(page)).toContainText("50% off");
  // It says what the struck figure is, and puts no deadline on it.
  await expect(monthlyCard(page)).toContainText("Launch offer. The regular price is ₹999 a month.");
  await page.goto("/pricing?country=US");
  await expect(monthlyCard(page)).toContainText("$19");
  await expect(page.locator("main s")).toHaveCount(0);
  await expect(monthlyCard(page)).not.toContainText("% off");
});

test("a US visitor sees dollars", async ({ page }) => {
  await page.goto("/pricing?country=US");
  await expect(monthlyCard(page)).toContainText("$19");
  await expect(monthlyCard(page)).not.toContainText("₹");
});

test("a German visitor sees euros", async ({ page }) => {
  await page.goto("/pricing?country=DE");
  await expect(monthlyCard(page)).toContainText(/\d+\s?€/);
  await expect(monthlyCard(page)).not.toContainText("₹");
});

test("the picker switches the displayed market", async ({ page }) => {
  await page.goto("/pricing");
  await expect(monthlyCard(page)).toContainText("₹499");
  await page.getByLabel("Country for prices").selectOption("GB");
  await expect(monthlyCard(page)).toContainText("£15");
});

test("the home page price follows the market", async ({ page }) => {
  await page.goto("/?country=US");
  await expect(page.locator("#price")).toContainText("$19");
});
