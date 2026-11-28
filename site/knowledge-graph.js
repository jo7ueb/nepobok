/* SPDX-License-Identifier: GPL-3.0-or-later */
(() => {
  "use strict";
  const root = document.getElementById("knowledge-graph");
  if (!root) return;
  const data = JSON.parse(root.dataset.graph);
  const byId = new Map(data.nodes.map(n => [n.id, n]));
  const incident = new Map(data.nodes.map(n => [n.id, []]));
  for (const e of data.edges) {
    incident.get(e.source).push(e);
    incident.get(e.target).push(e);
  }
  const groups = data.groups || [];
  const overviews = data.overviews || [];
  const primaryGroup = new Map();
  groups.forEach((g,i) => g.members.forEach(id => {
    if (!primaryGroup.has(id)) primaryGroup.set(id,i);
  }));
  const otherGroups = new Map();
  for (const n of data.nodes) {
    if (primaryGroup.has(n.id) || overviews.includes(n.id)) continue;
    const d = n.domains[0] || "";
    if (!otherGroups.has(d)) otherGroups.set(d, []);
    otherGroups.get(d).push(n.id);
  }
  const sections = [
    ...(overviews.length ? [{title:"全体像",members:overviews}] : []),
    ...groups.map((g,i) => ({title:g.title,members:g.members.filter(id=>primaryGroup.get(id)===i && !overviews.includes(id))})),
    ...[...otherGroups].map(([d,members])=>({title:data.domains[d]||"その他の知識",members}))
  ].filter(g=>g.members.length);
  const ns = "http://www.w3.org/2000/svg";
  const el = (tag, text, parent = root) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node); return node;
  };
  const s = (tag, attrs, parent) => {
    const n = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
    parent.append(n); return n;
  };
  const button = (label, fn, parent) => {
    const b=el("button",label,parent); b.type="button";
    b.className="btn btn-sm btn-outline-primary"; b.addEventListener("click",fn); return b;
  };
  const option = (select,value,label) => {const o=el("option",label,select);o.value=value;};
  const colors={reference:"#64748b",prerequisite:"#333399"};
  const relation={reference:"参照",prerequisite:"前提知識"};
  const measure=document.createElement("canvas").getContext("2d");
  const W=224, H=104, GAP=18;
  function wrap(text,width,font="600 14px sans-serif"){
    measure.font=font;
    const lines=[]; let line="";
    // Break at word boundaries where possible, but allow Japanese and long identifiers.
    const chunks=String(text).match(/[A-Za-z0-9_-]+|[^A-Za-z0-9_-]/gu)||[];
    for(const chunk of chunks){
      if(line && measure.measureText(line+chunk).width>width){lines.push(line.trim());line="";}
      if(measure.measureText(chunk).width>width){
        for(const ch of chunk){if(line&&measure.measureText(line+ch).width>width){lines.push(line.trim());line="";}line+=ch;}
      }else line+=chunk;
    }
    if(line)lines.push(line.trim());
    return lines;
  }
  el("h2","知識グラフ");
  const intro=el("p","知識のつながりをたどる。記事を選ぶと関係が強調され、そこからさらに探索できます。");
  intro.className="small mb-2";
  const bar=el("div");bar.className="d-flex flex-wrap align-items-center gap-2 mb-2";
  let mode="overview", focusId="", selected=overviews[0]||"", scope="", history=[];
  const modes=new Map();
  modes.set("overview",button("全体の入口",()=>switchMode("overview"),bar));
  modes.set("all",button("全記事",()=>switchMode("all"),bar));
  modes.set("focus",button("関連をたどる",()=>follow(selected),bar));
  const back=button("← 戻る",()=>{if(history.length){const old=history.pop();mode=old.mode;focusId=old.focusId;selected=old.selected;scope=old.scope;render();}},bar);
  const filter=el("select","",bar);filter.className="form-select form-select-sm w-auto";filter.setAttribute("aria-label","表示する分野");
  option(filter,"","すべての分野");
  for(const [id,title] of Object.entries(data.domains))if(data.nodes.some(n=>n.domains.includes(id)))option(filter,id,title);
  const search=el("input","",bar);search.type="search";search.placeholder="記事名を探す";search.className="form-control form-control-sm w-auto";search.setAttribute("aria-label","記事名を探す");
  const chooser=el("select","",bar);chooser.className="form-select form-select-sm";chooser.setAttribute("aria-label","探索する記事");
  const status=el("p");status.className="small mb-2";status.setAttribute("aria-live","polite");
  const svg=s("svg",{width:"100%",role:"img","aria-label":"記事間の参照・前提知識グラフ。記事選択リストでも探索できます。"},root);
  Object.assign(svg.style,{height:"clamp(320px, 53vh, 460px)",display:"block",touchAction:"none",border:"1px solid var(--bs-border-color)",borderRadius:".5rem",background:"var(--bs-tertiary-bg)",cursor:"grab",overflow:"hidden"});
  const defs=s("defs",{},svg);
  for(const [id,fill] of Object.entries(colors)){
    const marker=s("marker",{id:"kg-"+id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:6,markerHeight:6,orient:"auto"},defs);
    s("path",{d:"M 0 0 L 10 5 L 0 10 z",fill},marker);
  }
  const scene=s("g",{},svg), boxes=s("g",{},scene), edges=s("g",{},scene), cards=s("g",{},scene);
  const tools=el("div");tools.className="d-flex flex-wrap gap-2 align-items-center mt-2";
  const zoomIn=button("＋",()=>zoom(1.25),tools);zoomIn.setAttribute("aria-label","拡大");
  const zoomOut=button("−",()=>zoom(.8),tools);zoomOut.setAttribute("aria-label","縮小");
  button("全体を収める",()=>fit(true),tools);
  button("読みやすい倍率",()=>fit(false),tools);
  for(const [dx,dy,label] of [[140,0,"←"],[-140,0,"→"],[0,140,"↑"],[0,-140,"↓"]])button(label,()=>{tx+=dx;ty+=dy;apply();},tools).setAttribute("aria-label","表示を"+label+"へ移動");
  const legend=el("p","実線：参照　破線：前提知識　矢印：参照する記事 → 参照される記事。記事カードをドラッグして移動、背景ドラッグでパン、Ctrl＋ホイール・±で拡大縮小。");
  legend.className="small text-body-secondary mt-2 mb-2";
  const details=el("div");details.className="border rounded p-2 mb-2";
  const heading=el("div","",details);heading.className="fw-semibold";
  const summary=el("p","",details);summary.className="small mb-2";
  const actions=el("div","",details);actions.className="d-flex flex-wrap gap-2 align-items-center";
  const open=el("a","記事を読む",actions);open.className="btn btn-sm btn-primary";
  const explore=button("この知識の関係をたどる",()=>follow(selected),actions);
  const relations=el("details","",details);
  const relationsTitle=el("summary","接続している記事",relations);relationsTitle.className="small mt-2";
  const relationList=el("ul","",relations);relationList.className="small mb-0";
  Object.assign(relationList.style,{maxHeight:"12rem",overflowY:"auto"});
  let positions=new Map(), nodeEls=new Map(), edgeEls=[], shown=[], width=800,height=400,scale=1,tx=0,ty=0,worldW=800,worldH=400,gesture=null;
  function apply(){scene.setAttribute("transform","translate("+tx+" "+ty+") scale("+scale+")");}
  function size(){const rect=svg.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);svg.setAttribute("viewBox","0 0 "+width+" "+height);}
  function fit(all){
    size();
    const fitted=Math.min((width-24)/worldW,(height-24)/worldH,1);
    scale=all?Math.max(.03,fitted):Math.max(.85,Math.min(1,fitted));
    tx=Math.max(12,(width-worldW*scale)/2);ty=Math.max(12,(height-worldH*scale)/2);
    if(all){tx=(width-worldW*scale)/2;ty=(height-worldH*scale)/2;}
    if(!all&&mode==="overview"&&positions.has(selected)&&overviews.includes(selected)){
      const p=positions.get(selected);tx=width/2-(p.x+W/2)*scale;
    }
    if(!all&&mode==="focus"&&positions.has(focusId)){
      const p=positions.get(focusId);tx=width/2-(p.x+W/2)*scale;ty=Math.min(12,height/2-(p.y+p.h/2)*scale);
    }
    apply();
  }
  function zoom(factor,x=width/2,y=height/2){const next=Math.max(.03,Math.min(3,scale*factor));tx=x-(x-tx)*next/scale;ty=y-(y-ty)*next/scale;scale=next;apply();}
  function remember(){history.push({mode,focusId,selected,scope});}
  function switchMode(next){if(next===mode)return;remember();mode=next;focusId="";scope=filter.value;render();}
  function follow(id){if(!byId.has(id))return;remember();mode="focus";focusId=id;selected=id;scope="";render();}
  function titleLines(id){return wrap(byId.get(id).title,W-28);}
  function place(id,x,y,caption=""){
    const lines=titleLines(id),h=Math.max(H,34+lines.length*18+(caption?16:0));
    positions.set(id,{x,y,h,lines,caption});return h;
  }
  function groupBox(x,y,w,h,title){
    s("rect",{x,y,width:w,height:h,rx:9,fill:"var(--bs-body-bg)",stroke:"var(--bs-border-color)"},boxes);
    wrap(title,w-24,"600 13px sans-serif").forEach((line,i)=>{
      const t=s("text",{x:x+12,y:y+19+i*16,"font-size":13,"font-weight":600,fill:"var(--bs-secondary-color)"},boxes);t.textContent=line;
    });
  }
  function groupLayout(){
    const eligible=id=>byId.has(id)&&(!scope||byId.get(id).domains.includes(scope));
    const groupsToShow=sections.map(g=>({...g,members:g.members.filter(eligible)})).filter(g=>g.members.length);
    // Every group remains represented; overview cards are actual articles, not synthetic nodes.
    const cols=Math.max(1,Math.min(3,Math.floor((width-24)/(W+GAP+22))));
    const colW=W+22, cell=colW+GAP;
    let y=0;
    if(mode==="overview"&&groupsToShow[0]?.title==="全体像"){
      const g=groupsToShow.shift(), hub=g.members[0], x=(cols-1)*cell/2;
      const h=place(hub,x+11,32,"全体の入口");groupBox(x,0,colW,h+44,g.title);y=h+64;
      // Additional collection overviews must also remain reachable.
      if(g.members.length>1)groupsToShow.unshift({title:"その他の全体像",members:g.members.slice(1)});
    }
    for(let i=0;i<groupsToShow.length;i+=cols){
      let rowH=0;
      groupsToShow.slice(i,i+cols).forEach((g,j)=>{
        const x=j*cell, titleHeight=wrap(g.title,colW-24,"600 13px sans-serif").length*16+12;
        let dy=y+titleHeight+6;
        const members=mode==="overview"?g.members.slice(0,1):g.members;
        for(const id of members){dy+=place(id,x+11,dy,mode==="overview"&&g.members.length>1?"テーマ内 "+g.members.length+" 記事":"")+10;}
        const h=dy-y+2;groupBox(x,y,colW,h,g.title);rowH=Math.max(rowH,h);
      });
      y+=rowH+GAP;
    }
    worldW=Math.max(colW,cols*cell-GAP);worldH=Math.max(100,y-GAP);
  }
  function focusLayout(){
    const incoming=[],outgoing=[],both=[];
    const ids=new Set(incident.get(focusId).map(e=>e.source===focusId?e.target:e.source));
    const ordered=[...ids].sort((a,b)=>byId.get(a).title.localeCompare(byId.get(b).title,"ja"));
    for(const id of ordered){
      const es=incident.get(focusId).filter(e=>e.source===id||e.target===id);
      const from=es.some(e=>e.source===id),to=es.some(e=>e.target===id);
      (from&&to?both:from?incoming:outgoing).push(id);
    }
    const columns=[{title:"この知識を参照する記事",ids:incoming},
      {title:"探索中の知識 / 双方向の関係",ids:[focusId,...both]},
      {title:"この知識が参照する記事",ids:outgoing}];
    const colW=W+24, cell=colW+66;
    if(width<560){
      let y=0;
      for(const col of [columns[1],columns[0],columns[2]]){
        let dy=y+46;
        for(const id of col.ids){
          const es=incident.get(focusId).filter(e=>e.source===id||e.target===id);
          const caption=id===focusId?"探索の中心":[...new Set(es.map(e=>relation[e.type]))].join(" / ");
          dy+=place(id,12,dy,caption)+12;
        }
        const h=Math.max(84,dy-y);groupBox(0,y,colW,h,col.title);y+=h+GAP;
      }
      worldW=colW+56;worldH=y-GAP;return;
    }
    let maxH=0;
    columns.forEach((col,i)=>{
      const x=i*cell;let y=46;
      for(const id of col.ids){
        const es=incident.get(focusId).filter(e=>e.source===id||e.target===id);
        const caption=id===focusId?"探索の中心":[...new Set(es.map(e=>relation[e.type]))].join(" / ");
        y+=place(id,x+12,y,caption)+12;
      }
      const h=Math.max(112,y);groupBox(x,0,colW,h,col.title);maxH=Math.max(maxH,h);
    });
    worldW=cell*2+colW;worldH=maxH;
  }
  function edgePath(e){
    const a=positions.get(e.source),b=positions.get(e.target);
    if(!a||!b)return;
    const dx=b.x-a.x,dy=b.y-a.y;
    const sameCol=Math.abs(dx)<W/2;
    let x1,y1,x2,y2,path;
    const offset=e.type==="prerequisite"?5:-5;
    if(mode==="overview"&&overviews.includes(e.source)&&dy>0){
      x1=a.x+W/2+offset;y1=a.y+a.h;x2=b.x+W/2+offset;y2=b.y;
      const mid=(y1+y2)/2;
      path="M "+x1+" "+y1+" C "+x1+" "+mid+" "+x2+" "+mid+" "+x2+" "+y2;
    }else if(sameCol){
      const side=dy>0?1:-1;
      x1=a.x+(side>0?W:0);x2=b.x+(side>0?W:0);
      y1=a.y+a.h/2+offset;y2=b.y+b.h/2+offset;
      const bend=x1+side*(22+Math.min(100,Math.abs(dy)*.09));
      path="M "+x1+" "+y1+" C "+bend+" "+y1+" "+bend+" "+y2+" "+x2+" "+y2;
    }else{
      x1=a.x+(dx>0?W:0);x2=b.x+(dx>0?0:W);
      y1=a.y+a.h/2+offset;y2=b.y+b.h/2+offset;
      const mid=(x1+x2)/2;
      path="M "+x1+" "+y1+" C "+mid+" "+y1+" "+mid+" "+y2+" "+x2+" "+y2;
    }
    return path;
  }
  function drawEdge(e){
    const path=edgePath(e);if(!path)return;
    const p=s("path",{d:path,fill:"none",stroke:colors[e.type],"stroke-width":1.4,"stroke-dasharray":e.type==="prerequisite"?"5 3":"none","marker-end":"url(#kg-"+e.type+")"},edges);
    s("title",{},p).textContent=byId.get(e.source).title+" → "+byId.get(e.target).title+"（"+relation[e.type]+"）";
    edgeEls.push({e,p});
  }
  function drawCard(id,p){
    const n=byId.get(id),g=s("g",{"data-id":id,transform:"translate("+p.x+" "+p.y+")",style:"cursor:pointer"},cards);
    const rect=s("rect",{width:W,height:p.h,rx:7,fill:"var(--bs-body-bg)",stroke:"var(--bs-border-color)","stroke-width":1.5},g);
    const type=s("text",{x:12,y:19,"font-size":11,fill:"var(--bs-secondary-color)","pointer-events":"none"},g);type.textContent=n.kind;
    p.lines.forEach((line,i)=>{const t=s("text",{x:12,y:39+i*18,"font-size":14,"font-weight":600,fill:"var(--bs-body-color)","pointer-events":"none"},g);t.textContent=line;});
    if(p.caption){const t=s("text",{x:12,y:p.h-10,"font-size":11,fill:"var(--bs-secondary-color)","pointer-events":"none"},g);t.textContent=p.caption;}
    s("title",{},g).textContent=n.title+" — "+n.summary;
    nodeEls.set(id,{g,rect});
  }
  function paintSelection(){
    const neighbors=new Set((incident.get(selected)||[]).map(e=>e.source===selected?e.target:e.source));
    for(const [id,{g,rect}] of nodeEls){
      const active=id===selected;
      rect.setAttribute("stroke",active?"#333399":neighbors.has(id)?"#64748b":"var(--bs-border-color)");
      rect.setAttribute("stroke-width",active?3:neighbors.has(id)?1.8:1);
      g.setAttribute("opacity","1");
    }
    for(const {e,p} of edgeEls){
      const active=e.source===selected||e.target===selected;
      p.setAttribute("opacity",active?"0.95":selected?"0.17":"0.55");
      p.setAttribute("stroke-width",active?2.2:1.2);
      if(active)edges.append(p);
    }
    const n=byId.get(selected);details.hidden=!n;explore.disabled=!n;modes.get("focus").disabled=!n;
    if(!n)return;
    heading.textContent=n.title;summary.textContent=n.summary;open.href=n.url;
    relationList.replaceChildren();
    const related=incident.get(selected);
    relationsTitle.textContent="接続している記事（"+related.length+" 関係）";
    for(const e of related){
      const from=e.source===selected,id=from?e.target:e.source;
      const li=el("li","",relationList);
      li.append(document.createTextNode((from?"→ ":"← ")+relation[e.type]+"："));
      const a=el("a",byId.get(id).title,li);a.href=byId.get(id).url;
      const b=button("関係を探索",()=>follow(id),li);b.className="btn btn-sm btn-link py-0";
    }
  }
  function choose(id){selected=byId.has(id)?id:"";if([...chooser.options].some(o=>o.value===selected))chooser.value=selected;paintSelection();}
  function render(){
    size();boxes.replaceChildren();edges.replaceChildren();cards.replaceChildren();
    positions=new Map();nodeEls=new Map();edgeEls=[];filter.value=scope;
    if(mode==="focus"&&byId.has(focusId))focusLayout();else groupLayout();
    shown=[...positions.keys()];
    const ids=new Set(shown);
    const visibleEdges=data.edges.filter(e=>ids.has(e.source)&&ids.has(e.target)&&(mode!=="focus"||e.source===focusId||e.target===focusId));
    visibleEdges.forEach(drawEdge);positions.forEach((p,id)=>drawCard(id,p));
    if(!ids.has(selected))selected=mode==="focus"?focusId:shown[0]||"";
    for(const [key,b] of modes){b.className="btn btn-sm "+(key===mode?"btn-primary":"btn-outline-primary");b.setAttribute("aria-pressed",String(key===mode));}
    back.disabled=!history.length;filter.disabled=mode==="focus";
    status.textContent=mode==="overview"?"各テーマの入口記事 "+shown.length+" / 全 "+data.nodes.length+" 記事。全記事表示または記事を選んで探索。":mode==="focus"?"中心記事の直接関係 "+visibleEdges.length+" 件（近傍同士の関係は省略）":"全体図： "+shown.length+" 記事・"+visibleEdges.length+" 関係";
    refreshChooser();paintSelection();fit(false);
  }
  function refreshChooser(){
    const q=search.value.trim().toLocaleLowerCase();
    chooser.replaceChildren();option(chooser,"","記事名を選んで関係を探索");
    for(const n of data.nodes.filter(n=>!q||n.title.toLocaleLowerCase().includes(q)||n.id.includes(q)))option(chooser,n.id,n.title);
    if([...chooser.options].some(o=>o.value===selected))chooser.value=selected;
  }
  search.addEventListener("input",refreshChooser);
  chooser.addEventListener("change",()=>{if(chooser.value)follow(chooser.value);});
  filter.addEventListener("change",()=>{scope=filter.value;render();});
  function point(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
  svg.addEventListener("pointerdown",e=>{
    if(e.button!==0||gesture)return;
    const p=point(e);gesture={id:e.target.closest("[data-id]")?.dataset.id,p,initial:p,pointer:e.pointerId,moved:false};
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove",e=>{
    if(!gesture||gesture.pointer!==e.pointerId)return;
    const p=point(e),dx=p.x-gesture.p.x,dy=p.y-gesture.p.y;
    if(Math.hypot(p.x-gesture.initial.x,p.y-gesture.initial.y)>4)gesture.moved=true;
    if(gesture.moved){
      if(gesture.id){
        const pos=positions.get(gesture.id),node=nodeEls.get(gesture.id);
        pos.x+=dx/scale;pos.y+=dy/scale;
        node.g.setAttribute("transform","translate("+pos.x+" "+pos.y+")");
        for(const {e,p} of edgeEls)if(e.source===gesture.id||e.target===gesture.id)p.setAttribute("d",edgePath(e));
      }else{tx+=dx;ty+=dy;apply();}
    }gesture.p=p;
  });
  const end=e=>{if(!gesture||gesture.pointer!==e.pointerId)return;if(e.type==="pointerup"&&!gesture.moved&&gesture.id)choose(gesture.id);gesture=null;};
  svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);svg.addEventListener("lostpointercapture",end);
  svg.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const p=point(e);zoom(e.deltaY<0?1.15:1/1.15,p.x,p.y);},{passive:false});
  svg.addEventListener("dblclick",e=>{const id=e.target.closest("[data-id]")?.dataset.id;if(id)follow(id);});
  root.hidden=false;render();
  // Preserve the selected neighborhood and rebuild the layout on viewport changes.
  let previousWidth=width;
  new ResizeObserver(()=>{const w=svg.getBoundingClientRect().width;if(Math.abs(w-previousWidth)>8){previousWidth=w;render();}}).observe(svg);
})();
