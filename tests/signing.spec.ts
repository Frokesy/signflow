import { test, expect } from "@playwright/test";
import { PDFDocument, degrees } from "pdf-lib";
import { readFile } from "node:fs/promises";
test("local signing and rotated export", async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.goto("/");
  await page.getByText("Try a sample PDF").click();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(
    page.getByRole("button", { name: "Previous page" }),
  ).toBeEnabled();
  const doc = await PDFDocument.create();
  const sheet = doc.addPage([600, 800]);
  sheet.setRotation(degrees(90));
  sheet.setCropBox(20, 30, 560, 740);
  await page.locator("input[type=file]").setInputFiles({
    name: "test.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await doc.save()),
  });
  await expect(page.getByText("test.pdf")).toBeVisible();
  await page.getByText("Create Signature", { exact: true }).first().click();
  await page.getByText("Type", { exact: true }).click();
  await page.getByPlaceholder("Your name").fill("Alex");
  await page.getByText("Save signature", { exact: true }).click();
  await page.getByTitle("Place signature").click();
  const stamp = page.locator("[data-stamp]");
  await stamp.dragTo(page.locator("main canvas"), {
    targetPosition: { x: 220, y: 130 },
  });
  const pos = await stamp.evaluate((el) => [el.style.left, el.style.top]);
  await page.getByRole("button", { name: "Zoom in" }).click();
  expect(await stamp.evaluate((el) => [el.style.left, el.style.top])).toEqual(
    pos,
  );
  await page.getByText("Insert Today", { exact: false }).click();
  await expect(stamp).toHaveCount(2);
  await page.getByTitle("Delete stamp").click();
  const pending = page.waitForEvent("download");
  await page.getByText("Download Signed PDF").click();
  const result = await pending;
  expect(result.suggestedFilename()).toBe("signed-test.pdf");
  const bytes = await readFile(await result.path());
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles({
    name: "result.pdf",
    mimeType: "application/pdf",
    buffer: bytes,
  });
  await expect(page.getByText("result.pdf")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator("main canvas")
        .evaluate((node: HTMLCanvasElement) => {
          const { width: w, height: h } = node;
          const pixels = node.getContext("2d")!.getImageData(0, 0, w, h).data;
          let x = w,
            y = h;
          for (let i = 0; i < pixels.length; i += 4)
            if (pixels[i] < 150 && pixels[i + 3]) {
              x = Math.min(x, (i / 4) % w);
              y = Math.min(y, Math.floor(i / 4 / w));
            }
          return [(100 * x) / w, (100 * y) / h];
        })
        .then((values) =>
          Math.max(...values.map((v, i) => Math.abs(v - parseFloat(pos[i])))),
        ),
    )
    .toBeLessThan(1);
});

test("draw, reuse, resize and import signatures", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Try a sample PDF").click();
  await expect(page.getByText("sample.pdf")).toBeVisible();
  await page.getByRole("button", { name: "Create Signature" }).click();
  await page.getByTitle("Navy Blue").click();
  const pad = page.locator("dialog canvas");
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 50, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 100, { steps: 10 });
  await page.mouse.up();
  const png = await pad.screenshot();
  await page.getByText("Save signature").click();
  const saved = page.getByTitle("Place signature");
  await saved.dragTo(page.locator("main canvas"));
  const stamp = page.locator("[data-stamp]");
  const original = (await stamp.boundingBox())!;
  await page.getByTitle("Resize").hover();
  await page.mouse.down();
  await page.mouse.move(
    original.x + original.width + 40,
    original.y + original.height + 15,
    { steps: 5 },
  );
  await page.mouse.up();
  expect((await stamp.boundingBox())!.width).toBeGreaterThan(original.width);
  await saved.click();
  await expect(stamp).toHaveCount(2);
  await page.getByRole("button", { name: "Create Signature" }).click();
  await page.locator("dialog").getByText("Upload").click();
  await page
    .locator("dialog input[type=file]")
    .setInputFiles({ name: "ink.png", mimeType: "image/png", buffer: png });
  await page.getByText("Save signature").click();
  await expect(saved).toHaveCount(2);
});

test("add and edit a printed name, then export without a signature", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Try a sample PDF").click();
  await page.getByRole("button", { name: "Add Text" }).click();
  await page.getByRole("textbox").fill("Alex");
  await page.getByText("Place Text").click();
  await page.getByTitle("Edit text").click();
  await page.getByRole("textbox").fill("Alex Smith");
  await page.getByText("Save Changes").click();
  await expect(page.locator("[data-stamp]")).toHaveAttribute(
    "aria-label",
    "Alex Smith",
  );
  const pending = page.waitForEvent("download");
  await page.getByText("Download Signed PDF").click();
  const pdf = await PDFDocument.load(
    await readFile(await (await pending).path()),
  );
  expect(pdf.getPage(0).node.Resources()?.toString()).toContain("/Image");
});
