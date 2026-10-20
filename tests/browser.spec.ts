import "dotenv/config";
import { test, expect, type Page } from "@playwright/test";
import mysql from "mysql2/promise";
import { mkdir } from "node:fs/promises";

async function login(page: Page) {
  await page.goto("/#/admin");
  await page.getByLabel("Email address", { exact: false }).fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel("Password *", { exact: true }).fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
}
const publicRoutes = [
  "home",
  "packages",
  "layouts",
  "samples",
  "how-it-works",
  "feedback",
  "faq",
  "booking",
  "booking-status",
  "terms",
];
const adminRoutes = [
  "dashboard",
  "bookings",
  "calendar",
  "packages",
  "addons",
  "layouts",
  "samples",
  "feedback",
  "areas",
  "blocked",
  "reports",
  "terms",
  "accounts",
  "settings",
];
test("major routes render at mobile, tablet, laptop and large desktop widths", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await mkdir(".local/qa", { recursive: true });
  for (const width of [360, 768, 1280, 1600]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of publicRoutes) {
      await page.goto("/#/" + route);
      await expect(page.locator(".ps-header")).toBeVisible();
      await expect(page.locator("body")).not.toContainText("Something went wrong.");
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBeTruthy();
      const bad = await page.locator("button,a.ps-book-link,input,select").evaluateAll((elements) =>
        elements
          .filter((el) => {
            const rect = el.getBoundingClientRect(),
              style = getComputedStyle(el);
            return (
              rect.width > 0 &&
              rect.height > 0 &&
              style.visibility !== "hidden" &&
              (rect.left < -1 || rect.right > innerWidth + 1) &&
              !el.closest(".aw-table-wrap")
            );
          })
          .map((el) => el.textContent?.slice(0, 60) || el.getAttribute("aria-label")),
      );
      expect(bad, route + " at " + width).toEqual([]);
      if ([360, 1600].includes(width) && ["home", "samples", "booking", "packages"].includes(route))
        await page.screenshot({
          path: ".local/qa/" + route + "-" + width + ".png",
        });
    }
    await login(page);
    for (const section of adminRoutes) {
      await page.goto("/#/admin-" + section);
      await expect(page.locator(".aw-content h1")).toBeVisible();
      await expect(page.locator("body")).not.toContainText(
        "The service is temporarily unavailable",
      );
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBeTruthy();
      if (
        [360, 1600].includes(width) &&
        ["dashboard", "bookings", "samples", "calendar"].includes(section)
      )
        await page.screenshot({
          path: ".local/qa/admin-" + section + "-" + width + ".png",
        });
    }
    if (width <= 1050) {
      await page.getByRole("button", { name: "Open admin navigation" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Sign out", exact: true }).click();
    } else await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page.getByRole("heading", { name: "WELCOME BACK." })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test("customer books, checks reference, and administrator updates the same saved record", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  const client = "Browser QA " + Date.now();
  const email = client.replaceAll(" ", "").toLowerCase() + "@example.test";
  let reference = "";
  try {
    await page.goto("/#/booking?package=polaroid-standee");
    await expect(page.getByRole("combobox", { name: /^Package/ })).toHaveValue("polaroid-standee");
    await page.getByRole("button", { name: "Continue →" }).click();
    const date = new Date(Date.now() + 150 * 86400000).toISOString().slice(0, 10);
    await page.getByLabel("Event date", { exact: false }).fill(date);
    await expect(
      page.getByText("This time is currently available.", { exact: false }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Continue →" }).click();
    await page.getByLabel("Full name", { exact: false }).fill(client);
    await page.getByLabel("Email address", { exact: false }).fill(email);
    await page.getByLabel("Mobile number", { exact: false }).fill("09170000008");
    await page.getByLabel("Event type", { exact: false }).selectOption("birthday");
    await page.getByRole("button", { name: "Continue →" }).click();
    await page.getByLabel("Service area", { exact: false }).selectOption("quezon-city");
    await page
      .getByLabel("Venue name and complete address", { exact: false })
      .fill("Browser QA venue, Quezon City");
    await page.getByRole("button", { name: "Continue →" }).click();
    await page.getByLabel("I have read and accept", { exact: false }).check();
    const receipt = page.waitForResponse(
      (r) => r.url().endsWith("/api/public/bookings") && r.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Submit booking request" }).click();
    const response = await receipt;
    expect(response.status()).toBe(201);
    reference = (await response.json()).reference;
    await expect(page.getByRole("heading", { name: "REQUEST RECEIVED." })).toBeVisible();
    await page
      .locator(".ps-receipt")
      .getByRole("link", { name: "Check booking", exact: true })
      .click();
    await page.getByLabel("Email or mobile number", { exact: false }).fill(email);
    await page.getByRole("button", { name: "Find my booking" }).click();
    await expect(page.getByRole("heading", { name: client, exact: true })).toBeVisible();
    await login(page);
    await page.goto("/#/admin-bookings");
    await page.getByLabel("Search bookings").fill(reference);
    await expect(page.getByRole("cell", { name: client + " " + reference })).toBeVisible();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page
      .getByRole("row")
      .filter({ hasText: reference })
      .getByRole("button", { name: "View / edit" })
      .click();
    await page.getByLabel("Booking status", { exact: true }).selectOption("confirmed");
    await page.getByRole("button", { name: "Save booking", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("tbody")).toContainText("Confirmed");
    await page.goto("/#/admin-calendar");
    await page.getByLabel("Month", { exact: false }).fill(date.slice(0, 7));
    await expect(page.locator(".ps-calendar-agenda")).toContainText(client);
    await page.goto("/#/admin-reports");
    await expect(page.locator(".aw-kpis")).toBeVisible();
  } finally {
    const dbName = process.env.TEST_DB_NAME || "perfectshots_test";
    if (!dbName.endsWith("_test")) throw new Error("Unsafe test database");
    const db = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: dbName,
    });
    const [rows] = await db.execute<mysql.RowDataPacket[]>(
      "SELECT b.id,b.clientId FROM bookings b JOIN clients c ON c.id=b.clientId WHERE c.email=?",
      [email],
    );
    for (const b of rows) {
      for (const table of ["feedback", "booking_history", "booking_addons"])
        await db.execute("DELETE FROM " + table + " WHERE bookingId=?", [b.id]);
      await db.execute("DELETE FROM bookings WHERE id=?", [b.id]);
      await db.execute("DELETE FROM clients WHERE id=?", [b.clientId]);
    }
    await db.end();
  }
});
test("sample dropdown filters and modal keyboard controls work", async ({ page }) => {
  await page.goto("/#/samples");
  await page.getByRole("combobox", { name: /^Package/ }).selectOption("polaroid-standee");
  await expect(page.locator(".ps-gallery-card")).toHaveCount(3);
  await page.getByLabel("Event Type", { exact: true }).selectOption("birthday");
  await expect(page.locator(".ps-gallery-card")).toHaveCount(1);
  await page.locator(".ps-gallery-card").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".ps-gallery-card")).toBeFocused();
});
