/* SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const {chromium} = require("playwright");

const root = path.resolve("build/fixture/_site");
const ids = JSON.parse(fs.readFileSync(path.join(root, "random-articles.json"), "utf8"));
assert.deepEqual([...ids].sort(), ["derivative", "gradient-descent", "optimization-work"]);
const prefix = "/preview/";
const server = http.createServer((req, res) => {
  const route = new URL(req.url, "http://localhost").pathname;
  if (!route.startsWith(prefix)) return res.writeHead(404).end();
  let file = path.resolve(root, route.slice(prefix.length));
  if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) return res.writeHead(404).end();
  const types = {".html":"text/html; charset=utf-8", ".js":"text/javascript", ".json":"application/json", ".css":"text/css"};
  res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
async function main() {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port + prefix;
  let browser;
  try {
    browser = await chromium.launch({channel:"chrome", headless:true,args:["--no-sandbox"]});
    const context = await browser.newContext({viewport:{width:390,height:844}});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.addInitScript(() => { Math.random = () => 0; });
    const button = page.locator("#nepobok-random-article");
    const article = id => base + "knowledge/" + id + "/";
    await page.goto(base + "index.html");
    await button.waitFor({state:"visible"});
    assert.equal(await button.textContent(), "Surprise me!");
    assert.equal(await button.isEnabled(), true);
    const explore = page.getByRole("button", {name:/Explore/});
    for (const width of [390, 1440]) {
      await page.setViewportSize({width,height:900});
      const a = await explore.boundingBox(), b = await button.boundingBox();
      assert.ok(a && b && Math.abs(a.y-b.y)<3 && a.x+a.width<=b.x+2,
        "Explore and Surprise me! are visible side by side at "+width);
      assert.ok(Math.abs(a.height-b.height)<3, "equal visual prominence");
    }
    await page.setViewportSize({width:390,height:844});
    await button.click();
    await page.waitForURL(article("derivative"));
    await button.waitFor({state:"visible"});
    assert.equal(await button.textContent(), "Surprise me!");
    for (const width of [390, 1440]) {
      await page.setViewportSize({width,height:900});
      assert.equal(await page.locator("#quarto-header #nepobok-random-article").isVisible(),true);
      assert.equal(await page.locator("main #nepobok-random-article").count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),
        "article navigation fits viewport at "+width);
    }
    await page.setViewportSize({width:390,height:844});
    await button.click();
    await page.waitForURL(article("gradient-descent"));
    await button.waitFor({state:"visible"});
    await button.click();
    await page.waitForURL(article("derivative"));
    await page.goto(base + "knowledge/derivative/index.html?x=1#definition");
    await button.waitFor({state:"visible"});
    await button.click();
    await page.waitForURL(article("gradient-descent"));
    await page.goto(base + "articles/index.html");
    assert.equal(await button.count(), 0);
    // Simulate empty and single-entry manifests, malformed data and unavailable assets.
    for (const [payload, target, visible] of [
      [[], "index.html", false],
      [["derivative"], "knowledge/derivative/index.html", false],
      [["derivative"], "index.html", true],
      [["../about"], "index.html", false],
      [null, "index.html", false]
    ]) {
      const pattern = "**/random-articles.json";
      const handler = route => route.fulfill(payload === null
        ? {status:404,body:"Not found"} : {json:payload});
      await page.route(pattern, handler);
      const response = page.waitForResponse(r => r.url().endsWith("/random-articles.json"));
      await page.goto(base + target);
      await response;
      if (visible) {
        await button.waitFor({state:"visible"});
        await button.click();
        await page.waitForURL(article("derivative"));
      } else {
        assert.equal(await button.isHidden(), true);
        assert.equal(await button.isDisabled(), true);
      }
      await page.unroute(pattern, handler);
    }
    assert.deepEqual(errors, []);
    await context.close();
    const noJS = await browser.newContext({javaScriptEnabled:false});
    const staticPage = await noJS.newPage();
    await staticPage.goto(base + "index.html");
    assert.equal(await staticPage.locator("#nepobok-random-article").isHidden(), true);
    assert.equal(await staticPage.getByRole("link",{name:"全記事一覧",exact:true}).last().isVisible(), true);
    await noJS.close();
    console.log("PASS random navigation: canonical targets, preview prefix, current exclusion, empty/single/invalid manifests, no JS");
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
