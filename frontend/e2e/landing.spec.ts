import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("the survey figure keeps its published wording and links to its source", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByText("47% of people won’t use a business with fewer than 20 reviews.")).toBeVisible();
  await expect(page.getByRole("link", { name: "BrightLocal survey, 2026" })).toHaveAttribute("href", /brightlocal\.com/);
});

test("a gap report link with a shop name arrives with the search already run", async ({ page }) => {
  await page.route("**/api/signup/places/search**", (route) =>
    route.fulfill({ json: { results: [{ place_id: "e2e_shop", name: "Gupta Sweets", address: "Lajpat Nagar", rating: 4.3, review_count: 47 }] } }),
  );
  await page.goto("/gap-report?q=Gupta+Sweets+Lajpat+Nagar");
  await expect(page.getByLabel("Your shop’s name and area")).toHaveValue("Gupta Sweets Lajpat Nagar");
  await expect(page.getByRole("button", { name: /Gupta Sweets/ })).toBeVisible();
});

test("choosing a shop turns the question on the owner's own listing", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const section = page.locator("section[aria-labelledby=pick-title]");
  await section.getByRole("button", { name: /Sharma Sweets/ }).click();
  await expect(section.getByRole("button", { name: /Sharma Sweets/ })).toHaveAttribute("aria-pressed", "true");
  await section.getByRole("searchbox").fill("Gupta Sweets Lajpat Nagar");
  await section.getByRole("button", { name: "Check free" }).click();
  await expect(page).toHaveURL(/\/gap-report\?q=Gupta/);
});

test("the slider only divides the yearly price, and says it promises nothing", async ({ page }) => {
  await page.goto("/?country=IN", { waitUntil: "networkidle" });
  const section = page.locator("#price");
  await section.getByLabel("One customer usually spends").fill("5000");
  await expect(section.getByText("One bill like that pays for the whole year.")).toBeVisible();
  await expect(section.getByText(/not a promise of new customers/)).toBeVisible();
});

test("the Hindi page is Hindi, and the switch goes both ways", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("banner").getByRole("link", { name: "हिन्दी" }).click();
  await expect(page).toHaveURL(/\/hi$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Google पर दिखें");
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Get found on Google.");
});

test("rewards are for visits, and the page says so where it sells them", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("section[aria-labelledby=back-title]")).toContainText("Treats are for visits, never for reviews.");
});
