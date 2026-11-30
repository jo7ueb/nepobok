'use strict';
const { validate } = require('./review_gate.cjs');
function runTests(validate){
 const make=()=>{
  const pr={number:17,state:"open",draft:false,user:{login:"writer"},head:{sha:"a".repeat(40)},base:{sha:"b".repeat(40),ref:"trunk"},changed_files:1};
  const path="content/articles/example/index.md",files=[{filename:path,status:"modified"}],policy={standard:"v1",review:["reviewer"],audit:["auditor"]};
  const ids=["facts","sources","principles","math","clarity","structure","limits","interpretation","depth","work-summary","safety"];
  const row=id=>({id,location:"第2節",method:"照合",evidence:"実験条件の記述を原典の表2と比較",result:"条件と結論が一致",verdict:"pass",...(id==="sources"?{primary:[{url:"https://example.org/paper",version:"v2",locator:"Table 2",access:"full_text",comparison:"条件と結果が一致"}]}:{})});
  const meta={version:1,pr:pr.number,head:pr.head.sha,base:pr.base.sha,standard:"v1"};
  const review={...meta,actor:"reviewer",run_id:"review-1",writer_run_id:"writer-1",files:[{path,kind:"work",target_depth:4,actual_depth:4,depth_reason:"原著の適用範囲まで比較",checks:ids.map(row)}],findings:[]};
  const audit={...meta,actor:"auditor",run_id:"audit-1",review_comment_id:101,review_sha256:"d".repeat(64),review_updated_at:"2026-12-01T00:00:00Z",review_run_id:"review-1",verdict:"pass",scope_result:"差分全体を確認",omissions_result:"比較条件の欠落なし",findings_result:"指摘の対応を確認",originals_result:"原著本文と表2を照合",checks:ids.map(id=>({path,id,verdict:"pass",verification:"原典と対象記述を独立照合",evidence:"原典の該当箇所とレビューの判定を比較"}))};
  const rc={id:101,body_sha256:"d".repeat(64),user:{login:"reviewer"},updated_at:audit.review_updated_at},ac={id:102,user:{login:"auditor"},updated_at:"2026-12-01T00:01:00Z"};
  const data={pr,files,policy,comments:[]};
  return {data,review,audit,rc,ac,build(){data.comments=[{...rc,body:"<!-- nepobok:review:v1 -->\n"+JSON.stringify(review)},{...ac,body:"<!-- nepobok:audit:v1 -->\n"+JSON.stringify(audit)}];return data;}};
 };
 const cases=[
 ["normal",()=>{},true],["no review",x=>x.rc.user.login="other",false],["thin approval",x=>x.review.files=[],false],["unread primary",x=>x.review.files[0].checks[1].primary[0].access="abstract",false],["missing evidence",x=>x.review.files[0].checks[0].evidence="",false],["major unresolved",x=>x.review.findings.push({id:"F1",path:x.data.files[0].filename,location:"§2",description:"条件誤り",severity:"major",state:"open",response:"未対応"}),false],["stale head",x=>x.data.pr.head.sha="c".repeat(40),false],["stale base",x=>x.data.pr.base.sha="c".repeat(40),false],["forged actor",x=>x.review.actor="writer",false],["writer self report",x=>{x.rc.user.login="writer";x.review.actor="writer";x.data.policy.review.push("writer")},false],["same session",x=>x.review.writer_run_id=x.review.run_id,false],["same auditor",x=>{x.ac.user.login="reviewer";x.audit.actor="reviewer";x.data.policy.audit.push("reviewer")},false],["audit absent",x=>x.ac.user.login="other",false],["audit missing item",x=>x.audit.checks.pop(),false],["audit failure",x=>x.audit.verdict="fail",false],["edited review",x=>x.rc.updated_at="2026-12-01T00:02:00Z",false],["edited review digest",x=>x.rc.body_sha256="e".repeat(64),false],["unverified",x=>x.review.files[0].checks[0].verdict="unverified",false],["source N/A for work",x=>{x.review.files[0].checks[1].verdict="not_applicable";x.review.files[0].checks[1].reason="not read"},false],["incomplete file list",x=>x.data.pr.changed_files=2,false],["draft",x=>x.data.pr.draft=true,false],["no configured identities",x=>x.data.policy.review=[],false],["wrong standard",x=>x.review.standard="v0",false]];
 return cases.map(([name,change,want])=>{const x=make();change(x);const result=validate(x.build());const actual=!result.evidence.length&&!result.audit.length;if(actual!==want)throw Error(name+": "+JSON.stringify(result));return name});
}
for (const name of runTests(validate)) console.log('PASS '+name);
