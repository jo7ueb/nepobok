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
  const el=(tag,text,parent=root)=>{
    const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n;
  };
  const button=(text,fn,parent=root)=>{
    const b=el("button",text,parent);b.type="button";b.addEventListener("click",fn);return b;
  };
  const option=(s,v,t)=>{const o=el("option",t,s);o.value=v;};
  const canvas=el("canvas");canvas.className="kg-canvas";canvas.setAttribute("aria-hidden","true");
  const ctx=canvas.getContext("2d");
  if(!ctx){canvas.remove();return;}
  const veil=el("div");veil.className="kg-veil";veil.setAttribute("aria-hidden","true");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let exploring=false,selected=null,hover=null,focus=false,domain="",w=1,h=1,dpr=1,drawn=[],raf=0,last=0;
  const initial=()=>({yaw:.35,pitch:-.19,zoom:1,panX:0,panY:0,center:[0,0,0]});
  let cam=initial();
  const palette=["#a5b4fc","#7dd3fc","#5eead4","#f9a8d4","#fcd34d","#c4b5fd","#86efac","#fdba74"];
  const color=n=>n.hub?"#f5f3ff":palette[(n.g??0)%palette.length];
  const incident=new Map(items.map(n=>[n.id,[]]));
  for(const e of edges){incident.get(e.source).push(e);incident.get(e.target).push(e);}
  const hud=el("section");hud.className="kg-hud";hud.hidden=true;hud.setAttribute("aria-label","知識グラフの操作");
  const top=el("div","",hud);top.className="kg-top";
  const home=button("← Home",leave,top);
  const title=el("span","Knowledge Graph",top);title.className="kg-title";
  const counter=el("span","",top);counter.className="kg-counter";
  const controls=el("div","",hud);controls.className="kg-controls";
  const search=el("input","",controls);search.type="search";search.placeholder="記事名を探す";search.setAttribute("aria-label","記事名を探す");
  const chooser=el("select","",controls);chooser.setAttribute("aria-label","記事を選択");
  const filter=el("select","",controls);filter.setAttribute("aria-label","分野で絞り込む");option(filter,"","すべての分野");
  for(const [d,label] of Object.entries(data.domains))if(items.some(n=>n.domains.includes(d)))option(filter,d,label);
  const tools=el("div","",hud);tools.className="kg-tools";
  function zoom(f){cam.zoom=Math.max(.32,Math.min(4.5,cam.zoom*f));invalidate();}
  button("＋",()=>zoom(1.24),tools).setAttribute("aria-label","拡大");
  button("−",()=>zoom(1/1.24),tools).setAttribute("aria-label","縮小");
  button("↺ Reset",reset,tools);
  const orbit=el("div","",tools);orbit.className="kg-orbit";
  for(const [label,dy,dp] of [["←",-.2,0],["→",.2,0],["↑",0,-.2],["↓",0,.2]]){
    button(label,()=>rotate(dy,dp),orbit).setAttribute("aria-label",label+"方向へ回転");
  }
  const hint=el("div","背景ドラッグ：回転　ノードドラッグ：移動　Shift＋ドラッグ：パン　ホイール／ピンチ：拡大縮小",hud);hint.className="kg-hint";
  const legend=el("div","実線：参照　破線：前提知識　矢印：参照元 → 参照先",hud);legend.className="kg-legend";
  const panel=el("aside");panel.className="kg-panel";panel.hidden=true;panel.setAttribute("aria-label","選択した知識");
  const close=button("×",()=>select(null),panel);close.className="kg-close";close.setAttribute("aria-label","詳細を閉じる");
  const category=el("div","",panel);category.className="kg-category";
  const name=el("h2","",panel);
  const summary=el("p","",panel);
  const actions=el("div","",panel);actions.className="kg-actions";
  const open=el("a","記事を読む ↗",actions);open.className="kg-primary";
  const focusButton=button("近傍にフォーカス",()=>{focus=!focus;centerOn(selected);paintPanel();invalidate();},actions);
  const relatedTitle=el("h3","",panel);
  const related=el("ul","",panel);
  const accessible=el("p","",hud);accessible.className="visually-hidden";accessible.setAttribute("aria-live","polite");
  function refreshOptions(){
    const q=search.value.trim().toLocaleLowerCase();
    chooser.replaceChildren();option(chooser,"","記事を選択して探索");
    for(const n of items.filter(n=>(!domain||n.domains.includes(domain))&&(!q||n.title.toLocaleLowerCase().includes(q)||n.id.includes(q))))option(chooser,n.id,n.title);
    chooser.value=selected?.id||"";
  }
  search.addEventListener("input",refreshOptions);
  search.addEventListener("keydown",e=>{if(e.key==="Enter"&&chooser.options.length>1){select(byId.get(chooser.options[1].value),true);}});
  chooser.addEventListener("change",()=>{if(chooser.value)select(byId.get(chooser.value),true);});
  filter.addEventListener("change",()=>{domain=filter.value;cam=initial();select(null);refreshOptions();invalidate();});
  function centerOn(n){if(n){cam.center=[...n.p];cam.panX=0;cam.panY=0;cam.zoom=1.65;}else cam=initial();}
  function select(n,center=false){
    selected=n||null;hover=null;focus=center&&!!n;
    if(n&&center)centerOn(n);
    if(!n)focus=false;
    if(n&&domain&&!n.domains.includes(domain)){domain="";filter.value="";}
    refreshOptions();paintPanel();invalidate();
  }
  function paintPanel(){
    panel.hidden=!selected||!exploring;
    if(!selected)return;
    category.textContent=[selected.kind,groups[selected.g]?.title||"全体像"].filter(Boolean).join(" / ");
    name.textContent=selected.title;summary.textContent=selected.summary;open.href=selected.url;
    focusButton.textContent=focus?"全体との関係を表示":"近傍にフォーカス";focusButton.setAttribute("aria-pressed",String(focus));
    related.replaceChildren();
    const list=incident.get(selected.id);
    relatedTitle.textContent="直接の関係 "+list.length+" 件";
    for(const e of list){
      const outgoing=e.source===selected.id,n=outgoing?e.b:e.a;
      const li=el("li","",related);
      const tag=el("span",(outgoing?"→ ":"← ")+(e.type==="prerequisite"?"前提知識":"参照"),li);tag.className="kg-relation";
      const b=button(n.title,()=>select(n,true),li);b.className="kg-related-link";
    }
    accessible.textContent=selected.title+"、直接の関係 "+list.length+" 件";
  }
  function reset(){cam=initial();domain="";filter.value="";search.value="";select(null);invalidate();}
  function rotate(y,p){cam.yaw+=y;cam.pitch=Math.max(-Math.PI/2+.02,Math.min(Math.PI/2-.02,cam.pitch+p));invalidate();}
  function enter(){
    exploring=true;root.classList.add("kg-exploring");hero.hidden=true;hud.hidden=false;
    if(history){history.open=false;history.hidden=true;}
    root.setAttribute("aria-label","NEPOBOK 3D知識空間");cam=initial();paintPanel();home.focus();invalidate();
  }
  function leave(){
    exploring=false;root.classList.remove("kg-exploring");hud.hidden=true;panel.hidden=true;hero.hidden=false;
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
    if(!exploring&&!reduced.matches){cam.yaw+=(last?Math.min(t-last,40):0)*.000075;}
    last=t;draw();
    if(!exploring&&!reduced.matches&&!document.hidden)invalidate();
  }
  function arrow(a,b,col,dashed,alpha){
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<a.r+b.r+6)return;
    const ux=dx/len,uy=dy/len,x=b.x-ux*(b.r+3),y=b.y-uy*(b.r+3);
    ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=alpha>.5?1.5:.75;
    ctx.setLineDash(dashed?[4,5]:[]);ctx.beginPath();ctx.moveTo(a.x+ux*a.r,a.y+uy*a.r);ctx.lineTo(x,y);ctx.stroke();
    ctx.setLineDash([]);
    if(alpha>.15){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-ux*7-uy*3,y-uy*7+ux*3);ctx.lineTo(x-ux*7+uy*3,y-uy*7-ux*3);ctx.closePath();ctx.fill();}
  }
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const near=new Set(selected?[selected.id,...incident.get(selected.id).map(e=>e.source===selected.id?e.target:e.source)]:[]);
    const active=items.filter(n=>(!domain||n.domains.includes(domain))&&(!focus||near.has(n.id)));
    const projections=new Map();
    for(const n of active){
      const p=KG3D.project(n.p,cam,w,h);
      p.n=n;p.r=Math.max(3.5,Math.min(12,(n.hub?10:4.6+Math.sqrt(n.degree)*.65)*p.scale));projections.set(n.id,p);
    }
    drawn=[...projections.values()].sort((a,b)=>a.depth-b.depth);
    for(const e of edges){
      const a=projections.get(e.source),b=projections.get(e.target);if(!a||!b)continue;
      const emphasized=selected&&(e.source===selected.id||e.target===selected.id);
      arrow(a,b,e.type==="prerequisite"?"#c4b5fd":"#8ca3bc",e.type==="prerequisite",emphasized?.9:selected?.10:.23);
    }
    ctx.setLineDash([]);
    for(const p of drawn){
      const n=p.n,hot=n===selected||n===hover,dim=selected&&!near.has(n.id);
      ctx.globalAlpha=hot?1:dim?.24:.9;ctx.fillStyle=color(n);
      if(hot||n.hub){ctx.shadowColor=color(n);ctx.shadowBlur=hot?20:11;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      if(hot){ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,p.r+4,0,Math.PI*2);ctx.stroke();}
    }
    // Keep labels readable, not scaled to illegible microtext. Prioritize the
    // selected and hovered nodes, then their neighbors and overview articles.
    const occupied=[];
    const rank=p=>(p.n===hover?1e6:p.n===selected?9e5:near.has(p.n.id)?1e4:p.n.hub?5000:0)+p.n.degree*12+p.depth*.02;
    const candidates=[...drawn].sort((a,b)=>rank(b)-rank(a));
    const maxLabels=focus?40:Math.min(26,Math.max(8,Math.floor(w*h/29000)));
    for(const p of candidates){
      const hot=p.n===selected||p.n===hover;
      if(!hot&&occupied.length>=maxLabels)continue;
      if(p.x<0||p.x>w||p.y<0||p.y>h)continue;
      const text=p.n.title, font=hot?15:12;ctx.font=(hot?"600 ":"500 ")+font+"px system-ui, sans-serif";
      const limit=Math.min(260,w*.58),lines=[];let line="";
      for(const char of text){if(line&&ctx.measureText(line+char).width>limit){lines.push(line);line="";}line+=char;}if(line)lines.push(line);
      const tw=Math.max(...lines.map(l=>ctx.measureText(l).width))+12,th=lines.length*(font+3)+8;
      const x=Math.max(4,Math.min(w-tw-4,p.x+p.r+7)),y=Math.max(4,Math.min(h-th-4,p.y-th/2));
      const rect={x,y,w:tw,h:th};
      if(!hot&&occupied.some(o=>x<o.x+o.w+4&&x+tw+4>o.x&&y<o.y+o.h+3&&y+th+3>o.y))continue;
      occupied.push(rect);p.label=rect;
      ctx.globalAlpha=hot?1:selected&&!near.has(p.n.id)?.27:.90;
      ctx.fillStyle=hot?"#252746":"#101929";ctx.fillRect(x,y,tw,th);
      ctx.fillStyle=hot?"#fff":"#e2e8f0";ctx.textBaseline="top";
      lines.forEach((l,i)=>ctx.fillText(l,x+6,y+4+i*(font+3)));
    }
    ctx.globalAlpha=1;counter.textContent=active.length+" articles · "+edges.filter(e=>projections.has(e.source)&&projections.has(e.target)).length+" links";
  }
  const pointers=new Map();let moved=false,prevPinch=0,dragNode=null;
  function hit(x,y){
    for(const p of [...drawn].reverse()){
      if(p.label&&x>=p.label.x&&x<=p.label.x+p.label.w&&y>=p.label.y&&y<=p.label.y+p.label.h)return p.n;
      if(Math.hypot(p.x-x,p.y-y)<=Math.max(12,p.r+6))return p.n;
    }return null;
  }
  function coords(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
  canvas.addEventListener("pointerdown",e=>{
    if(!exploring||e.button>2)return;
    if(!pointers.size){moved=false;prevPinch=0;const p=coords(e);dragNode=e.button===0&&!e.shiftKey?hit(p.x,p.y):null;}
    pointers.set(e.pointerId,coords(e));canvas.setPointerCapture(e.pointerId);canvas.classList.add("kg-dragging");
  });
  canvas.addEventListener("pointermove",e=>{
    if(!exploring)return;
    const p=coords(e),old=pointers.get(e.pointerId);
    if(!old){const n=hit(p.x,p.y);if(n!==hover){hover=n;canvas.style.cursor=n?"pointer":"grab";invalidate();}return;}
    const dx=p.x-old.x,dy=p.y-old.y;pointers.set(e.pointerId,p);
    if(Math.hypot(dx,dy)>1)moved=true;
    if(pointers.size===2){
      const [a,b]=[...pointers.values()],dist=Math.hypot(a.x-b.x,a.y-b.y);
      if(prevPinch&&dist>0)zoom(dist/prevPinch);prevPinch=dist;moved=true;
    }else if(e.shiftKey||e.buttons===2||e.buttons===4){cam.panX+=dx;cam.panY+=dy;invalidate();}
    else if(dragNode&&moved){
      const scale=KG3D.project(dragNode.p,cam,w,h).scale;
      const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
      dragNode.p[0]+=(dx*cy-dy*sy*sp)/scale;
      dragNode.p[1]+=dy*cp/scale;
      dragNode.p[2]+=(-dx*sy-dy*cy*sp)/scale;
      invalidate();
    }else rotate(dx*.007,dy*.007);
  });
  function release(e){
    const had=pointers.has(e.pointerId);pointers.delete(e.pointerId);prevPinch=0;
    if(had&&!moved&&!pointers.size&&e.type==="pointerup"){const p=coords(e);select(hit(p.x,p.y));}
    if(!pointers.size){dragNode=null;canvas.classList.remove("kg-dragging");}
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,release);
  canvas.addEventListener("pointerleave",()=>{hover=null;invalidate();});
  canvas.addEventListener("contextmenu",e=>e.preventDefault());
  canvas.addEventListener("wheel",e=>{if(exploring){e.preventDefault();zoom(Math.exp(-e.deltaY*.001));}},{passive:false});
  canvas.addEventListener("dblclick",e=>{const p=coords(e),n=hit(p.x,p.y);if(n)select(n,true);});
  root.addEventListener("keydown",e=>{
    if(!exploring||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==="Escape"){e.preventDefault();selected?select(null):leave();}
  });
  new ResizeObserver(resize).observe(root);document.addEventListener("visibilitychange",invalidate);
  reduced.addEventListener?.("change",invalidate);
  refreshOptions();resize();
})();
