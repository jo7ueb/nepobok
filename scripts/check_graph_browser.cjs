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
// Overlapping domains and curated themes are not a partition.
const overlap={nodes:[
  {id:"a",domains:["x","y"]},{id:"b",domains:["x"]},{id:"c",domains:["y"]},{id:"d",domains:["x"]}
],domains:{x:"X",y:"Y"},groups:[{title:"T1",members:["a","b"]},{title:"T2",members:["a","c"]}],
edges:[{source:"b",target:"a",type:"reference"},{source:"a",target:"c",type:"prerequisite"}]};
const h=KG3D.hierarchy(overlap),domains=h.clusters("domain");
assert.deepEqual(domains.map(c=>c.count),[3,2]);
assert.equal(h.clusters("theme","x").length,3);
assert.deepEqual(h.articleIds("x","other"),["d"]);
assert.ok(h.articleIds("x","0").includes("a")&&h.articleIds("x","1").includes("a"));
assert.deepEqual(h.neighborhood("a"),["a","b","c"]);
const links=h.aggregate(domains);
assert.ok(links.every(l=>l.relations.every(e=>overlap.edges.includes(e))));
assert.equal(links.find(l=>l.type==="reference"&&l.source==="x"&&l.target==="y").count,1);
function synthetic(n,dense=false){
  const domains={x:"X",y:"Y"},nodes=Array.from({length:n},(_,i)=>({id:"n"+i,title:"Article "+i,summary:"Synthetic",kind:"concept",domains:i%3===0?["x","y"]:["x"],url:"knowledge/n"+i+"/index.html"}));
  const edges=dense?nodes.flatMap((node,i)=>Array.from({length:12},(_,j)=>({source:node.id,target:nodes[(i+2*(j+1))%n].id,type:j%3===0?"prerequisite":"reference"}))):nodes.slice(1).map((n,i)=>({source:nodes[i].id,target:n.id,type:"reference"}));
  return {nodes,domains,groups:[{title:"Even",members:nodes.filter((_,i)=>i%2===0).map(n=>n.id)},{title:"Fifths",members:nodes.filter((_,i)=>i%5===0).map(n=>n.id)}],overviews:[],edges};
}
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
      // Observe actual Canvas drawing calls, not just DOM navigation state.
      await page.addInitScript(()=>{
        const proto=CanvasRenderingContext2D.prototype;
        const clear=proto.clearRect,gradient=proto.createRadialGradient;
        proto.clearRect=function(...args){if(this.canvas.classList.contains("kg-canvas"))window.__kgFrame=[];return clear.apply(this,args);};
        proto.createRadialGradient=function(...args){if(this.canvas.classList.contains("kg-canvas"))window.__kgFrame?.push({x:args[3],y:args[4],r:args[5]});return gradient.apply(this,args);};
      });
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
      const hint=stage.locator(".kg-hint"),breadcrumb=stage.locator(".kg-path");
      assert.match(await hint.textContent(),/分野を選んで/);
      assert.equal(await breadcrumb.textContent(),"全分野");
      assert.match(await stage.locator(".kg-legend").textContent(),/線幅：関係数/);
      const screenshotBefore=await canvas.evaluate(e=>e.toDataURL());
      await page.getByRole("button",{name:"→方向へ回転"}).click();
      await page.waitForFunction(before=>document.querySelector("#knowledge-graph canvas").toDataURL()!==before,screenshotBefore);
      await page.screenshot({path:"build/graph-review/"+key+"-explore.png"});
      const hierarchySelect=page.getByRole("combobox",{name:"階層を選択"});
      await hierarchySelect.selectOption({index:1});
      assert.match(await hint.textContent(),/テーマを選んで/);
      assert.match(await breadcrumb.textContent(),/^全分野 \/ /);
      assert.equal(await canvas.evaluate(e=>e.getAnimations().length),0);
      assert.ok(await page.getByRole("button",{name:"← 上の階層"}).isEnabled());
      await hierarchySelect.selectOption({index:1});
      assert.ok(!(await hierarchySelect.isVisible()));
      assert.match(await hint.textContent(),/記事を選んで/);
      async function checkArticleScene(centered=false){
        await page.waitForFunction(centered=>{
          const count=document.querySelector(".kg-counter").textContent.match(/^(\d+) articles/);
          const frame=window.__kgFrame;
          if(!count||Number(count[1])===0||frame?.length!==Number(count[1]))return false;
          const box=document.querySelector("#knowledge-graph canvas").getBoundingClientRect();
          return !centered||frame.some(p=>Math.hypot(p.x-box.width/2,p.y-box.height/2)<1&&p.r>=16);
        },centered);
        const frame=await page.evaluate(()=>window.__kgFrame);
        assert.ok(frame.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.r>=5));
        if(frame.length>1)assert.ok(frame.some(p=>Math.hypot(p.x-frame[0].x,p.y-frame[0].y)>10));
        if(centered){const box=await canvas.boundingBox();assert.ok(frame.some(p=>Math.hypot(p.x-box.width/2,p.y-box.height/2)<1&&p.r>=16));}
      }
      await checkArticleScene();
      const articlesPath=await breadcrumb.textContent();
      const visibleArticles=page.getByRole("combobox",{name:"表示中の記事から探索"});
      assert.ok(await visibleArticles.isVisible());
      assert.ok(await visibleArticles.locator("option").count()>1);
      const visitBack=page.getByRole("button",{name:"直前の探索地点に戻る"});
      await visibleArticles.selectOption({index:1});
      await checkArticleScene(true);
      await visitBack.click();
      assert.equal(await breadcrumb.textContent(),articlesPath);
      await checkArticleScene();
      // A deliberate zoom out returns to the parent; history recovers the prior view.
      await canvas.dispatchEvent("wheel",{deltaY:800,clientX:viewport.width/2,clientY:viewport.height/2});
      assert.ok(await hierarchySelect.isVisible());
      await visitBack.click();
      assert.equal(await breadcrumb.textContent(),articlesPath);
      await checkArticleScene();
      await page.screenshot({path:"build/graph-review/"+key+"-articles.png"});
      await page.getByRole("button",{name:"← 上の階層"}).click();
      assert.ok(await hierarchySelect.isVisible());
      await page.getByRole("button",{name:"← 上の階層"}).click();
      assert.ok(await page.getByRole("button",{name:"← 上の階層"}).isDisabled());
      const data=await stage.evaluate(e=>JSON.parse(e.dataset.graph));
      assert.ok(data.nodes.length>=2);
      const relationSelect=page.getByRole("combobox",{name:"集約関係を選択"});
      if(await relationSelect.isVisible()){
        await relationSelect.selectOption({index:1});
        const evidence=stage.getByRole("complementary",{name:"集約関係の根拠"});
        assert.ok(await evidence.isVisible());
        assert.match(await evidence.locator(".kg-relation-total").textContent(),/件の実在する関係/);
        await evidence.locator("p button").first().click();
        assert.ok(await stage.getByRole("complementary",{name:"選択した知識",exact:true}).isVisible());
        await visitBack.click();
        assert.ok(await evidence.isVisible());
        await evidence.getByRole("button",{name:"× 閉じる"}).click();
      }
      const node=data.nodes.find(n=>data.edges.some(e=>e.source===n.id||e.target===n.id));
      await page.getByRole("searchbox",{name:"記事名を探す"}).fill(node.title);
      await page.getByRole("combobox",{name:"記事を選択"}).selectOption(node.id);
      const panel=stage.getByRole("complementary",{name:"選択した知識",exact:true});
      await panel.waitFor({state:"visible"});
      assert.equal(await panel.locator("h2").textContent(),node.title);
      assert.match(await hint.textContent(),/関係する記事を選んで/);
      await checkArticleScene(true);
      assert.equal(await panel.locator("a.kg-primary").getAttribute("href"),node.url);
      assert.ok(await panel.locator("li").count()>0);
      await panel.getByRole("button",{name:"詳細を折りたたむ"}).click();
      assert.ok(!(await panel.locator("a.kg-primary").isVisible()));
      assert.equal(await panel.locator("h2").textContent(),node.title);
      await panel.getByRole("button",{name:"詳細を表示",exact:true}).click();
      assert.ok(await panel.locator("a.kg-primary").isVisible());
      const filters=panel.getByRole("group",{name:"直接関係の絞り込み"});
      const relationTypes=[
        ["前提知識",e=>e.source===node.id&&e.type==="prerequisite"],
        ["前提とする記事",e=>e.target===node.id&&e.type==="prerequisite"],
        ["参照先",e=>e.source===node.id&&e.type==="reference"],
        ["参照元",e=>e.target===node.id&&e.type==="reference"]
      ];
      for(const [label,predicate] of relationTypes){
        const matching=data.edges.filter(predicate);
        const control=filters.getByRole("button",{name:label+" "+matching.length,exact:true});
        if(!matching.length){assert.ok(await control.isDisabled());continue;}
        await control.click();
        assert.equal(await control.getAttribute("aria-pressed"),"true");
        const neighbors=new Set(matching.map(e=>e.source===node.id?e.target:e.source));
        const expected=Math.min(150,neighbors.size+1);
        await page.waitForFunction(n=>document.querySelector(".kg-counter").textContent.startsWith(n+" articles"),expected);
        assert.equal(await panel.locator("button.kg-related-link").count(),Math.min(30,matching.length));
        await visitBack.click();
        assert.ok(await filters.getByRole("button",{name:/^すべて /}).getAttribute("aria-pressed")==="true");
      }
      const memberships=panel.locator(".kg-membership");
      assert.ok(await memberships.count()>0);
      if(await memberships.count()>1){
        const original=await breadcrumb.textContent();
        const other=panel.locator(".kg-membership[aria-pressed=false]").first();
        await other.click();
        assert.notEqual(await breadcrumb.textContent(),original);
        assert.equal(await panel.locator("h2").textContent(),node.title);
        await visitBack.click();
        assert.equal(await breadcrumb.textContent(),original);
      }
      await page.screenshot({path:"build/graph-review/"+key+"-selected.png"});
      await breadcrumb.getByRole("button",{name:"全分野 に戻る"}).click();
      assert.equal(await breadcrumb.textContent(),"全分野");
      await visitBack.click();
      assert.equal(await panel.locator("h2").textContent(),node.title);
      await checkArticleScene(true);
      if(key==="site"){
        await page.emulateMedia({reducedMotion:"no-preference"});
        await page.getByRole("button",{name:"↺ Reset"}).click();
        const frames=await page.evaluate(async()=>{
          const select=document.querySelector('select[aria-label="階層を選択"]');
          select.selectedIndex=1;select.dispatchEvent(new Event("change",{bubbles:true}));
          const samples=new Set(),start=performance.now();
          do{
            await new Promise(resolve=>requestAnimationFrame(resolve));
            const frame=window.__kgFrame;
            if(frame?.length)samples.add(JSON.stringify(frame));
          }while(performance.now()-start<450);
          return samples.size;
        });
        assert.ok(frames>=2,"camera motion must change Canvas geometry, not just opacity");
        await page.emulateMedia({reducedMotion:"reduce"});
      }
      await page.getByRole("button",{name:"← Home"}).click();
      assert.ok(await stage.locator(".kg-hero").isVisible());
      // Follow a real article link, not just inspect its href.
      await page.getByRole("button",{name:/Explore/}).click();
      await page.getByRole("searchbox",{name:"記事名を探す"}).fill(node.title);
      await page.getByRole("combobox",{name:"記事を選択"}).selectOption(node.id);
      const articleLink=panel.locator("a.kg-primary");
      const expectedURL=await articleLink.evaluate(a=>a.href);
      await Promise.all([page.waitForURL(expectedURL),articleLink.click()]);
      await page.locator("main.content").waitFor({state:"visible"});
      assert.deepEqual(errors,[]);
      await context.close();
      console.log("PASS rendered "+key+" viewport: landing, explore, 3D rotation, selection, home, article navigation");
    }

    // Use an unambiguous two-domain fixture to exercise actual Canvas pointer
    // targets (not just the accessible select controls).
    {
      const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
      const page=await context.newPage(),errors=[];
      page.on("pageerror",e=>errors.push(String(e)));
      const small={domains:{a:"A",b:"B"},groups:[],overviews:[],
        nodes:[{id:"a1",title:"Article A",summary:"A summary",kind:"concept",domains:["a"],url:"a.html"},{id:"b1",title:"Article B",summary:"B summary",kind:"concept",domains:["b"],url:"b.html"}],
        edges:[{source:"a1",target:"b1",type:"prerequisite"}]};
      const payload=JSON.stringify(small).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      const html=fs.readFileSync(path.join(roots.site,"index.html"),"utf8").replace(/data-graph="[^"]*"/,()=> 'data-graph="'+payload+'"');
      await page.route(url+"/site/index.html",route=>route.fulfill({contentType:"text/html",body:html}));
      await page.goto(url+"/site/index.html",{waitUntil:"load"});
      await page.getByRole("button",{name:/Explore/}).click();
      await page.waitForFunction(()=>document.querySelector(".kg-counter").textContent.includes("2 clusters"));
      const stage=page.locator("#knowledge-graph"),canvas=stage.locator("canvas");
      const box=await canvas.boundingBox();
      const pts=[0,1].map(i=>{
        const z=1-2*(i+.5)/2,a=i*Math.PI*(3-Math.sqrt(5)),h=Math.sqrt(1-z*z);
        return KG3D.project([280*h*Math.cos(a),280*h*Math.sin(a),280*z],{center:[0,0,0],yaw:.35,pitch:-.19,zoom:1,panX:0,panY:0},box.width,box.height);
      });
      const position=t=>({x:box.x+pts[0].x*(1-t)+pts[1].x*t,y:box.y+pts[0].y*(1-t)+pts[1].y*t});
      // A label or overlay can cover part of an otherwise visible edge.
      // Probe interior points with the real pointer and fail with diagnostics
      // if the relation is not reachable on the Canvas at all.
      let target=null;const observed=[];
      for(const t of [.5,.4,.6,.3,.7]){
        const p=position(t);await page.mouse.move(p.x,p.y);
        const state=await page.evaluate(({x,y})=>({hint:document.querySelector(".kg-hint").textContent,element:document.elementFromPoint(x,y)?.className}),p);
        observed.push({t,...state});
        if(state.hint.includes("件の根拠を見る")){target=p;break;}
      }
      assert.ok(target,"aggregate edge must be reachable: "+JSON.stringify(observed));
      await page.mouse.click(target.x,target.y);
      const evidence=stage.getByRole("complementary",{name:"集約関係の根拠"});
      assert.ok(await evidence.isVisible());
      assert.match(await evidence.locator("h2").textContent(),/A .* → B /);
      await evidence.getByRole("button",{name:"× 閉じる"}).click();
      const point=position(0);
      await page.mouse.move(point.x,point.y);
      const preview=stage.locator(".kg-hover-preview");
      await preview.waitFor({state:"visible"});
      assert.match(await preview.textContent(),/A .*クリックまたは拡大して探索/s);
      await canvas.dispatchEvent("wheel",{deltaY:-800,clientX:point.x,clientY:point.y});
      assert.match(await stage.locator(".kg-path").textContent(),/^全分野 \/ A$/);
      assert.deepEqual(errors,[]);
      await context.close();
      console.log("PASS direct Canvas edge, node preview and semantic zoom");
    }

    // A touch-enabled Chromium session exercises actual pointer capture and pinch.
    {
      const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
      const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
      const data={domains:{a:"A"},groups:[{title:"Theme A",members:["a1","a2"]}],overviews:[],nodes:[{id:"a1",title:"Article A",summary:"A",kind:"concept",domains:["a"],url:"a.html"},{id:"a2",title:"Article B",summary:"B",kind:"concept",domains:["a"],url:"b.html"}],edges:[{source:"a1",target:"a2",type:"reference"}]};
      const payload=JSON.stringify(data).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      const html=fs.readFileSync(path.join(roots.site,"index.html"),"utf8").replace(/data-graph="[^"]*"/,()=> 'data-graph="'+payload+'"');
      await page.route(url+"/site/index.html",route=>route.fulfill({contentType:"text/html",body:html}));
      await page.goto(url+"/site/index.html",{waitUntil:"load"});
      await page.getByRole("button",{name:/Explore/}).tap();
      await page.waitForFunction(()=>document.querySelector(".kg-counter").textContent.startsWith("1 clusters"));
      const canvas=page.locator("#knowledge-graph canvas"),box=await canvas.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
      const cdp=await context.newCDPSession(page);
      const touch=(type,r)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{id:1,x:x-r,y},{id:2,x:x+r,y}]});
      await touch("touchStart",20);await touch("touchMove",45);await touch("touchMove",70);await touch("touchEnd",0);
      await page.waitForFunction(()=>document.querySelector(".kg-path").textContent==="全分野 / A");
      await touch("touchStart",70);await touch("touchMove",40);await touch("touchMove",20);await touch("touchEnd",0);
      await page.waitForFunction(()=>document.querySelector(".kg-path").textContent==="全分野");
      assert.deepEqual(errors,[]);await context.close();
      console.log("PASS mobile touch pinch and reverse semantic zoom");
    }

    // Hub with more neighbors than a page: keep the selected article pinned,
    // preserve the exact page on history traversal, and never omit a neighbor.
    {
      const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
      const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
      const data=synthetic(310);
      data.edges=data.nodes.slice(1).map(n=>({source:"n0",target:n.id,type:"prerequisite"}));
      const payload=JSON.stringify(data).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      const html=fs.readFileSync(path.join(roots.site,"index.html"),"utf8").replace(/data-graph="[^"]*"/,()=> 'data-graph="'+payload+'"');
      await page.route(url+"/site/index.html",route=>route.fulfill({contentType:"text/html",body:html}));
      await page.goto(url+"/site/index.html",{waitUntil:"load"});
      await page.getByRole("button",{name:/Explore/}).click();
      const search=page.getByRole("searchbox",{name:"記事名を探す"}),chooser=page.getByRole("combobox",{name:"記事を選択"});
      await search.fill("Ａｒｔｉｃｌｅ ０");
      assert.equal(await chooser.locator("option").nth(1).getAttribute("value"),"n0");
      await search.press("Enter");
      const stage=page.locator("#knowledge-graph"),counter=stage.locator(".kg-counter"),breadcrumb=stage.locator(".kg-path");
      const choices=page.getByRole("combobox",{name:"表示中の記事から探索"});
      const next=page.getByRole("button",{name:"次のページ"}),prev=page.getByRole("button",{name:"前のページ"}),back=page.getByRole("button",{name:"直前の探索地点に戻る"});
      const collected=[];
      const collect=async(count)=>{
        await page.waitForFunction(n=>document.querySelector(".kg-counter").textContent.startsWith(n+" articles"),count);
        const ids=await choices.locator("option").evaluateAll(options=>options.map(o=>o.value).filter(Boolean));
        assert.equal(ids.length,count-1);
        collected.push(...ids);
      };
      await collect(150);assert.match(await breadcrumb.textContent(),/\(1\/3\)$/);
      await next.click();await collect(150);assert.match(await breadcrumb.textContent(),/\(2\/3\)$/);
      await next.click();await collect(12);assert.match(await breadcrumb.textContent(),/\(3\/3\)$/);
      assert.equal(new Set(collected).size,309);assert.ok(!collected.includes("n0"));assert.ok(await next.isDisabled());
      await back.click();assert.match(await breadcrumb.textContent(),/\(2\/3\)$/);assert.ok(await prev.isEnabled());
      await search.fill("no match 000000");
      assert.equal(await chooser.locator("option").count(),1);
      await search.press("Enter");assert.match(await breadcrumb.textContent(),/\(2\/3\)$/);
      assert.deepEqual(errors,[]);await context.close();
      console.log("PASS hub pagination, history and normalized exact search");
    }

    // Measure the rendered Canvas with synthetic source payloads. No pass/fail
    // latency threshold is imposed before a baseline is reviewed.
    const measurements=[];
    for(const [n,dense] of [[1000,false],[10000,false],[1000,true],[10000,true]])for(let repeat=1;repeat<=3;repeat++){
      const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
      const page=await context.newPage(),errors=[];
      page.on("pageerror",e=>errors.push(String(e)));
      const fixture=synthetic(n,dense);
      const payload=JSON.stringify(fixture).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      const html=fs.readFileSync(path.join(roots.site,"index.html"),"utf8").replace(/data-graph="[^"]*"/,()=> 'data-graph="'+payload+'"');
      await page.route(url+"/site/index.html",route=>route.fulfill({contentType:"text/html",body:html}));
      const start=performance.now();
      await page.goto(url+"/site/index.html",{waitUntil:"load"});
      await page.getByRole("button",{name:/Explore/}).click();
      await page.waitForFunction(()=>document.querySelector(".kg-counter").textContent.includes("2 clusters"));
      const initial=performance.now()-start;
      const select=page.getByRole("combobox",{name:"階層を選択"});
      const t=performance.now();
      await select.selectOption("x");
      await select.selectOption("0");
      await page.waitForFunction(()=>document.querySelector(".kg-counter").textContent.includes("150 articles"));
      const drill=performance.now()-t;
      const stage=page.locator("#knowledge-graph"),density=page.getByRole("combobox",{name:"関係線の表示密度"}),status=stage.locator(".kg-density-status");
      const autoCount=await stage.locator(".kg-counter").textContent();
      let densitySwitchMs=null;
      if(dense){
        await status.waitFor({state:"visible"});
        const [visible,total]=(await status.textContent()).match(/\d+/g).map(Number);
        assert.ok(visible<total&&visible<=450&&total>450);
        const start=performance.now();await density.selectOption("all");await status.waitFor({state:"hidden"});densitySwitchMs=performance.now()-start;
        assert.equal(await stage.locator(".kg-counter").textContent(),autoCount);
        await density.selectOption("focus");await page.waitForFunction(()=>document.querySelector(".kg-density-status").textContent.startsWith("関係線 0 /"));
        await density.selectOption("auto");await page.waitForFunction(()=>!document.querySelector(".kg-density-status").textContent.startsWith("関係線 0 /"));
        await page.screenshot({path:"build/graph-review/dense-"+n+"-auto.png"});
      }
      const search=page.getByRole("searchbox",{name:"記事名を探す"});
      const ts=performance.now();
      await search.fill("Article "+(n-1));
      await page.getByRole("combobox",{name:"記事を選択"}).selectOption("n"+(n-1));
      await page.locator("#knowledge-graph").getByRole("complementary",{name:"選択した知識",exact:true}).getByRole("heading",{level:2}).waitFor({state:"visible"});
      const lookup=performance.now()-ts;
      assert.deepEqual(errors,[]);
      measurements.push({nodes:n,edges:fixture.edges.length,shape:dense?"12 outgoing edges per node":"chain",repeat,initialMs:initial,drillMs:drill,searchMs:lookup,densitySwitchMs});
      await context.close();
    }
    const summaries=[];
    for(const [n,shape] of [[1000,"chain"],[10000,"chain"],[1000,"12 outgoing edges per node"],[10000,"12 outgoing edges per node"]]){
      const rows=measurements.filter(m=>m.nodes===n&&m.shape===shape);
      const stats={};
      for(const key of ["initialMs","drillMs","searchMs","densitySwitchMs"]){
        const samples=rows.map(m=>m[key]).filter(v=>v!==null).sort((a,b)=>a-b);
        if(samples.length)stats[key]={min:samples[0],median:samples[Math.floor(samples.length/2)],max:samples.at(-1)};
      }
      summaries.push({nodes:n,edges:rows[0].edges,shape,samples:rows.length,stats});
    }
    const benchmark={node:process.version,platform:process.platform,arch:process.arch,chrome:browser.version(),viewport:"1440x900",reducedMotion:"reduce",repeats:3,measurements,summaries};
    fs.writeFileSync("build/graph-review/semantic-zoom-benchmark.json",JSON.stringify(benchmark,null,2));
    console.log("Semantic zoom benchmark",benchmark);

    // Exercise the shared reader design on the actual rendered fixture and site.
    function luminance(rgb){
      const v=rgb.match(/\d+(?:\.\d+)?/g).slice(0,3).map(x=>Number(x)/255)
        .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
      return .2126*v[0]+.7152*v[1]+.0722*v[2];
    }
    function contrast(a,b){
      const l=[luminance(a),luminance(b)].sort((x,y)=>y-x);
      return (l[0]+.05)/(l[1]+.05);
    }
    fs.mkdirSync("build/reader-review",{recursive:true});
    for(const [label,viewport] of [["desktop",{width:1440,height:1000}],["mobile",{width:390,height:844}]]){
      const context=await browser.newContext({viewport,reducedMotion:"reduce"});
      const page=await context.newPage();
      await page.goto(url+"/fixture/knowledge/gradient-descent/index.html",{waitUntil:"load"});
      const main=page.locator("main.content");
      await main.waitFor();
      assert.ok(await page.locator("h1.title").isVisible());
      for (const table of await main.locator("table").all()) assert.ok(await table.isVisible());
      assert.ok(await main.locator("table").count() > 0);
      assert.ok(await main.locator(".math.display").first().isVisible());
      assert.ok(await main.locator("pre").first().isVisible());
      assert.ok(await main.locator(".nepobok-article-meta").isVisible());
      assert.ok(await main.locator("#refs").isVisible());
      const colors=await main.evaluate(e=>({
        body:getComputedStyle(document.body).backgroundColor,
        text:getComputedStyle(e).color,
        link:getComputedStyle(e.querySelector("p a")).color,
        code:getComputedStyle(e.querySelector("pre")).backgroundColor,
        fig:getComputedStyle(e.querySelector("img")).backgroundColor
      }));
      assert.ok(luminance(colors.body)<.1,"dark reader background");
      assert.ok(contrast(colors.text,colors.body)>=4.5,"body text contrast");
      assert.ok(contrast(colors.link,colors.body)>=4.5,"link contrast");
      assert.ok(luminance(colors.code)<.1,"dark code background");
      assert.ok(luminance(colors.fig)>.8,"diagram background preserves dark source ink");
      const noOverflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3);
      assert.ok(noOverflow,"reader fits viewport");
      await page.screenshot({path:"build/reader-review/fixture-"+label+".png",fullPage:true});
      // Quarto may emit a directory URL rather than an explicit index.html.
      // Check the actual user-visible link and normalize only the index suffix.
      const contentLink=main.getByRole("link",{name:"導関数",exact:true}).first();
      await contentLink.waitFor({state:"visible"});
      const target=new URL(await contentLink.getAttribute("href"),page.url());
      const canonical=u=>u.pathname.replace(/\/index\.html$/,"/");
      assert.equal(canonical(target),"/fixture/knowledge/derivative/");
      assert.equal(target.hash,"#definition");
      await contentLink.click();
      await page.waitForURL(u=>canonical(u)===canonical(target)&&u.hash===target.hash);
      assert.ok(await page.locator("h1.title").isVisible());
      const article="attention-transformer";
      await page.goto(url+"/site/knowledge/"+article+"/index.html",{waitUntil:"load"});
      assert.ok(await page.locator("h1.title").isVisible());
      assert.ok(await page.locator("main.content .math.display").first().isVisible());
      await page.screenshot({path:"build/reader-review/article-"+label+".png",fullPage:true});
      await page.goto(url+"/site/collections/index.html",{waitUntil:"load"});
      assert.ok(await page.locator("h1.title").isVisible());
      assert.ok(await page.locator("main.content a").first().isVisible());
      await page.screenshot({path:"build/reader-review/collections-"+label+".png"});
      await context.close();
      console.log("PASS reader "+label+": contrast, math, table, code, diagram, metadata, navigation, collections");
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
