// Walks through the demo storefront on a phone-sized screen and fails if the flow breaks.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const site = join(process.cwd(), "android/app/src/main/assets/www");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain", ".json": "application/json", ".ico": "image/x-icon" };

const server = createServer(async (request, response) => {
  let path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname));
  if (!extname(path)) path = join(path, "index.html");
  try {
    const body = await readFile(join(site, path));
    response.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((resolve) => server.listen(4173, resolve));

mkdirSync("demo-screenshots", { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ ...devices["Pixel 7"] })).newPage();
const errors = [];
const apiCalls = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("request", (request) => { if (/\/api\/|supabase/.test(request.url())) apiCalls.push(request.url()); });

const shot = (name) => page.screenshot({ path: `demo-screenshots/${name}.png` });

try {
  await page.goto("http://localhost:4173/", { waitUntil: "networkidle" });
  assert.equal(await page.locator("article.product").count(), 6, "six demo products");
  await shot("1-home");

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(`Horizontal overflow on home: ${overflow}px`);

  await page.locator("article.product").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await shot("2-products");
  const broken = await page.$$eval("article.product img", (images) => images.filter((i) => i.complete && !i.naturalWidth).map((i) => i.src));
  if (broken.length) console.log(`::warning::Product images that did not load: ${broken.join(" ")}`);

  await page.locator("button.add").first().click();
  await page.getByRole("dialog").waitFor();
  await page.waitForTimeout(600); // let the slide-in animation finish
  await shot("3-cart");

  await page.getByRole("dialog").getByRole("link", { name: "Checkout" }).click();
  await page.locator("#field-name").waitFor();
  for (const [field, value] of Object.entries({ name: "Demo Shopper", phone: "082 555 1234", address: "1 Example Street", city: "Pretoria", zip: "0002" })) {
    await page.locator(`#field-${field}`).fill(value);
  }
  await shot("4-checkout");

  await page.getByRole("button", { name: /Place demo order/ }).click();
  await page.getByText(/DEMO-[A-Z0-9]+/).waitFor();
  await shot("5-confirmation");

  assert.deepEqual(errors, [], "no page errors");
  assert.deepEqual(apiCalls, [], "the demo must not call a server");
  console.log("Demo smoke test passed");
} finally {
  await browser.close();
  server.close();
}
