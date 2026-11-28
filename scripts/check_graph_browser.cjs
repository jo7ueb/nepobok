/* SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const {chromium} = require("playwright");
const KG3D = require("../site/knowledge-graph-layout.js");
const nodes=Array.from({length:105},(_,i)=>({id:"n"+i,title:"Article "+i,domains:["x"]}));
const data={nodes,edges:nodes.slice(1).map(n=>({source:"n0",target:n.id,type:"reference"})),groups:[{title:"test",members:nodes.map(n=>n.id)}],overviews:["n0"],domains:{x:"test"}};
const graph=KG3D.layout(data);
assert.equal(graph.items.length,105);
assert.equal(graph.edges.length,104);
assert.ok(graph.items.every(n=>n.p.every(Number.isFinite)));
const camera={center:[0,0,0],yaw:0,pitch:0,zoom:1,panX:0,panY:0};
const p=KG3D.project([100,30,120],camera,1200,800);
const q=KG3D.project([100,30,120],{...camera,yaw:1.1,pitch:.4},1200,800);
assert.notEqual(p.depth,q.depth);
assert.notEqual(p.x,q.x);
assert.ok(KG3D.project([100,30,120],{...camera,zoom:2},1200,800).scale>p.scale);
const roots={fixture:path.resolve("build/fixture/_site"),site:path.resolve("build/site/_site")};
const mimes={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml",".woff2":"font/woff2",".png":"image/png"};
const server=http.createServer((req,res)=>{
  try{
    const [key,...parts]=decodeURIComponent(new URL(req.url,"http://localhost").pathname).split("/").slice(1);
    const root=roots[key];if(!root){res.writeHead(404).end();return;}
    let file=path.resolve(root,parts.join("/"));
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,"index.html");
    if(!fs.existsSync(file)){res.writeHead(404).end();return;}
    res.setHeader("Content-Type",mimes[path.extname(file)]||"application/octet-stream");
    fs.createReadStream(file).pipe(res);
  }catch{res.writeHead(500).end();}
});
async function main(){
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({channel:"chrome",headless:true,args:["--no-sandbox"]});
    fs.mkdirSync("build/graph-review",{recursive:true});
    for(const [key,viewport] of [["site",{width:1440,height:900}],["fixture",{width:390,height:844}]]){
      const context=await browser.newContext({viewport,reducedMotion:"reduce"});
      const page=await context.newPage(),errors=[];
      page.on("pageerror",e=>errors.push(String(e)));
      await page.goto(url+"/"+key+"/index.html",{waitUntil:"load"});
      const stage=page.locator("#knowledge-graph"),canvas=stage.locator("canvas");
      await stage.waitFor({state:"visible"});
      await page.getByRole("button",{name:/Explore/}).waitFor();
      assert.ok(await stage.locator(".kg-hero").isVisible());
      assert.ok(await stage.locator(".kg-hero h1").textContent()==="NEPOBOK");
      const credit=stage.locator(".kg-hero .nepobok-project-credit");
      assert.ok(await credit.isVisible());
      assert.equal(await credit.textContent(),"Founded and maintained by ENDO Yasunori");
      const creditHref=await credit.getAttribute("href");
      assert.match(creditHref,/about\//);
      const box=await stage.boundingBox();
      assert.ok(box.width>=viewport.width-2&&box.height>=viewport.height-2);
      assert.match(await canvas.evaluate(e=>getComputedStyle(e).filter),/blur/);
      await page.screenshot({path:"build/graph-review/"+key+"-landing.png"});
      await page.getByRole("button",{name:/Explore/}).click();
      await page.waitForFunction(()=>document.querySelector("#knowledge-graph").classList.contains("kg-exploring")&&getComputedStyle(document.querySelector("#knowledge-graph canvas")).filter==="none");
      assert.ok(!(await stage.locator(".kg-hero").isVisible()));
      const screenshotBefore=await canvas.evaluate(e=>e.toDataURL());
      await page.getByRole("button",{name:"→方向へ回転"}).click();
      await page.waitForFunction(before=>document.querySelector("#knowledge-graph canvas").toDataURL()!==before,screenshotBefore);
      await page.screenshot({path:"build/graph-review/"+key+"-explore.png"});
      const data=await stage.evaluate(e=>JSON.parse(e.dataset.graph));
      assert.ok(data.nodes.length>=2);
      const node=data.nodes.find(n=>data.edges.some(e=>e.source===n.id||e.target===n.id));
      await page.getByRole("combobox",{name:"記事を選択"}).selectOption(node.id);
      const panel=stage.locator(".kg-panel");
      await panel.waitFor({state:"visible"});
      assert.equal(await panel.locator("h2").textContent(),node.title);
      assert.equal(await panel.locator("a.kg-primary").getAttribute("href"),node.url);
      assert.ok(await panel.locator("li").count()>0);
      await page.screenshot({path:"build/graph-review/"+key+"-selected.png"});
      await page.getByRole("button",{name:"← Home"}).click();
      assert.ok(await stage.locator(".kg-hero").isVisible());
      assert.deepEqual(errors,[]);
      await context.close();
      console.log("PASS rendered "+key+" viewport: landing, explore, 3D rotation, selection, home");
    }
    const context=await browser.newContext({javaScriptEnabled:false});
    const page=await context.newPage();
    await page.goto(url+"/fixture/index.html");
    assert.ok(await page.locator("#nepobok-hero").isVisible());
    assert.ok(!(await page.locator("#knowledge-graph").isVisible()));
    assert.ok(await page.getByRole("link",{name:"全記事一覧",exact:true}).first().isVisible());
    assert.ok(await page.locator("#nepobok-hero .nepobok-project-credit").isVisible());
    await page.goto(url+"/fixture/knowledge/gradient-descent/index.html");
    const footerCredit=page.locator(".nav-footer").getByRole("link",{name:"創設・運営：遠藤",exact:true});
    assert.ok(await footerCredit.isVisible());
    await footerCredit.click();
    await page.waitForURL(/\/about\/(?:index\.html)?$/);
    assert.ok(await page.getByRole("heading",{name:"貢献者",exact:true}).isVisible());
    const founder=page.locator("main.content").getByRole("link",{name:"遠藤",exact:true}).first();
    assert.equal(await founder.getAttribute("href"),"https://yendo.info/");
    const aboutText=await page.locator("main.content").innerText();
    assert.ok(!aboutText.includes("遠藤靖典")&&!aboutText.includes("ENDO Yasunori"));
    await page.screenshot({path:"build/graph-review/fixture-about.png"});
    await context.close();
    console.log("PASS JavaScript disabled fallback");
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
