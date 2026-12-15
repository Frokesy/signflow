import { expect, test } from "@playwright/test";

const dashboards = [
  { role: "user", title: "User dashboard" },
  { role: "agent", title: "House agent dashboard" },
  { role: "landlord", title: "Landlord dashboard" },
];

for (const { role, title } of dashboards) {
  test(`${title} renders on the server and is linked from home`, async ({ page, request }) => {
    const path = `/dashboard/${role}`;
    const response = await request.get(path);
    await expect(response).toBeOK();
    expect(await response.text()).toMatch(new RegExp(`<h1[^>]*>${title}</h1>`));

    await page.goto("/");
    await page.getByRole("link", { name: new RegExp(title) }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });
}
