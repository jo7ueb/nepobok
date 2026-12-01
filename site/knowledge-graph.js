/* SPDX-License-Identifier: GPL-3.0-or-later */
(() => {
  "use strict";
  const root=document.getElementById("knowledge-graph");
  const hero=document.getElementById("nepobok-hero");
  const history=document.getElementById("nepobok-recent-history");
  if(!root||!hero||typeof KG3D==="undefined")return;
  const data=JSON.parse(root.dataset.graph);
  const {items,edges,groups,byId}=KG3D.layout(data);
  if(!items.length)return;
  const hierarchy=KG3D.hierarchy(data);
  let level='domain', theme='', page=0, viewItems=[], viewEdges=[], clusterLinks=[], localPositions=new Map(), edgeOffsets=new Map(), labelTargets=[], rankedEdges=[], densityMode="auto";
  const PAGE=150;
  // Preserve the blurred article-level landing scene, bounded for large sites.
  const landingItems=items.slice(0,PAGE),landingIds=new Set(landingItems.map(n=>n.id));
  const landingEdges=edges.filter(e=>landingIds.has(e.source)&&landingIds.has(e.target));
  const el=(tag,text,parent=root)=>{
    const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n;
  };
  const button=(text,fn,parent=root)=>{
    const b=el("button",text,parent);b.type="button";b.addEventListener("click",fn);return b;
  };
  const option=(s,v,t)=>{const o=el("option",t,s);o.value=v;};
  const canvas=el("canvas");canvas.className="kg-canvas";canvas.setAttribute("aria-hidden","true");canvas.tabIndex=-1;
  const ctx=canvas.getContext("2d");
  if(!ctx){canvas.remove();return;}
  const veil=el("div");veil.className="kg-veil";veil.setAttribute("aria-hidden","true");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let exploring=false,selected=null,hover=null,hoverEdge=null,edgeTargets=[],focus=false,domain="",w=1,h=1,dpr=1,drawn=[],raf=0,last=0;
  const initial=()=>({yaw:.35,pitch:-.19,zoom:1,panX:0,panY:0,center:[0,0,0]});
  let cam=initial();
  const palette=["#a5b4fc","#7dd3fc","#5eead4","#f9a8d4","#fcd34d","#c4b5fd","#86efac","#fdba74"];
  const color=n=>n.hub&&!n.cluster?"#f5f3ff":palette[(n.g??0)%palette.length];
  const incident=new Map(items.map(n=>[n.id,[]]));
  for(const e of edges){incident.get(e.source).push(e);incident.get(e.target).push(e);}
  const hud=el("section");hud.className="kg-hud";hud.hidden=true;hud.setAttribute("aria-label","知識グラフの操作");
  const top=el("div","",hud);top.className="kg-top";
  const home=button("← Home",leave,top);
  const title=el("span","Knowledge Graph",top);title.className="kg-title";
  const counter=el("span","",top);counter.className="kg-counter";
  const densityStatus=el("span","",top);densityStatus.className="kg-density-status";densityStatus.hidden=true;
  const controls=el("div","",hud);controls.className="kg-controls";
  const search=el("input","",controls);search.type="search";search.placeholder="記事名を探す";search.setAttribute("aria-label","記事名を探す");
  const chooser=el("select","",controls);chooser.setAttribute("aria-label","記事を選択");
  const filter=el("select","",controls);filter.setAttribute("aria-label","分野で絞り込む");option(filter,"","すべての分野");
  for(const [d,label] of Object.entries(data.domains))if(items.some(n=>n.domains.includes(d)))option(filter,d,label);
  const navigation=el("div","",hud);navigation.className="kg-controls";
  const back=button("← 上の階層",up,navigation);
  const trail=[];
  const previousVisit=button("↶ 探索履歴",returnVisit,navigation);previousVisit.setAttribute("aria-label","直前の探索地点に戻る");previousVisit.disabled=true;
  const path=el("span","",navigation);path.className="kg-path";path.setAttribute("aria-live","polite");
  const clusterChooser=el("select","",navigation);clusterChooser.setAttribute("aria-label","階層を選択");
  const visibleChooser=el("select","",navigation);visibleChooser.setAttribute("aria-label","表示中の記事から探索");visibleChooser.hidden=true;
  visibleChooser.addEventListener("change",()=>{const n=viewItems.find(n=>n.id===visibleChooser.value);if(n)openArticle(n);});
  const previous=button("前のページ",()=>changePage(-1),navigation);
  const next=button("次のページ",()=>changePage(1),navigation);
  function changePage(delta){remember();page+=delta;cam=initial();refreshView();}
  const relations=el("select","",navigation);relations.setAttribute("aria-label","集約関係を選択");
  const relationBox=el("aside");relationBox.className="kg-panel";relationBox.hidden=true;
  relationBox.setAttribute("aria-label","集約関係の根拠");
  let relationPage=0;
  function showRelation(){
    relationBox.replaceChildren();
    const link=clusterLinks[Number(relations.value)];
    relationBox.hidden=relations.value===""||!link||!exploring;
    updateHint();invalidate();
    if(relationBox.hidden)return;
    button("× 閉じる",()=>{relations.value="";showRelation();},relationBox);
    el("div","集約関係の根拠",relationBox).className="kg-category";
    const source=viewItems.find(n=>n.id===link.source),target=viewItems.find(n=>n.id===link.target);
    el("h2",source.title+" → "+target.title,relationBox);
    el("p",link.count+" 件の実在する関係",relationBox).className="kg-relation-total";
    el("p","同一関係は複数の所属先の組に現れることがあります。",relationBox);
    for(const e of link.relations.slice(relationPage*30,(relationPage+1)*30)){
      const row=el("p","",relationBox);
      button(byId.get(e.source).title,()=>openArticle(byId.get(e.source)),row);
      el("span",e.type==="prerequisite"?" → 前提知識 → ":" → 参照 → ",row);
      button(byId.get(e.target).title,()=>openArticle(byId.get(e.target)),row);
    }
    if(relationPage>0)button("前の関係",()=>{relationPage--;showRelation();},relationBox);
    if((relationPage+1)*30<link.count)button("次の関係",()=>{relationPage++;showRelation();},relationBox);
  }
  function openRelation(link){const i=clusterLinks.indexOf(link);if(i<0)return;relations.value=String(i);relationPage=0;hoverEdge=null;showRelation();}
  relations.addEventListener("change",()=>{relationPage=0;showRelation();});
  clusterChooser.addEventListener("change",()=>{const n=viewItems.find(n=>n.id===clusterChooser.value);if(n)drill(n);});
  const tools=el("div","",hud);tools.className="kg-tools";
  // A deliberate zoom across a threshold enters the pointed-at node or returns
  // to the parent. Ordinary zoom/pan remains available between thresholds.
  function zoom(f,target=null,semantic=true){
    cancelFlight();const proposed=cam.zoom*f;
    if(semantic&&f>1&&proposed>=1.65&&target&&viewItems.includes(target)&&(target.cluster||target!==selected)){drill(target);return true;}
    if(semantic&&f<1&&proposed<=.58&&level!=="domain"){up();return true;}
    const before=target&&viewItems.includes(target)?originFor(target):null;
    cam.zoom=Math.max(.32,Math.min(4.5,proposed));
    if(before){const after=originFor(target);cam.panX+=before.x-after.x;cam.panY+=before.y-after.y;}
    invalidate();return false;
  }
  function snapshot(){return {level,domain,theme,page,selected:selected?.id||null,focus,search:search.value,cam:{...cam,center:[...cam.center]},relation:relations.value,relationPage,relationMode,relatedPage,densityMode,compact:detailBody.hidden,positions:viewItems.map(n=>[n.id,[...scenePosition(n)]])};}
  function remember(){
    trail.push(snapshot());if(trail.length>50)trail.shift();previousVisit.disabled=false;
  }
  function returnVisit(){
    const entry=trail.pop();if(!entry)return;
    ({level,domain,theme,page,focus}=entry);selected=byId.get(entry.selected)||null;relatedPage=entry.relatedPage;relationMode=entry.relationMode;densityMode=entry.densityMode;density.value=densityMode;search.value=entry.search;cam=entry.cam;
    refreshView();
    const savedPositions=new Map(entry.positions);
    for(const n of viewItems){const p=savedPositions.get(n.id);if(p){if(n.cluster)n.p=[...p];else localPositions.set(n.id,[...p]);}}
    paintPanel();setCompact(entry.compact);
    if(entry.relation!==""&&clusterLinks[Number(entry.relation)]){relations.value=entry.relation;relationPage=entry.relationPage;showRelation();}
    previousVisit.disabled=!trail.length;transitionView(null,true);
  }
  let flight=null;
  function cancelFlight(){flight=null;}
  function finishFlight(){if(flight){cam=flight.to;flight=null;}}
  function originFor(n){return viewItems.includes(n)?KG3D.project(scenePosition(n),cam,w,h):null;}
  // Move the actual camera, rather than fading the canvas. The destination scene
  // is immediately interactive; reduced-motion and manual input can stop motion.
  function transitionView(origin=null,backward=false){
    cancelFlight();
    if(!exploring||reduced.matches)return;
    const to={...cam,center:[...cam.center]};
    const clamp=(v,max)=>Math.max(-max,Math.min(max,v));
    const from={...to,zoom:to.zoom*(backward?1.18:.78),
      panX:to.panX+(origin?clamp((origin.x-w/2)*.35,w*.12):0),
      panY:to.panY+(origin?clamp((origin.y-h/2)*.35,h*.12):0)};
    cam=from;flight={from,to,start:null};invalidate();
  }
  // Each visible article scene is laid out in its own coordinate space.
  // Keep the landing layout and article identities intact; dragging only edits the current scene.
  function scenePosition(n){return exploring&&!n.cluster?(localPositions.get(n.id)||n.p):n.p;}
  function arrangeArticles(){
    localPositions=new Map();
    const center=level==="neighborhood"?selected:null;
    if(center)localPositions.set(center.id,[0,0,0]);
    const rest=viewItems.filter(n=>n!==center);
    const radius=rest.length===1&&center?200:280;
    rest.forEach((n,i)=>{
      if(rest.length===1&&!center){localPositions.set(n.id,[0,0,0]);return;}
      if(rest.length===1){localPositions.set(n.id,[radius,0,0]);return;}
      const z=1-2*(i+.5)/rest.length,a=i*Math.PI*(3-Math.sqrt(5)),h=Math.sqrt(1-z*z);
      localPositions.set(n.id,[radius*h*Math.cos(a),radius*h*Math.sin(a),radius*z]);
    });
  }
  function up(){
    if(level==="domain")return;
    remember();
    if(level==="neighborhood"){level="articles";focus=false;relationMode="all";relatedPage=0;}
    else if(level==="articles"){level="theme";selected=null;focus=false;}
    else if(level==="theme"){level="domain";domain="";theme="";selected=null;focus=false;}
    page=level==="articles"&&selected?Math.max(0,Math.floor(hierarchy.articleIds(domain,theme).indexOf(selected.id)/PAGE)):0;
    cam=initial();refreshView();paintPanel();transitionView(null,true);
  }
  function drill(n){
    const origin=originFor(n);
    if(n.cluster)remember();
    if(level==="domain"){domain=n.key;level="theme";}
    else if(level==="theme"){theme=n.key;level="articles";}
    else {openArticle(n);return;}
    selected=null;focus=false;page=0;cam=initial();refreshView();paintPanel();transitionView(origin);
  }
  function openArticle(n,requestedDomain=null,requestedTheme=null){
    if(!n||n.cluster||level==="neighborhood"&&n===selected&&requestedDomain===null)return;
    remember();const origin=originFor(n);
    if(requestedDomain!==null&&n.domains.includes(requestedDomain)){domain=requestedDomain;theme=requestedTheme??"";}
    else if(!n.domains.includes(domain))domain=n.domains[0];
    const choices=hierarchy.clusters("theme",domain);
    if(!choices.some(c=>c.id===theme&&c.members.has(n.id)))theme=choices.find(c=>c.members.has(n.id))?.id||"";
    level="neighborhood";page=0;relationMode="all";relatedPage=0;cam=initial();select(n,true);refreshView();transitionView(origin);
  }
  function jumpTo(targetLevel){
    if(targetLevel===level)return;
    remember();level=targetLevel;page=0;selected=null;focus=false;
    if(level==="domain"){domain="";theme="";}else if(level==="theme"){theme="";}
    relationMode="all";relatedPage=0;cam=initial();refreshView();paintPanel();transitionView(null,true);
  }
  function paintPath(parts,suffix){
    path.replaceChildren();
    parts.forEach(([key,label],i)=>{
      if(i)path.append(document.createTextNode(" / "));
      if(i===parts.length-1){const current=el("span",label,path);current.setAttribute("aria-current","location");current.tabIndex=-1;}
      else{const b=button(label,()=>{jumpTo(key);path.querySelector("button, [aria-current]")?.focus();},path);b.className="kg-crumb";b.setAttribute("aria-label",label+" に戻る");}
    });
    if(suffix)path.append(document.createTextNode(suffix));path.title=path.textContent;
  }
  function refreshView(){
    cancelFlight();drawn=[];edgeTargets=[];labelTargets=[];hover=null;hoverEdge=null;canvas.style.cursor="grab";filter.value=domain;
    clusterChooser.replaceChildren();option(clusterChooser,"","階層を選択して探索");
    relations.replaceChildren();option(relations,"","集約関係の根拠を表示");
    relationBox.hidden=true;clusterLinks=[];
    const isCluster=level==="domain"||level==="theme";
    let total=0;
    if(isCluster){
      localPositions.clear();
      const clusters=hierarchy.clusters(level,domain);
      total=clusters.length;page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(total/PAGE)-1)));
      const shown=clusters.slice(page*PAGE,(page+1)*PAGE);
      viewItems=shown.map((c,i)=>{
        const z=1-2*(i+.5)/shown.length,a=i*Math.PI*(3-Math.sqrt(5)),h=Math.sqrt(1-z*z);
        return {id:c.id,key:c.id,title:c.title+" ("+c.count+")",cluster:true,count:c.count,members:c.members,p:shown.length===1?[0,0,0]:[280*h*Math.cos(a),280*h*Math.sin(a),280*z],g:page*PAGE+i,degree:0,hub:true};
      });
      clusterLinks=hierarchy.aggregate(shown);viewEdges=clusterLinks;
      const names=new Map(shown.map(c=>[c.id,c.title]));
      clusterLinks.forEach((e,i)=>option(relations,String(i),names.get(e.source)+" → "+names.get(e.target)+" / "+(e.type==="prerequisite"?"前提":"参照")+" "+e.count+"件"));
      viewItems.forEach(n=>option(clusterChooser,n.id,n.title));
    }else{
      const ids=level==="neighborhood"&&selected?[...new Set([selected.id,...relatedEdges(selected).map(e=>e.source===selected.id?e.target:e.source)])]:hierarchy.articleIds(domain,theme);
      const pinned=level==="neighborhood"&&selected;
      const pageSize=pinned?PAGE-1:PAGE;
      const candidates=pinned?ids.filter(id=>id!==selected.id):ids;
      total=candidates.length;page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(total/pageSize)-1)));
      const visible=candidates.slice(page*pageSize,(page+1)*pageSize);
      if(pinned)visible.unshift(selected.id);
      viewItems=visible.map(id=>byId.get(id)).filter(Boolean);
      arrangeArticles();
      const set=new Set(visible), seen=new Set();viewEdges=[];
      const allowed=level==="neighborhood"&&selected&&relationMode!=="all"?new Set(relatedEdges(selected)):null;
      for(const id of set)for(const e of incident.get(id)||[]){
        if(set.has(e.source)&&set.has(e.target)&&!seen.has(e)&&(!allowed||allowed.has(e))){seen.add(e);viewEdges.push(e);}
      }
    }
    edgeOffsets=new Map();const pairs=new Map();
    for(const e of viewEdges){const key=JSON.stringify([e.source,e.target].sort());if(!pairs.has(key))pairs.set(key,[]);pairs.get(key).push(e);}
    for(const list of pairs.values())list.forEach((e,i)=>edgeOffsets.set(e,(i-(list.length-1)/2)*8*(e.source<e.target?1:-1)));
    // Rank only for the optional display budget; never alter graph membership or evidence.
    // Interleave relation sources so one highly connected node cannot consume the entire budget.
    const buckets=new Map();
    for(const e of viewEdges){if(!buckets.has(e.source))buckets.set(e.source,[]);buckets.get(e.source).push(e);}
    const queues=[...buckets.values()];for(const q of queues)q.sort((a,b)=>(b.count||1)-(a.count||1)||Number(b.type==="prerequisite")-Number(a.type==="prerequisite"));
    rankedEdges=[];for(let round=0,remaining=queues;remaining.length;round++){const next=[];for(const q of remaining){rankedEdges.push(q[round]);if(q.length>round+1)next.push(q);}remaining=next;}
    const currentTheme=hierarchy.clusters("theme",domain).find(c=>c.id===theme);
    const parts=[["domain","全分野"]];
    if(level!=="domain")parts.push(["theme",data.domains[domain]||domain||"分野未分類"]);
    if(["articles","neighborhood"].includes(level))parts.push(["articles",currentTheme?.title||"記事"]);
    if(level==="neighborhood"&&selected)parts.push(["neighborhood",selected.title]);
    const pageSize=level==="neighborhood"&&selected?PAGE-1:PAGE;
    const pages=Math.max(1,Math.ceil(total/pageSize));
    paintPath(parts,pages>1?" ("+(page+1)+"/"+pages+")":"");
    back.disabled=level==="domain";clusterChooser.hidden=!isCluster;relations.hidden=!clusterLinks.length;
    previous.hidden=next.hidden=pages===1;previous.disabled=page===0;next.disabled=page+1>=pages;
    visibleChooser.hidden=isCluster;visibleChooser.replaceChildren();option(visibleChooser,"","表示中の記事から探索");
    if(!isCluster){const localDegree=new Map();for(const e of viewEdges){localDegree.set(e.source,(localDegree.get(e.source)||0)+1);localDegree.set(e.target,(localDegree.get(e.target)||0)+1);}
      for(const n of [...viewItems].sort((a,b)=>(localDegree.get(b.id)||0)-(localDegree.get(a.id)||0)||a.title.localeCompare(b.title)))if(n!==selected)option(visibleChooser,n.id,n.title+" · "+(localDegree.get(n.id)||0)+" 関係");
      visibleChooser.disabled=visibleChooser.options.length<2;
    }
    legend.textContent=isCluster?"円：記事数　線幅：関係数　破線：前提（複数所属は重複）":"実線：参照　破線：前提知識　矢印：参照元 → 参照先";
    updateHint();refreshOptions();invalidate();
  }
  button("＋",()=>zoom(1.24,hover||null),tools).setAttribute("aria-label","拡大");
  button("−",()=>zoom(1/1.24),tools).setAttribute("aria-label","縮小");
  button("画面に収める",()=>{cancelFlight();cam=initial();invalidate();},tools);
  button("↺ Reset",reset,tools);
  const density=el("select","",tools);density.className="kg-density";density.setAttribute("aria-label","関係線の表示密度");
  option(density,"auto","関係線：自動");option(density,"all","関係線：すべて");option(density,"focus","関係線：注目のみ");
  density.addEventListener("change",()=>{densityMode=density.value;hoverEdge=null;updateHint();invalidate();});
  const orbit=el("div","",tools);orbit.className="kg-orbit";
  for(const [label,dy,dp] of [["←",-.2,0],["→",.2,0],["↑",0,-.2],["↓",0,.2]]){
    button(label,()=>rotate(dy,dp),orbit).setAttribute("aria-label",label+"方向へ回転");
  }
  const hint=el("div","",hud);hint.className="kg-hint";
  hint.title="背景ドラッグ：回転　ノードドラッグ：移動　Shift＋ドラッグ：パン　ホイール／ピンチ：拡大縮小";
  const guidance={domain:"分野を選んで知識の世界へ。",theme:"テーマを選んで深掘りする。",articles:"記事を選んでつながりをたどる。",neighborhood:"関係する記事を選んで探索を続ける。"};
  function updateHint(){
    paintHoverPreview();
    if(hoverEdge){const a=viewItems.find(n=>n.id===hoverEdge.source),b=viewItems.find(n=>n.id===hoverEdge.target);hint.textContent=a.title+" → "+b.title+" · "+hoverEdge.count+"件の根拠を見る";return;}
    hint.textContent=hover?hover.title+" — "+(hover.cluster?"選択・拡大して探索":"選択・拡大して関連記事へ"):guidance[level]+"　｜　縮小で上の階層へ";
  }
  const legend=el("div","実線：参照　破線：前提知識　矢印：参照元 → 参照先",hud);legend.className="kg-legend";
  const hoverPreview=el("div","",hud);hoverPreview.className="kg-hover-preview";hoverPreview.hidden=true;hoverPreview.setAttribute("aria-hidden","true");
  function paintHoverPreview(){
    hoverPreview.hidden=!exploring||!hover||!panel.hidden||!relationBox.hidden;
    if(hoverPreview.hidden)return;
    hoverPreview.replaceChildren();
    el("div",hover.cluster?(level==="domain"?"分野":"テーマ"):"記事",hoverPreview).className="kg-category";
    el("strong",hover.title,hoverPreview);
    if(hover.cluster){
      const ids=hover.members||new Set();
      const examples=level==="domain"?hierarchy.clusters("theme",hover.key).slice(0,3).map(c=>c.title+" · "+c.count+"件"):[...ids].slice(0,3).map(id=>byId.get(id)?.title).filter(Boolean);
      if(examples.length){const list=el("ul","",hoverPreview);for(const example of examples)el("li",example,list);}
      const links=clusterLinks.filter(e=>e.source===hover.id||e.target===hover.id);
      el("p","表示中の集約関係 "+links.length+" 本",hoverPreview);
    }else if(hover.summary){el("p",hover.summary,hoverPreview);}
    el("small","クリックまたは拡大して探索",hoverPreview);
  }
  const panel=el("aside");panel.className="kg-panel";panel.hidden=true;panel.setAttribute("aria-label","選択した知識");
  const close=button("×",()=>{if(level==="neighborhood")up();select(null);},panel);close.className="kg-close";close.setAttribute("aria-label","詳細を閉じる");
  const category=el("div","",panel);category.className="kg-category";
  const name=el("h2","",panel);
  const compact=button("詳細を折りたたむ",()=>setCompact(!detailBody.hidden),panel);compact.className="kg-compact";compact.setAttribute("aria-expanded","true");
  const detailBody=el("div","",panel);detailBody.className="kg-detail-body";
  function setCompact(value){detailBody.hidden=value;compact.textContent=value?"詳細を表示":"詳細を折りたたむ";compact.setAttribute("aria-expanded",String(!value));}
  const summary=el("p","",detailBody);
  const actions=el("div","",detailBody);actions.className="kg-actions";
  const open=el("a","記事を読む ↗",actions);open.className="kg-primary";
  const focusButton=button("近傍にフォーカス",()=>{if(level==="neighborhood"){up();}else if(selected){openArticle(selected);}},actions);
  const memberships=el("div","",detailBody);memberships.className="kg-memberships";
  const relatedTitle=el("h3","",detailBody);
  const relationFilters=el("div","",detailBody);relationFilters.className="kg-relation-filters";relationFilters.setAttribute("role","group");relationFilters.setAttribute("aria-label","直接関係の絞り込み");
  const related=el("ul","",detailBody);
  let relatedPage=0,relationMode="all";
  const modes=[["all","すべて"],["prerequisite","前提知識"],["dependent","前提とする記事"],["reference","参照先"],["referenced","参照元"]];
  function matchesMode(e,n,mode){const outgoing=e.source===n.id;return mode==="all"||(mode==="prerequisite"&&outgoing&&e.type==="prerequisite")||(mode==="dependent"&&!outgoing&&e.type==="prerequisite")||(mode==="reference"&&outgoing&&e.type==="reference")||(mode==="referenced"&&!outgoing&&e.type==="reference");}
  function relatedEdges(n,mode=relationMode){return incident.get(n.id).filter(e=>matchesMode(e,n,mode));}
  const accessible=el("p","",hud);accessible.className="visually-hidden";accessible.setAttribute("aria-live","polite");
  const normalize=value=>String(value).normalize("NFKC").toLocaleLowerCase().trim();
  const searchIndex=items.map(n=>({n,title:normalize(n.title),id:normalize(n.id)}));
  let lastQuery=null,matches=[];
  function refreshOptions(){
    const q=normalize(search.value);
    if(q!==lastQuery){
      lastQuery=q;
      const terms=q.split(/\s+/).filter(Boolean);
      const score=entry=>entry.title===q?0:entry.id===q?1:entry.title.startsWith(q)?2:entry.title.includes(q)?3:4;
      matches=searchIndex.filter(entry=>terms.every(term=>entry.title.includes(term)||entry.id.includes(term)));
      if(q)matches.sort((a,b)=>score(a)-score(b));
    }
    chooser.replaceChildren();option(chooser,"","記事を選択して探索");
    for(const {n} of matches.slice(0,100))option(chooser,n.id,n.title);
    chooser.title=matches.length>100?"上位100件を表示。記事名で絞り込んでください。":matches.length+"件";
    chooser.options[0].textContent=!matches.length?"該当する記事なし":matches.length>100?"上位100件 / "+matches.length+"件":"記事を選択して探索 ("+matches.length+"件)";
    if(selected&&!q&&![...chooser.options].some(o=>o.value===selected.id))option(chooser,selected.id,selected.title);
    chooser.value=selected&&[...chooser.options].some(o=>o.value===selected.id)?selected.id:"";
  }
  search.addEventListener("input",refreshOptions);
  search.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&matches.length){e.preventDefault();openArticle(matches[0].n);}});
  chooser.addEventListener("change",()=>{if(chooser.value)openArticle(byId.get(chooser.value));});
  filter.addEventListener("change",()=>{remember();domain=filter.value;level=domain?"theme":"domain";theme="";page=0;cam=initial();select(null);refreshView();transitionView();});
  function centerOn(n){if(n){cam.center=[0,0,0];cam.panX=0;cam.panY=0;cam.zoom=1;}else cam=initial();}
  function select(n,center=false){
    if(selected!==n){relatedPage=0;relationMode="all";setCompact(false);}
    selected=n||null;hover=null;updateHint();focus=center&&!!n;
    if(n&&center)centerOn(n);
    if(!n)focus=false;
    if(n&&domain&&!n.domains.includes(domain)){domain="";filter.value="";}
    refreshOptions();paintPanel();invalidate();
  }
  function paintPanel(){
    panel.hidden=!selected||!exploring;
    paintHoverPreview();
    if(!selected)return;
    category.textContent=[selected.kind,groups[selected.g]?.title||"全体像"].filter(Boolean).join(" / ");
    name.textContent=selected.title;summary.textContent=selected.summary;open.href=selected.url;
    focusButton.textContent=focus?"全体との関係を表示":"近傍にフォーカス";focusButton.setAttribute("aria-pressed",String(focus));
    memberships.replaceChildren();
    el("h3","所属する知識領域",memberships);
    for(const d of new Set(selected.domains)){
      const row=el("div","",memberships);row.className="kg-membership-row";
      el("span",data.domains[d]||d,row);
      for(const c of hierarchy.clusters("theme",d).filter(c=>c.members.has(selected.id))){
        const b=button(c.title,()=>openArticle(selected,d,c.id),row);b.className="kg-membership";b.setAttribute("aria-pressed",String(d===domain&&c.id===theme));
        b.setAttribute("aria-label",(data.domains[d]||d)+" / "+c.title+" の文脈で探索");
      }
    }
    related.replaceChildren();relationFilters.replaceChildren();
    const all=incident.get(selected.id),list=relatedEdges(selected);
    relatedTitle.textContent="直接の関係 "+list.length+" / "+all.length+" 件";
    for(const [mode,label] of modes){
      const count=relatedEdges(selected,mode).length;
      const b=button(label+" "+count,()=>{if(relationMode===mode)return;remember();relationMode=mode;relatedPage=0;if(level==="neighborhood"){page=0;cam=initial();refreshView();}paintPanel();relationFilters.querySelector("[aria-pressed=true]")?.focus();},relationFilters);
      b.setAttribute("aria-pressed",String(relationMode===mode));b.disabled=!count&&mode!==relationMode;
    }
    if(!list.length)el("li","この種類の直接関係はありません。",related);
    for(const e of list.slice(relatedPage*30,(relatedPage+1)*30)){
      const outgoing=e.source===selected.id,n=outgoing?e.b:e.a;
      const li=el("li","",related);
      const tag=el("span",outgoing?(e.type==="prerequisite"?"→ 前提知識":"→ 参照先"):(e.type==="prerequisite"?"← この知識を前提とする":"← 参照元"),li);tag.className="kg-relation";
      const b=button(n.title,()=>openArticle(n),li);b.className="kg-related-link";
    }
    if(relatedPage>0)button("前の直接関係",()=>{relatedPage--;paintPanel();},el("li","",related));
    if((relatedPage+1)*30<list.length)button("次の直接関係",()=>{relatedPage++;paintPanel();},el("li","",related));
    accessible.textContent=selected.title+"、直接の関係 "+list.length+" 件（全 "+all.length+" 件）";
  }
  function reset(){cancelFlight();densityMode="auto";density.value=densityMode;trail.length=0;previousVisit.disabled=true;cam=initial();domain="";theme="";level="domain";page=0;filter.value="";search.value="";select(null);refreshView();}
  function rotate(y,p){cancelFlight();cam.yaw+=y;cam.pitch=Math.max(-Math.PI/2+.02,Math.min(Math.PI/2-.02,cam.pitch+p));invalidate();}
  function enter(){
    exploring=true;root.classList.add("kg-exploring");hero.hidden=true;hud.hidden=false;
    canvas.removeAttribute("aria-hidden");canvas.setAttribute("aria-label","3D知識グラフ。矢印キーで回転、＋／−で拡大縮小。ノードと関係は選択欄からも探索できます。");canvas.tabIndex=0;
    if(history){history.open=false;history.hidden=true;}
    root.setAttribute("aria-label","NEPOBOK 3D知識空間");cam=initial();refreshView();paintPanel();home.focus();invalidate();
  }
  function leave(){
    exploring=false;cancelFlight();canvas.tabIndex=-1;canvas.setAttribute("aria-hidden","true");root.classList.remove("kg-exploring");hud.hidden=true;panel.hidden=true;relationBox.hidden=true;hero.hidden=false;
    if(history)history.hidden=false;
    reset();explore.focus();invalidate();
  }
  const h1=document.createElement("h1");h1.textContent="NEPOBOK";hero.prepend(h1);
  const explore=button("Explore  →",enter,hero);explore.className="kg-explore";
  const links=[...hero.querySelectorAll("p")].find(p=>p.querySelector("a.btn"));
  const exploreActions=hero.querySelector("#nepobok-explore-actions");
  if(exploreActions)exploreActions.prepend(explore);
  else if(links)hero.insertBefore(explore,links);
  hero.classList.add("kg-hero");
  // Move the existing mission (not a duplicate) into an immersive, progressive enhancement.
  document.body.append(root);root.append(hero);if(history)root.append(history);document.body.classList.add("kg-immersive");
  for(const region of document.querySelectorAll("#quarto-content, .nav-footer"))region.inert=true;
  root.hidden=false;root.setAttribute("aria-label","NEPOBOK");
  function resize(){
    const rect=root.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);invalidate();
  }
  function invalidate(){if(!raf)raf=requestAnimationFrame(frame);}
  function frame(t){
    raf=0;
    if(flight){
      if(flight.start===null)flight.start=t;
      const progress=Math.min(1,(t-flight.start)/320),ease=1-Math.pow(1-progress,3);
      const {from,to}=flight;
      cam={...to,zoom:from.zoom+(to.zoom-from.zoom)*ease,
        panX:from.panX+(to.panX-from.panX)*ease,panY:from.panY+(to.panY-from.panY)*ease};
      if(progress===1)finishFlight();
    }
    if(!exploring&&!reduced.matches){cam.yaw+=(last?Math.min(t-last,40):0)*.000075;}
    last=t;draw();
    if((flight||(!exploring&&!reduced.matches))&&!document.hidden)invalidate();
  }
  function edgeGeometry(a,b,offset=0){
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<a.r+b.r+6)return null;
    const ux=dx/len,uy=dy/len,shift=Math.max(-Math.min(a.r,b.r)*.8,Math.min(Math.min(a.r,b.r)*.8,offset));
    const ax=Math.sqrt(Math.max(0,a.r*a.r-shift*shift)),bx=Math.sqrt(Math.max(0,b.r*b.r-shift*shift))+3;
    return {ux,uy,x1:a.x+ux*ax-uy*shift,y1:a.y+uy*ax+ux*shift,x2:b.x-ux*bx-uy*shift,y2:b.y-uy*bx+ux*shift};
  }
  function arrow(g,col,dashed,alpha,width=1){
    if(!g)return;const {ux,uy,x1,y1,x2:x,y2:y}=g;
    ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=width*(alpha>.5?1.5:.75);
    ctx.setLineDash(dashed?[4,5]:[]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x,y);ctx.stroke();
    ctx.setLineDash([]);
    if(alpha>.15){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-ux*7-uy*3,y-uy*7+ux*3);ctx.lineTo(x-ux*7+uy*3,y-uy*7-ux*3);ctx.closePath();ctx.fill();}
  }
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const near=new Set(selected?[selected.id,...incident.get(selected.id).map(e=>e.source===selected.id?e.target:e.source)]:[]);
    const active=exploring?viewItems:landingItems;
    const projections=new Map();
    const activeEdges=exploring?viewEdges:landingEdges;
    const highlighted=hover||selected;
    const chosenEdge=hoverEdge||(!relationBox.hidden?clusterLinks[Number(relations.value)]:null);
    const connected=new Set(highlighted?[highlighted.id]:chosenEdge?[chosenEdge.source,chosenEdge.target]:[]);
    if(highlighted)for(const e of activeEdges){if(e.source===highlighted.id)connected.add(e.target);if(e.target===highlighted.id)connected.add(e.source);}
    const priority=e=>e===chosenEdge||!!highlighted&&(e.source===highlighted.id||e.target===highlighted.id);
    let displayEdges=activeEdges;
    if(exploring&&densityMode!=="all"){
      const budget=Math.max(80,Math.min(450,Math.floor(w*h/3500)));
      if(densityMode==="focus")displayEdges=activeEdges.filter(priority);
      else if(activeEdges.length>budget){
        const keep=new Set(activeEdges.filter(priority));
        for(const e of rankedEdges){if(keep.size>=budget)break;keep.add(e);}
        displayEdges=[...keep];
      }
    }
    densityStatus.hidden=!exploring||displayEdges.length===activeEdges.length;
    if(!densityStatus.hidden)densityStatus.textContent="関係線 "+displayEdges.length+" / "+activeEdges.length+" 本";
    const maxCount=Math.max(1,...active.map(n=>n.count||0));
    const articleScale=Math.min(1,Math.sqrt(32/Math.max(1,active.length)));
    for(const n of active){
      const p=KG3D.project(scenePosition(n),cam,w,h);
      p.n=n;
      p.r=n.cluster?Math.max(9,Math.min(30,(12+22*Math.sqrt(n.count/maxCount))*p.scale)):
        exploring?(n===selected?Math.max(16,Math.min(24,18*p.scale)):Math.max(5,Math.min(20,(12+Math.min(6,Math.sqrt(n.degree)))*p.scale*articleScale))):
        Math.max(3.5,Math.min(12,(n.hub?10:4.6+Math.sqrt(n.degree)*.65)*p.scale));
      projections.set(n.id,p);
    }
    drawn=[...projections.values()].sort((a,b)=>a.depth-b.depth);
    edgeTargets=[];
    const offsets=exploring?edgeOffsets:null;
    for(const e of displayEdges){
      const a=projections.get(e.source),b=projections.get(e.target);if(!a||!b)continue;
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
      const geometry=edgeGeometry(a,b,offsets?.get(e)||0);
      if(exploring&&e.count&&geometry&&len>a.r+b.r+18)edgeTargets.push({e,...geometry});
      const emphasized=highlighted?(e.source===highlighted.id||e.target===highlighted.id):e===chosenEdge;
      const weight=e.count?Math.min(3,1+Math.log2(e.count)*.35):1;
      arrow(geometry,e.type==="prerequisite"?"#c4b5fd":"#8ca3bc",e.type==="prerequisite",emphasized?.95:(highlighted||chosenEdge)?.09:exploring?.42:.23,weight);
      if(e===chosenEdge&&geometry&&len>a.r+b.r+18){
        const x=(geometry.x1+geometry.x2)/2,y=(geometry.y1+geometry.y2)/2;ctx.globalAlpha=1;ctx.fillStyle="#252d50";ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#c4b5fd";ctx.lineWidth=1.5;ctx.stroke();
        ctx.fillStyle="#fff";ctx.font="600 10px system-ui, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(e.count),x,y);ctx.textAlign="left";
      }
    }
    ctx.setLineDash([]);
    for(const p of drawn){
      const n=p.n,hot=n===selected||n===hover,dim=(highlighted||chosenEdge)&&!connected.has(n.id);
      ctx.globalAlpha=hot?1:dim?.24:.9;ctx.fillStyle=color(n);
      if(hot||n.hub){ctx.shadowColor=color(n);ctx.shadowBlur=hot?20:11;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      if(exploring){
        const gradient=ctx.createRadialGradient(p.x-p.r*.25,p.y-p.r*.3,0,p.x,p.y,p.r);
        gradient.addColorStop(0,color(n));gradient.addColorStop(1,"#18233f");ctx.fillStyle=gradient;
        ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=color(n);ctx.lineWidth=1.4;ctx.stroke();
        // The inner number denotes article count only on aggregate nodes.
        if(n.cluster){
          ctx.globalAlpha=dim?.24:.95;ctx.fillStyle="#fff";ctx.font="600 "+Math.max(9,Math.min(14,p.r*.8))+"px system-ui, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
          const count=String(n.count);if(ctx.measureText(count).width<=p.r*1.7)ctx.fillText(count,p.x,p.y);
          ctx.textAlign="left";
        }
      }else{ctx.fill();ctx.shadowBlur=0;}
      if(hot){ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,p.r+4,0,Math.PI*2);ctx.stroke();}
    }
    // Keep labels readable, not scaled to illegible microtext. Prioritize the
    // selected and hovered nodes, then their neighbors and overview articles.
    const occupied=[];labelTargets=[];
    const rank=p=>(p.n===selected?2e6:p.n===hover?1e6:near.has(p.n.id)?1e4:p.n.hub?5000:0)+Math.min(p.n.degree,10000)*12+p.depth*.02;
    const candidates=[...drawn].sort((a,b)=>rank(b)-rank(a));
    const maxLabels=focus?Math.min(40,Math.max(8,Math.floor(w*h/23000))):Math.min(26,Math.max(8,Math.floor(w*h/29000)));
    for(const p of candidates){
      const hot=p.n===selected||p.n===hover;
      if(!hot&&occupied.length>=maxLabels)continue;
      if(p.x<0||p.x>w||p.y<0||p.y>h)continue;
      const text=p.n.title, font=hot?15:exploring?13:12;ctx.font=(hot?"600 ":"500 ")+font+"px system-ui, sans-serif";
      const limit=Math.min(260,w*.58),lines=[];let line="";
      for(const char of text){if(line&&ctx.measureText(line+char).width>limit){lines.push(line);line="";}line+=char;}if(line)lines.push(line);
      const tw=Math.max(...lines.map(l=>ctx.measureText(l).width))+12,th=lines.length*(font+3)+8;
      const options=[[p.x+p.r+7,p.y-th/2],[p.x-p.r-tw-7,p.y-th/2],[p.x-tw/2,p.y+p.r+7],[p.x-tw/2,p.y-p.r-th-7]].map(([x,y])=>({x:Math.max(4,Math.min(w-tw-4,x)),y:Math.max(4,Math.min(h-th-4,y)),w:tw,h:th}));
      const overlaps=r=>occupied.some(o=>r.x<o.x+o.w+4&&r.x+r.w+4>o.x&&r.y<o.y+o.h+3&&r.y+r.h+3>o.y);
      const rect=options.find(r=>!overlaps(r))||((p.n===hover||p.n===selected)&&!occupied.length?options[0]:null);if(!rect)continue;
      const {x,y}=rect;occupied.push(rect);p.label=rect;labelTargets.push(p);
      ctx.globalAlpha=hot?1:(highlighted||chosenEdge)&&!connected.has(p.n.id)?.30:.94;
      ctx.fillStyle=hot?"#252746":"#101929";ctx.fillRect(x,y,tw,th);
      if(exploring||hot){ctx.fillStyle=color(p.n);ctx.fillRect(x,y,2,th);}
      ctx.fillStyle=hot?"#fff":"#e2e8f0";ctx.textBaseline="top";
      lines.forEach((l,i)=>ctx.fillText(l,x+6,y+4+i*(font+3)));
    }
    ctx.globalAlpha=1;counter.textContent=active.length+(exploring&&(level==="domain"||level==="theme")?" clusters":" articles")+" · "+activeEdges.length+" links";
  }
  const pointers=new Map();let moved=false,prevPinch=0,dragNode=null,pinchTransition=false,hadPinch=false,wheelUntil=0,downAt=null;
  function hit(x,y){
    for(let i=labelTargets.length-1;i>=0;i--){const p=labelTargets[i],r=p.label;if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return p.n;}
    for(let i=drawn.length-1;i>=0;i--){const p=drawn[i];if(Math.hypot(p.x-x,p.y-y)<=Math.max(12,p.r+6))return p.n;}
    return null;
  }
  function hitRelation(x,y){
    let best=null,distance=9;
    for(const t of edgeTargets){const dx=t.x2-t.x1,dy=t.y2-t.y1,d2=dx*dx+dy*dy;if(!d2)continue;
      const k=Math.max(0,Math.min(1,((x-t.x1)*dx+(y-t.y1)*dy)/d2));const d=Math.hypot(x-t.x1-k*dx,y-t.y1-k*dy);
      if(d<distance){distance=d;best=t.e;}
    }return best;
  }
  function coords(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  canvas.addEventListener("pointerdown",e=>{
    if(!exploring||e.button>2)return;
    cancelFlight();
    if(!pointers.size){moved=e.button!==0||e.shiftKey;prevPinch=0;pinchTransition=false;hadPinch=false;const p=coords(e);downAt=p;dragNode=e.button===0&&!e.shiftKey?hit(p.x,p.y):null;}
    pointers.set(e.pointerId,coords(e));if(pointers.size>1){moved=true;dragNode=null;hadPinch=true;if(pointers.size===2){const [a,b]=[...pointers.values()];prevPinch=Math.hypot(a.x-b.x,a.y-b.y);}}canvas.setPointerCapture(e.pointerId);canvas.classList.add("kg-dragging");
  });
  canvas.addEventListener("pointermove",e=>{
    if(!exploring)return;
    const p=coords(e),old=pointers.get(e.pointerId);
    if(!old){const n=hit(p.x,p.y),e=n?null:hitRelation(p.x,p.y);if(n!==hover||e!==hoverEdge){hover=n;hoverEdge=e;canvas.style.cursor=n||e?"pointer":"grab";updateHint();invalidate();}return;}
    const dx=p.x-old.x,dy=p.y-old.y;pointers.set(e.pointerId,p);
    if(downAt&&Math.hypot(p.x-downAt.x,p.y-downAt.y)>4)moved=true;
    if(pointers.size===2){
      const [a,b]=[...pointers.values()],dist=Math.hypot(a.x-b.x,a.y-b.y);
      if(prevPinch&&dist>0&&!pinchTransition){const target=hit((a.x+b.x)/2,(a.y+b.y)/2);pinchTransition=zoom(dist/prevPinch,target);}
      prevPinch=dist;moved=true;
    }else if(hadPinch||!moved){return;}else if(e.shiftKey||e.buttons===2||e.buttons===4){cam.panX+=dx;cam.panY+=dy;invalidate();}
    else if(dragNode&&moved){
      const position=scenePosition(dragNode),scale=KG3D.project(position,cam,w,h).scale;
      const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
      position[0]+=(dx*cy-dy*sy*sp)/scale;
      position[1]+=dy*cp/scale;
      position[2]+=(-dx*sy-dy*cy*sp)/scale;
      invalidate();
    }else rotate(dx*.007,dy*.007);
  });
  function release(e){
    const had=pointers.has(e.pointerId);pointers.delete(e.pointerId);prevPinch=0;
    if(had&&!moved&&!pointers.size&&e.type==="pointerup"&&e.button===0){const p=coords(e);const n=hit(p.x,p.y),link=n?null:hitRelation(p.x,p.y);if(n)drill(n);else if(link)openRelation(link);else if(level!=="neighborhood")select(null);}
    if(!pointers.size){dragNode=null;canvas.classList.remove("kg-dragging");}
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,release);
  canvas.addEventListener("pointerleave",()=>{hover=null;hoverEdge=null;updateHint();invalidate();});
  canvas.addEventListener("contextmenu",e=>e.preventDefault());
  canvas.addEventListener("wheel",e=>{if(exploring){e.preventDefault();if(performance.now()<wheelUntil)return;const p=coords(e);if(zoom(Math.exp(-e.deltaY*.001),hit(p.x,p.y)))wheelUntil=performance.now()+400;}},{passive:false});
  canvas.addEventListener("dblclick",e=>{const p=coords(e),n=hit(p.x,p.y);if(n&&!n.cluster)openArticle(n);});
  root.addEventListener("keydown",e=>{
    if(!exploring||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==="Escape"){e.preventDefault();level!=="domain"?up():leave();}
    else if(e.altKey&&e.key==="ArrowLeft"){e.preventDefault();returnVisit();}
    else if(e.key==="+"||e.key==="="){e.preventDefault();zoom(1.24,hover);}
    else if(e.key==="-"){e.preventDefault();zoom(1/1.24);}
    else if(e.target===canvas&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){
      e.preventDefault();rotate(e.key==="ArrowLeft"?-.2:e.key==="ArrowRight"?.2:0,e.key==="ArrowUp"?-.2:e.key==="ArrowDown"?.2:0);
    }
  });
  new ResizeObserver(resize).observe(root);document.addEventListener("visibilitychange",invalidate);
  reduced.addEventListener?.("change",()=>{if(reduced.matches)finishFlight();invalidate();});
  refreshView();resize();
})();
