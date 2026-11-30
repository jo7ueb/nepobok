'use strict';

function validate({pr,files,comments,policy}) {
 const evidence=[],audit=[];
 const fail=(a,m)=>a.push(m);
 const str=x=>typeof x==="string"&&x.trim().length>0;
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const arr=x=>Array.isArray(x)?x:[];
 const kinds=["concept","method","work","survey","guide","map","timeline"];
 const checks=["facts","sources","principles","math","clarity","structure","limits","interpretation","depth","work-summary","safety"];
 const isArticle=p=>/^content\/articles\//.test(p);
 const eligible=(c,role)=>c&&c.user&&c.user.login!==pr.user.login&&arr(policy[role]).includes(c.user.login)&&!c.performed_via_github_app;
 const select=(role,errors)=>{
  const prefix="<!-- nepobok:"+role+":v1 -->";
  const candidates=comments.filter(c=>eligible(c,role)&&typeof c.body==="string"&&c.body.startsWith(prefix)).sort((a,b)=>b.id-a.id);
  if(!candidates.length){fail(errors,"No authenticated "+role+" report");return null;}
  const c=candidates[0];
  try{
   const body=c.body.slice(prefix.length).trim();
   const end="\n<!-- /nepobok -->";
   const at=body.indexOf(end);
   const data=JSON.parse(at<0?body:body.slice(0,at));
   if(!obj(data))throw Error("not an object");
   if(data.version!==1||data.pr!==pr.number||data.head!==pr.head.sha||data.base!==pr.base.sha||data.standard!==policy.standard||data.actor!==c.user.login||!str(data.run_id))throw Error("identity, SHA or version mismatch");
   return {c,data};
  }catch(e){fail(errors,role+": "+e.message);return null;}
 };
 if(!pr||!pr.head||!pr.base||!pr.user||pr.base.ref!=="trunk"||pr.state!=="open"||pr.draft) return {evidence:["PR not open and ready on trunk"],audit:["PR not eligible"]};
 if(!Array.isArray(files)||!files.length||files.length!==pr.changed_files||!Array.isArray(comments))return {evidence:["Incomplete PR file or comment inventory"],audit:["Inventory incomplete"]};
 const expected=new Set(files.map(f=>f.filename));
 if(expected.size!==files.length||[...expected].some(p=>!str(p)))return {evidence:["Invalid file inventory"],audit:["Inventory invalid"]};
 const rev=select("review",evidence), aud=select("audit",audit);
 if(!rev)return {evidence,audit:[...audit,"No valid review to audit"]};
 const d=rev.data;
 if(!str(d.writer_run_id)||d.writer_run_id===d.run_id)fail(evidence,"Independent writer and reviewer run IDs required");
 if(!Array.isArray(d.files)||!Array.isArray(d.findings))fail(evidence,"Missing files or findings");
 const seen=new Set(), required=new Set();
 for(const f of arr(d.files)){
  if(!obj(f)||!expected.has(f.path)||seen.has(f.path)){fail(evidence,"Unknown or duplicate reviewed path");continue;}
  seen.add(f.path);
  const article=isArticle(f.path);
  if(article&&(!kinds.includes(f.kind)||![1,2,3,4].includes(f.target_depth)||![1,2,3,4].includes(f.actual_depth)||!str(f.depth_reason)))fail(evidence,f.path+": missing article role/depth");
  const needed=article?checks:["change","safety"];
  const got=new Set();
  for(const c of arr(f.checks)){
   if(!obj(c)||!needed.includes(c.id)||got.has(c.id)){fail(evidence,f.path+": invalid or duplicate check");continue;}
   got.add(c.id);required.add(f.path+"\n"+c.id);
   if(!str(c.location)||!str(c.method)||!str(c.evidence)||!str(c.result))fail(evidence,f.path+": missing concrete check fields for "+c.id);
   if(!["pass","not_applicable"].includes(c.verdict))fail(evidence,f.path+": blocking verdict "+c.id);
   if(c.verdict==="not_applicable"&&(!str(c.reason)||["facts","clarity","structure","limits","interpretation","depth","safety","change"].includes(c.id)||(f.kind==="work"&&["sources","work-summary"].includes(c.id))))fail(evidence,f.path+": unjustified/non-permitted N/A "+c.id);
   if(c.id==="sources"&&c.verdict==="pass"&&(!Array.isArray(c.primary)||!c.primary.length||c.primary.some(p=>!obj(p)||!str(p.url)||!/^https:\/\/\S+$/.test(p.url)||!str(p.version)||!str(p.locator)||p.access!=="full_text"||!str(p.comparison))))fail(evidence,f.path+": primary text evidence missing");
  }
  if(needed.some(id=>!got.has(id)))fail(evidence,f.path+": missing mandatory check");
 }
 if([...expected].some(p=>!seen.has(p)))fail(evidence,"Changed file omitted from review");
 const ids=new Set();
 for(const f of arr(d.findings)){
  if(!obj(f)||!str(f.id)||ids.has(f.id)||!expected.has(f.path)||!str(f.location)||!str(f.description)||!["critical","major","minor"].includes(f.severity)){fail(evidence,"Malformed or duplicate finding");continue;}
  ids.add(f.id);
  if(f.state==="resolved"){
   if(!str(f.response)||!str(f.retest)||f.retest_head!==pr.head.sha)fail(evidence,"Missing current revalidation: "+f.id);
  }else if(f.state!=="open"||f.severity!=="minor"||!str(f.response))fail(evidence,"Unresolved finding: "+f.id);
 }
 if(!aud)return {evidence,audit};
 const a=aud.data;
 if(aud.c.user.login===rev.c.user.login||a.run_id===d.run_id||a.run_id===d.writer_run_id)fail(audit,"Auditor not independent");
 if(a.review_comment_id!==rev.c.id||a.review_updated_at!==rev.c.updated_at||!(/^[a-f0-9]{64}$/.test(rev.c.body_sha256||""))||a.review_sha256!==rev.c.body_sha256||a.review_run_id!==d.run_id||aud.c.id<=rev.c.id)fail(audit,"Audit not bound to current report");
 if(a.verdict!=="pass"||!str(a.scope_result)||!str(a.omissions_result)||!str(a.findings_result)||!str(a.originals_result))fail(audit,"Audit missing substantive conclusions");
 const covered=new Set();
 for(const c of arr(a.checks)){
  const key=c?.path+"\n"+c?.id;
  if(!obj(c)||!required.has(key)||covered.has(key)||c.verdict!=="pass"||!str(c.verification)||!str(c.evidence))fail(audit,"Invalid audit check");
  covered.add(key);
 }
 if([...required].some(k=>!covered.has(k)))fail(audit,"Audit coverage incomplete");
 if(evidence.length)fail(audit,"Evidence rejected");
 return {evidence,audit};
}

module.exports = { validate };
