/* SPDX-License-Identifier: GPL-3.0-or-later */
(() => {
  "use strict";
  const root = document.getElementById("knowledge-graph");
  if (!root) return;
  const data = JSON.parse(root.dataset.graph);
  const byId = new Map(data.nodes.map(n => [n.id, n]));
  const palette = ["#333399", "#a34f00", "#00796b", "#a23070", "#356b9c", "#606b28"];
  const domains = Object.keys(data.domains);
  const color = d => palette[Math.max(0, domains.indexOf(d)) % palette.length];
  const ns = "http://www.w3.org/2000/svg";
  const limit = 100;
  const el = (tag, text, parent = root) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node); return node;
  };
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS(ns, tag);
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    parent.append(n); return n;
  };
  const button = (label, fn, parent) => {
    const b = el("button", label, parent); b.type = "button";
    b.className = "btn btn-sm btn-outline-primary"; b.addEventListener("click", fn); return b;
  };
  el("h2", "知識グラフ");
  const toolbar = el("div"); toolbar.className = "d-flex flex-wrap gap-2 align-items-center mb-2";
  const filter = el("select", "", toolbar); filter.setAttribute("aria-label","分野"); filter.className="form-select form-select-sm w-auto";
  const option = (select, value, label) => {const o = el("option",label,select); o.value=value;};
  option(filter,"","すべての分野");
  for (const d of domains) if (data.nodes.some(n => n.domains.includes(d))) option(filter,d,data.domains[d]);
  const query = el("input","",toolbar); query.type="search"; query.placeholder="記事名で絞る"; query.setAttribute("aria-label","記事名で絞る"); query.className="form-control form-control-sm w-auto";
  const chooser = el("select","",toolbar); chooser.className="form-select form-select-sm"; chooser.setAttribute("aria-label","記事を選択");
  const status = el("p"); status.className="small mb-1"; status.setAttribute("aria-live","polite");
  const svg = svgEl("svg",{width:"100%",height:"100%",viewBox:"0 0 800 420","aria-hidden":"true"},root);
  Object.assign(svg.style,{height:"clamp(220px, 42vh, 420px)",display:"block",touchAction:"none",border:"1px solid var(--bs-border-color)",borderRadius:".5rem",cursor:"grab"});
  const defs=svgEl("defs",{},svg);
  for(const [id,fill] of [["reference","#788394"],["prerequisite","#333399"]]){
    const marker=svgEl("marker",{id:"kg-"+id,viewBox:"0 0 10 10",refX:10,refY:5,markerWidth:6,markerHeight:6,orient:"auto-start-reverse"},defs);
    svgEl("path",{d:"M 0 0 L 10 5 L 0 10 z",fill},marker);
  }
  const scene=svgEl("g",{},svg), edgeLayer=svgEl("g",{},scene), nodeLayer=svgEl("g",{},scene);
  const controls=el("div"); controls.className="d-flex flex-wrap gap-2 align-items-center mt-2";
  let scale=1, tx=0, ty=0, selected="", nearCenter="", page=0, shown=[], edges=[], positions=new Map(), gesture=null;
  const transform=()=>scene.setAttribute("transform", "translate("+tx+" "+ty+") scale("+scale+")");
  const zoom=(factor,x=400,y=210)=>{const next=Math.max(.45,Math.min(4,scale*factor)); tx=x-(x-tx)*next/scale; ty=y-(y-ty)*next/scale; scale=next; transform();};
  button("＋",()=>zoom(1.3),controls).setAttribute("aria-label","拡大");
  button("−",()=>zoom(1/1.3),controls).setAttribute("aria-label","縮小");
  button("表示を戻す",()=>{scale=1;tx=ty=0;transform();},controls);
  const previous=button("前の表示",()=>{page--;render();},controls);
  const next=button("次の表示",()=>{page++;render();},controls);
  const neighborhood=button("近傍のみ",()=>{nearCenter=nearCenter?"":selected;filter.value="";query.value="";page=0;render();},controls);
  const link=el("a","記事を開く",controls); link.hidden=true; link.className="btn btn-sm btn-primary";
  const legend=el("p","実線：参照 ／ 破線：前提知識（矢印は参照元→参照先）。ノードをドラッグ、背景をドラッグして移動。",root);legend.className="small mt-2 mb-1";
  const colors=el("div"); colors.className="small d-flex gap-2 flex-wrap";
  for(const d of domains) if(data.nodes.some(n=>n.domains.includes(d))){
    const s=el("span","",colors), dot=el("span","● ",s);dot.style.color=color(d);s.append(document.createTextNode(data.domains[d]));
  }
  function select(id){
    selected=id; chooser.value=id;
    link.hidden=!byId.has(id); if(!link.hidden){link.href=byId.get(id).url;link.textContent="記事を開く："+byId.get(id).title;}
    neighborhood.disabled=!id&&!nearCenter; neighborhood.setAttribute("aria-pressed",String(Boolean(nearCenter))); neighborhood.textContent=nearCenter?"近傍表示を解除":"近傍のみ";
    for(const g of nodeLayer.children) {
      const active=g.dataset.id===id;g.querySelector("circle").setAttribute("stroke-width",active?3:1);
    }
  }
  function paint(){
    for(const e of edges){
      const a=positions.get(e.source),b=positions.get(e.target),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
      const offset=e.type==="prerequisite"?3:-3, ox=-dy/len*offset,oy=dx/len*offset;
      e.line.setAttribute("x1",a.x+dx/len*10+ox);e.line.setAttribute("y1",a.y+dy/len*10+oy);
      e.line.setAttribute("x2",b.x-dx/len*12+ox);e.line.setAttribute("y2",b.y-dy/len*12+oy);
    }
    for(const g of nodeLayer.children){const p=positions.get(g.dataset.id);g.setAttribute("transform","translate("+p.x+" "+p.y+")");}
  }
  function render(){
    const q=query.value.trim().toLocaleLowerCase();
    const neighbors=new Set([nearCenter]);
    if(nearCenter) for(const e of data.edges){if(e.source===nearCenter)neighbors.add(e.target);if(e.target===nearCenter)neighbors.add(e.source);}
    const matches=data.nodes.filter(n=>(!filter.value||n.domains.includes(filter.value))&&(!q||n.title.toLocaleLowerCase().includes(q)||n.id.includes(q))&&(!nearCenter||neighbors.has(n.id)));
    page=Math.max(0,Math.min(page,Math.ceil(matches.length/limit)-1));
    shown=matches.slice(page*limit,(page+1)*limit);
    const ids=new Set(shown.map(n=>n.id));
    if(!ids.has(selected))selected="";
    chooser.replaceChildren(); option(chooser,"","記事を選択"); for(const n of shown)option(chooser,n.id,n.title);
    previous.disabled=page===0;next.disabled=(page+1)*limit>=matches.length;
    status.textContent="表示 "+shown.length+" / "+matches.length+" 件（全 "+data.nodes.length+" 件）"+(nearCenter?" ／ "+byId.get(nearCenter).title+" の近傍":"");
    nodeLayer.replaceChildren();edgeLayer.replaceChildren();positions=new Map();
    const count=shown.length;
    shown.forEach((n,i)=>{const a=i*2.3999632297,r=15*Math.sqrt(i);positions.set(n.id,{x:400+Math.cos(a)*r*1.6,y:210+Math.sin(a)*r});});
    edges=data.edges.filter(e=>ids.has(e.source)&&ids.has(e.target)).map(e=>({...e,line:svgEl("line",{stroke:e.type==="prerequisite"?"#333399":"#788394","stroke-width":1.2,"stroke-dasharray":e.type==="prerequisite"?"4 3":"none","marker-end":"url(#kg-"+e.type+")"},edgeLayer)}));
    // Bounded deterministic layout; no animation or all-corpus quadratic simulation.
    const ps=[...positions.values()], indices=new Map(shown.map((n,i)=>[n.id,i]));
    for(let step=0;step<90;step++){
      const forces=ps.map(p=>({x:(400-p.x)*.015,y:(210-p.y)*.015}));
      for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
        const dx=ps[i].x-ps[j].x,dy=ps[i].y-ps[j].y,d2=Math.max(16,dx*dx+dy*dy),f=1200/d2/Math.sqrt(d2);
        forces[i].x+=dx*f;forces[i].y+=dy*f;forces[j].x-=dx*f;forces[j].y-=dy*f;
      }
      for(const e of edges){const a=positions.get(e.source),b=positions.get(e.target),i=indices.get(e.source),j=indices.get(e.target),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=.035*(d-85)/d;forces[i].x+=dx*f;forces[i].y+=dy*f;forces[j].x-=dx*f;forces[j].y-=dy*f;}
      ps.forEach((p,i)=>{p.x=Math.max(15,Math.min(785,p.x+Math.max(-12,Math.min(12,forces[i].x))));p.y=Math.max(20,Math.min(400,p.y+Math.max(-12,Math.min(12,forces[i].y))));});
    }
    for(const n of shown){
      const g=svgEl("g",{"data-id":n.id,style:"cursor:pointer"},nodeLayer);
      svgEl("circle",{r:10,fill:color(n.domains[0]),stroke:"var(--bs-body-color)","stroke-width":1},g);
      svgEl("title",{},g).textContent=n.title;
      if(count<=35){const t=svgEl("text",{x:13,y:4,"font-size":11,fill:"var(--bs-body-color)","pointer-events":"none"},g);t.textContent=n.title.length>16?n.title.slice(0,16)+"…":n.title;}
    }
    paint();select(selected);
  }
  const reset=()=>{nearCenter="";page=0;render();};
  filter.addEventListener("change",reset);query.addEventListener("input",reset);
  chooser.addEventListener("change",()=>select(chooser.value));
  const point=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());};
  svg.addEventListener("pointerdown",e=>{if(e.button!==0||gesture)return;const p=point(e),id=e.target.closest("[data-id]")?.dataset.id;gesture={id,p,initial:p,pointer:e.pointerId,moved:false};svg.setPointerCapture(e.pointerId);});
  svg.addEventListener("pointermove",e=>{if(!gesture||gesture.pointer!==e.pointerId)return;const p=point(e),dx=p.x-gesture.p.x,dy=p.y-gesture.p.y;if(Math.hypot(p.x-gesture.initial.x,p.y-gesture.initial.y)>4)gesture.moved=true;
    if(gesture.id){const n=positions.get(gesture.id);n.x+=dx/scale;n.y+=dy/scale;paint();}else{tx+=dx;ty+=dy;transform();}gesture.p=p;});
  const end=e=>{if(!gesture||gesture.pointer!==e.pointerId)return;if(e.type==="pointerup"&&!gesture.moved&&gesture.id)select(gesture.id);gesture=null;};
  svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);svg.addEventListener("lostpointercapture",end);
  svg.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const p=point(e);zoom(e.deltaY<0?1.15:1/1.15,p.x,p.y);},{passive:false});
  svg.addEventListener("dblclick",e=>{const id=e.target.closest("[data-id]")?.dataset.id;if(id)location.href=byId.get(id).url;});
  render();root.hidden=false;
})();
