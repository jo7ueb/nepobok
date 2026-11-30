'use strict';

function validate({pr,files,comments,policy}) {
 const evidence=[],audit=[];
 const fail=(a,m)=>a.push(m);
 const str=x=>typeof x==="string"&&x.trim().length>0;
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const arr=x=>Array.isArray(x)?x:[];
 const kinds=["concept","method","work","survey","guide","map","timeline"];
 const categories=["article_error","article_omission","source_internal_conflict","source_code_conflict","verification_limit","review_error"];
 const methods=["source_comparison","visual_inspection","independent_derivation","static_code_review","execution","reproduction","cross_reference"];
 const summaryFields=["motivation","insight","proposed_method","validation","findings","limitations"];
 const hash=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
 const checks=["facts","sources","principles","math","clarity","structure","limits","interpretation","depth","work-summary","safety"];
 const isArticle=p=>/^content\/articles\//.test(p);
 const eligible=(c,role)=>c&&c.user&&c.user.login!==pr.user.login&&arr(policy[role]).includes(c.user.login)&&!c.performed_via_github_app;
 const select=(role,errors)=>{
  const prefix="<!-- nepobok:"+role+":v2 -->";
  const candidates=comments.filter(c=>eligible(c,role)&&typeof c.body==="string"&&c.body.startsWith(prefix)).sort((a,b)=>b.id-a.id);
  if(!candidates.length){fail(errors,"No authenticated "+role+" report");return null;}
  const parse=c=>{
  try{
   const body=c.body.slice(prefix.length).trim();
   const end="\n<!-- /nepobok -->";
   const at=body.indexOf(end);
   const data=JSON.parse(at<0?body:body.slice(0,at));
   if(!obj(data))throw Error("not an object");
   if(data.version!==2||data.pr!==pr.number||!(/^[a-f0-9]{40}$/.test(data.head||""))||!(/^[a-f0-9]{40}$/.test(data.base||""))||data.standard!==policy.standard||data.actor!==c.user.login||!str(data.run_id))throw Error("identity, SHA or version mismatch");
   return {c,data};
   }catch(e){fail(errors,role+": "+e.message);return null;}
  };
  const chain=role==="review"?candidates.slice().reverse().map(parse):[parse(candidates[0])];
  if(chain.some(x=>!x))return null;
  const last=chain[chain.length-1];
  if(last.data.head!==pr.head.sha||last.data.base!==pr.base.sha){fail(errors,role+": stale head/base");return null;}
  return {...last,chain};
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
 const seen=new Set(), required=new Set(), claimKeys=new Set();
 const claimsByPath=new Map();
 const sourcesValid=s=>obj(s)&&str(s.url)&&/^https:\/\/\S+$/.test(s.url)&&str(s.version)&&str(s.comparison)&&
  ((s.type==="publication"&&str(s.locator)&&s.access==="full_text")||(s.type==="code"&&/^[a-f0-9]{40}$/.test(s.commit||"")&&str(s.path)&&str(s.lines)&&["confirmed","unconfirmed","not_used"].includes(s.experiment_version)&&["static","executed"].includes(s.access)));
 const validClaim=(c,f)=>{
  if(!obj(c)||!str(c.id)||!str(c.location)||!str(c.statement)||!str(c.result)||!Array.isArray(c.methods)||!c.methods.length||c.methods.some(m=>!methods.includes(m))||!Array.isArray(c.sources)||!c.sources.length||c.sources.some(s=>!sourcesValid(s))||!Array.isArray(c.check_ids)||!c.check_ids.length||c.check_ids.some(id=>!checks.includes(id)))return false;
  if(!c.sources.some(s=>s.type==="publication"&&s.access==="full_text"))return false;
  if(c.methods.includes("static_code_review")&&!c.sources.some(s=>s.type==="code"&&s.access==="static"))return false;
  if(c.methods.some(m=>["execution","reproduction"].includes(m))&&(!str(c.execution_record)||!c.sources.some(s=>s.type==="code"&&s.access==="executed")))return false;
  if(!["verified","qualified"].includes(c.status)||!Array.isArray(c.limitations)||c.limitations.some(v=>!str(v)))return false;
  if(c.sources.some(s=>s.type==="code"&&s.experiment_version==="unconfirmed")&&c.status!=="qualified")return false;
  if(c.status==="qualified"&&(!c.limitations.length||!str(c.disclosure_location)||!str(c.disclosure_verification)))return false;
  if(c.status==="verified"&&c.limitations.length)return false;
  if(f.kind==="work"&&(!Array.isArray(c.summary_fields)||c.summary_fields.some(v=>!summaryFields.includes(v))))return false;
  return true;
 };
 for(const f of arr(d.files)){
  if(!obj(f)||!expected.has(f.path)||seen.has(f.path)){fail(evidence,"Unknown or duplicate reviewed path");continue;}
  seen.add(f.path);
  const article=isArticle(f.path);
  if(article&&(!kinds.includes(f.kind)||![1,2,3,4].includes(f.target_depth)||![1,2,3,4].includes(f.actual_depth)||!str(f.depth_reason)))fail(evidence,f.path+": missing article role/depth");
  const needed=article?checks:["change","safety"];
  const got=new Set();
  if(article){
   const ids=new Set(), summary=new Set(), coveredChecks=new Set();
   if(!Array.isArray(f.claims)||!f.claims.length||!str(f.claim_scope)||!Array.isArray(f.out_of_scope)||f.out_of_scope.some(x=>!obj(x)||!str(x.scope)||!str(x.reason)||!str(x.disclosure_location)))fail(evidence,f.path+": claim inventory/scope missing");
   for(const c of arr(f.claims)){
    if(!validClaim(c,f)||ids.has(c.id)){fail(evidence,f.path+": invalid or duplicate claim");continue;}
    ids.add(c.id);claimKeys.add(f.path+"\n"+c.id);arr(c.summary_fields).forEach(x=>summary.add(x));c.check_ids.forEach(x=>coveredChecks.add(x));
   }
   claimsByPath.set(f.path,ids);
   if(!coveredChecks.has("facts")||!coveredChecks.has("sources"))fail(evidence,f.path+": claims do not cover facts/sources");
   if(f.kind==="work"&&summaryFields.some(x=>!summary.has(x)))fail(evidence,f.path+": six summary fields lack claim evidence");
  }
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
 // Authenticated reports are cumulative snapshots linked to previous comment bodies.
 let previous=null;
 const history=new Map();
 for(const entry of rev.chain){
  const report=entry.data;
  if(!hash(entry.c.body_sha256)||!Array.isArray(report.findings)||!str(report.writer_run_id)){fail(evidence,"Malformed review history");continue;}
  if(previous){
   if(report.previous_review_id!==previous.c.id||report.previous_review_sha256!==previous.c.body_sha256)fail(evidence,"Review history chain broken");
  }else if(report.previous_review_id!==null||report.previous_review_sha256!==null)fail(evidence,"Missing review predecessor");
  const current=new Map();
  for(const f of report.findings){
   if(!obj(f)||!str(f.id)||current.has(f.id)||!categories.includes(f.category)||!["critical","major","minor"].includes(f.severity)||!str(f.description)||!str(f.location)||!str(f.path)||!str(f.request)||!str(f.claim_id)||!["open","resolved","withdrawn"].includes(f.state)||!Number.isInteger(f.revision)||f.revision<1){fail(evidence,"Invalid finding history");continue;}
   const old=history.get(f.id);
   if(old){
    const fields=["path","location","description","category","severity","request","claim_id","state","response","retest","retest_head"];
    const changed=fields.some(k=>f[k]!==old[k]);
    if(changed&&(f.revision!==old.revision+1||!str(f.revision_reason)||!str(f.revision_evidence)))fail(evidence,"Unexplained finding revision: "+f.id);
    if(!changed&&f.revision!==old.revision)fail(evidence,"Invalid unchanged finding revision: "+f.id);
   }else if(f.revision!==1)fail(evidence,"New finding must start at revision 1: "+f.id);
   current.set(f.id,f);
  }
  for(const id of history.keys())if(!current.has(id))fail(evidence,"Previous finding omitted: "+id);
  for(const [id,f] of current)history.set(id,f);
  previous=entry;
 }
 const ids=new Set();
 for(const f of arr(d.findings)){
  if(!obj(f)||!str(f.id)||ids.has(f.id)||!expected.has(f.path)||!str(f.location)||!str(f.description)||!["critical","major","minor"].includes(f.severity)){fail(evidence,"Malformed or duplicate finding");continue;}
  ids.add(f.id);
  if(isArticle(f.path)&&!claimsByPath.get(f.path)?.has(f.claim_id))fail(evidence,"Finding not tied to claim: "+f.id);
  if(f.state==="withdrawn"){
   if(f.revision<2||!str(f.revision_reason)||!str(f.revision_evidence)||!str(f.response)||!str(f.retest)||f.retest_head!==pr.head.sha)fail(evidence,"Withdrawal lacks current correction evidence: "+f.id);
  }else if(f.state==="resolved"){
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
 const auditedClaims=new Set();
 for(const c of arr(a.claims)){
  const key=c?.path+"\n"+c?.id;
  if(!obj(c)||!claimKeys.has(key)||auditedClaims.has(key)||c.verdict!=="pass"||!str(c.verification)||!str(c.evidence)||!str(c.scope_result))fail(audit,"Invalid claim audit");
  auditedClaims.add(key);
 }
 if([...claimKeys].some(k=>!auditedClaims.has(k)))fail(audit,"Claim audit coverage incomplete");
 const auditedFindings=new Set();
 for(const f of arr(a.findings)){
  const original=history.get(f?.id);
  if(!obj(f)||!original||auditedFindings.has(f.id)||f.revision!==original.revision||f.verdict!=="pass"||!str(f.verification)||!str(f.evidence))fail(audit,"Invalid finding revision audit");
  auditedFindings.add(f.id);
 }
 if([...history.keys()].some(id=>!auditedFindings.has(id)))fail(audit,"Finding audit coverage incomplete");
 if(evidence.length)fail(audit,"Evidence rejected");
 return {evidence,audit};
}

module.exports = { validate };
