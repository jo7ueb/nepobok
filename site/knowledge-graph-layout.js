/* SPDX-License-Identifier: GPL-3.0-or-later */
const KG3D = (() => {
  "use strict";
  const TAU = 2*Math.PI;
  function random(seed) {
    let a=seed>>>0;
    return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};
  }
  function sphere(i,n,r) {
    const z=1-2*(i+.5)/n, a=i*Math.PI*(3-Math.sqrt(5)), h=Math.sqrt(1-z*z);
    return [r*h*Math.cos(a),r*h*Math.sin(a),r*z];
  }
  function layout(data) {
    const memberships=new Map(), groups=[];
    for(const group of data.groups||[]) {
      const ids=group.members.filter(id=>!memberships.has(id));
      if(!ids.length)continue;
      const i=groups.length;groups.push({title:group.title,ids});
      ids.forEach(id=>memberships.set(id,i));
    }
    const overview=new Set(data.overviews||[]);
    const other=new Map();
    for(const n of data.nodes) {
      if(memberships.has(n.id)||overview.has(n.id))continue;
      const d=n.domains[0]||"";
      if(!other.has(d))other.set(d,[]);
      other.get(d).push(n.id);
    }
    for(const [d,ids] of other) {
      const i=groups.length;groups.push({title:data.domains[d]||"その他の知識",ids});
      ids.forEach(id=>memberships.set(id,i));
    }
    const rand=random(42), anchors=groups.map((_,i)=>sphere(i,groups.length,300));
    const items=data.nodes.map((node,i)=>{
      const g=memberships.get(node.id),hub=overview.has(node.id);
      const anchor=hub?[0,0,0]:(anchors[g]||[0,0,0]);
      const p=anchor.map(v=>v+(rand()-.5)*(hub?80:130));
      return {...node,g,hub,p,anchor,degree:0,index:i};
    });
    const byId=new Map(items.map(n=>[n.id,n]));
    const edges=data.edges.flatMap(e=>byId.has(e.source)&&byId.has(e.target)?[{...e,a:byId.get(e.source),b:byId.get(e.target)}]:[]);
    for(const e of edges){e.a.degree++;e.b.degree++;}
    // Relax in three dimensions. Keep curated themes near their anchors;
    // links exert attraction but never create or imply additional relationships.
    if(items.length<=350)for(let step=0;step<72;step++){
      const forces=items.map(n=>n.p.map((v,k)=>(n.anchor[k]-v)*.035));
      for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
        const d=items[i].p.map((v,k)=>v-items[j].p[k]);
        const d2=Math.max(25,d.reduce((a,v)=>a+v*v,0)),f=5200/(d2*Math.sqrt(d2));
        for(let k=0;k<3;k++){forces[i][k]+=d[k]*f;forces[j][k]-=d[k]*f;}
      }
      for(const {a,b} of edges){
        const d=b.p.map((v,k)=>v-a.p[k]),len=Math.max(1,Math.hypot(...d)),f=.009*(len-105)/len;
        for(let k=0;k<3;k++){forces[a.index][k]+=d[k]*f;forces[b.index][k]-=d[k]*f;}
      }
      items.forEach((n,i)=>n.p=n.p.map((v,k)=>v+Math.max(-15,Math.min(15,forces[i][k]))));
    }
    return {items,edges,groups,byId};
  }
  function project(p,cam,w,h) {
    const [x,y,z]=p.map((v,i)=>v-cam.center[i]);
    const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
    const rx=x*cy-z*sy, rz=x*sy+z*cy;
    const ry=y*cp-rz*sp, depth=y*sp+rz*cp;
    const distance=1100, perspective=distance/Math.max(180,distance-depth);
    const scale=Math.min(w,h)/760*cam.zoom*perspective;
    return {x:w/2+cam.panX+rx*scale,y:h/2+cam.panY+ry*scale,depth,scale};
  }
  return {layout,project};
})();
if(typeof module!=="undefined")module.exports=KG3D;
