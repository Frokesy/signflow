import { expect, test } from "@playwright/test";

test("serves the standalone PWA manifest and icons", async ({ request }) => {
  const response = await request.get("/manifest.webmanifest");
  await expect(response).toBeOK();

  const manifest = await response.json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe("/");
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ sizes: "192x192" }),
    expect.objectContaining({ sizes: "512x512" }),
    expect.objectContaining({ sizes: "512x512", purpose: "maskable" }),
  ]));

  for (const icon of manifest.icons) {
    const iconResponse = await request.get(icon.src);
    await expect(iconResponse).toBeOK();
    expect(iconResponse.headers()["content-type"]).toContain("image/png");
  }
});

test("shows the offline fallback and recovers after reconnecting", async ({ page, context }) => {
  await page.goto("/dashboard/landlord");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Homely is offline" })).toBeVisible();

  await context.setOffline(false);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Landlord dashboard" })).toBeVisible();
});
