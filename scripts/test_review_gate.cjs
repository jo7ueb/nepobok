'use strict';
const { validate } = require('./review_gate.cjs');
function runTests(validate){
 const make=()=>{
  const pr={number:17,state:"open",draft:false,user:{login:"writer"},head:{sha:"a".repeat(40)},base:{sha:"b".repeat(40),ref:"trunk"},changed_files:1};
  const path="content/articles/example/index.md",files=[{filename:path,status:"modified"}],policy={standard:"v2",review:["reviewer"],audit:["auditor"]};
  const ids=["facts","sources","principles","math","clarity","structure","limits","interpretation","depth","work-summary","safety"];
  const row=id=>({id,location:"第2節",method:"照合",evidence:"実験条件の記述を原典の表2と比較",result:"条件と結論が一致",verdict:"pass",...(id==="sources"?{primary:[{url:"https://example.org/paper",version:"v2",locator:"Table 2",access:"full_text",comparison:"条件と結果が一致"}]}:{})});
  const meta={version:2,pr:pr.number,head:pr.head.sha,base:pr.base.sha,standard:"v2"};
  const primary={type:"publication",url:"https://example.org/paper",version:"conference",locator:"§2 Table 2",access:"full_text",comparison:"条件と結果を照合"};
  const claim={id:"C1",location:"§2",statement:"原著の結果と条件",methods:["source_comparison"],sources:[primary],result:"記事と原著の条件が一致",status:"verified",limitations:[],check_ids:["facts","sources"],summary_fields:["motivation","insight","proposed_method","validation","findings","limitations"]};
  const review={...meta,previous_review_id:null,previous_review_sha256:null,actor:"reviewer",run_id:"review-1",writer_run_id:"writer-1",files:[{path,kind:"work",target_depth:4,actual_depth:4,depth_reason:"原著の適用範囲まで比較",checks:ids.map(row),claims:[claim],claim_scope:"要約6項目と主要主張",out_of_scope:[]}],findings:[]};
  const audit={...meta,actor:"auditor",run_id:"audit-1",review_comment_id:101,review_sha256:"d".repeat(64),review_updated_at:"2026-12-01T00:00:00Z",review_run_id:"review-1",verdict:"pass",scope_result:"差分全体を確認",omissions_result:"比較条件の欠落なし",findings_result:"指摘の対応を確認",originals_result:"原著本文と表2を照合",claims:[{path,id:"C1",verdict:"pass",verification:"原典と主張を照合",evidence:"表2",scope_result:"条件を確認"}],findings:[],checks:ids.map(id=>({path,id,verdict:"pass",verification:"原典と対象記述を独立照合",evidence:"原典の該当箇所とレビューの判定を比較"}))};
  const rc={id:101,body_sha256:"d".repeat(64),user:{login:"reviewer"},updated_at:audit.review_updated_at},ac={id:102,user:{login:"auditor"},updated_at:"2026-12-01T00:01:00Z"};
  const data={pr,files,policy,comments:[]};const history=[];
  return {data,review,audit,rc,ac,claim,history,build(){data.comments=[...history,{...rc,body:"<!-- nepobok:review:v2 -->\n"+JSON.stringify(review)},{...ac,body:"<!-- nepobok:audit:v2 -->\n"+JSON.stringify(audit)}];return data;}};
 };
 const finding=x=>({id:"WANG-01",path:x.data.files[0].filename,location:"式9とAlgorithm 1",description:"RMS比と算術平均比の相違",category:"source_internal_conflict",request:"不一致と未確認の実験版を記載",claim_id:"C1",revision:1,severity:"major",state:"open",response:"未対応"});
 const prior=x=>{
  const old=JSON.parse(JSON.stringify(x.review));old.head="0".repeat(40);old.findings=[finding(x)];
  x.history.push({id:100,user:{login:"reviewer"},body_sha256:"f".repeat(64),body:"<!-- nepobok:review:v2 -->\n"+JSON.stringify(old)});
  x.review.previous_review_id=100;x.review.previous_review_sha256="f".repeat(64);
 };
 const qualified=x=>{x.claim.status="qualified";x.claim.limitations=["論文の実験に使用したコミットは未特定"];x.claim.disclosure_location="記事 §限界";x.claim.disclosure_verification="記載された未確認範囲を原典と照合";};
 const corrected=x=>{prior(x);qualified(x);x.claim.methods.push("independent_derivation","static_code_review");x.claim.sources.push({type:"code",url:"https://example.org/code",version:"pinned",commit:"c".repeat(40),path:"tools.py",lines:"173–181",access:"static",experiment_version:"unconfirmed",comparison:"正規化前にノルム比を計算"});x.review.findings=[{...finding(x),revision:2,state:"resolved",response:"記事へ不整合を記載",retest:"現headで式・コード・限界を照合",retest_head:x.data.pr.head.sha,revision_reason:"追加検証により記事修正",revision_evidence:"コードの該当行と記事の記載"}];x.audit.findings=[{id:"WANG-01",revision:2,verdict:"pass",verification:"修正済みの記述を再確認",evidence:"式9・Algorithm 1・公開実装"}];};
 const cases=[
 ["normal",()=>{},true],["no review",x=>x.rc.user.login="other",false],["thin approval",x=>x.review.files=[],false],["unread primary",x=>x.review.files[0].checks[1].primary[0].access="abstract",false],["missing evidence",x=>x.review.files[0].checks[0].evidence="",false],["major unresolved",x=>x.review.findings.push({id:"F1",path:x.data.files[0].filename,location:"§2",description:"条件誤り",category:"article_omission",request:"追記",claim_id:"C1",revision:1,severity:"major",state:"open",response:"未対応"}),false],["stale head",x=>x.data.pr.head.sha="c".repeat(40),false],["stale base",x=>x.data.pr.base.sha="c".repeat(40),false],["forged actor",x=>x.review.actor="writer",false],["writer self report",x=>{x.rc.user.login="writer";x.review.actor="writer";x.data.policy.review.push("writer")},false],["same session",x=>x.review.writer_run_id=x.review.run_id,false],["same auditor",x=>{x.ac.user.login="reviewer";x.audit.actor="reviewer";x.data.policy.audit.push("reviewer")},false],["audit absent",x=>x.ac.user.login="other",false],["audit missing item",x=>x.audit.checks.pop(),false],["audit failure",x=>x.audit.verdict="fail",false],["edited review",x=>x.rc.updated_at="2026-12-01T00:02:00Z",false],["edited review digest",x=>x.rc.body_sha256="e".repeat(64),false],["unverified",x=>x.review.files[0].checks[0].verdict="unverified",false],["source N/A for work",x=>{x.review.files[0].checks[1].verdict="not_applicable";x.review.files[0].checks[1].reason="not read"},false],["incomplete file list",x=>x.data.pr.changed_files=2,false],["draft",x=>x.data.pr.draft=true,false],["no configured identities",x=>x.data.policy.review=[],false],["wrong standard",x=>x.review.standard="v0",false],
 ["LIL missing claim scope",x=>x.review.files[0].claim_scope="",false],
 ["LIL omitted summary conditions",x=>x.claim.summary_fields.pop(),false],
 ["LIL abstract only",x=>x.claim.sources[0].access="abstract",false],
 ["LIL uncertainty not disclosed",x=>{x.claim.status="qualified";x.claim.limitations=["攻撃反復数が未確認"]},false],
 ["LIL qualified and disclosed",qualified,true],
 ["WANG no claim evidence",x=>x.review.files[0].claims=[],false],
 ["WANG unresolved source conflict",x=>x.review.findings=[finding(x)],false],
 ["WANG old major disappears",prior,false],
 ["WANG corrected and audited",corrected,true],
 ["WANG corrected no revision evidence",x=>{corrected(x);delete x.review.findings[0].revision_evidence},false],
 ["WANG missing previous report",x=>{corrected(x);x.history.length=0},false],
 ["WANG predecessor digest mismatch",x=>{corrected(x);x.review.previous_review_sha256="e".repeat(64)},false],
 ["WANG old finding revision audited",x=>{corrected(x);x.audit.findings[0].revision=1},false],
 ["WANG code without immutable version",x=>{corrected(x);delete x.claim.sources[1].commit},false],
 ["WANG unsupported execution claim",x=>{corrected(x);x.claim.methods.push("execution")},false],
 ["WANG claim omitted from audit",x=>x.audit.claims=[],false],
 ["WANG silent severity downgrade",x=>{prior(x);x.review.findings=[{...finding(x),severity:"minor",response:"許容"}];x.audit.findings=[{id:"WANG-01",revision:1,verdict:"pass",verification:"確認",evidence:"根拠"}]},false],
 ["WANG review correction withdrawal",x=>{corrected(x);x.review.findings[0].state="withdrawn";x.review.findings[0].revision_reason="初回解釈を訂正";x.review.findings[0].revision_evidence="原典表記の再読"},true]];
 return cases.map(([name,change,want])=>{const x=make();change(x);const result=validate(x.build());const actual=!result.evidence.length&&!result.audit.length;if(actual!==want)throw Error(name+": "+JSON.stringify(result));return name});
}
for (const name of runTests(validate)) console.log('PASS '+name);
