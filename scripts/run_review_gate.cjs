'use strict';
const { createHash } = require('node:crypto');
const { validate } = require('./review_gate.cjs');
const policy = require('../.github/review-gate-policy.json');
const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, PR_NUMBER: num } = process.env;
if (!/^[1-9][0-9]*$/.test(num || '') || !/^[\w.-]+\/[\w.-]+$/.test(repo || '') || !token) throw Error('Invalid runtime configuration');
const root = 'https://api.github.com/repos/' + repo;
async function get(path) {
  const response = await fetch(root + path, {headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},redirect:'error',signal:AbortSignal.timeout(30000)});
  if (!response.ok) throw Error('GitHub API request failed: HTTP '+response.status);
  return response.json();
}
async function all(path) {
  const output = [];
  for (let page=1;page<=100;page++) {
    const data=await get(path+'?per_page=100&page='+page);
    if (!Array.isArray(data)) throw Error('Expected list');
    output.push(...data);
    if (data.length<100) return output;
  }
  throw Error('Pagination limit reached; refusing incomplete inventory');
}
async function main() {
  const pr=await get('/pulls/'+num);
  const files=await all('/pulls/'+num+'/files');
  const comments=await all('/issues/'+num+'/comments');
  const result=validate({pr,files,comments:comments.map(c=>({...c,body_sha256:createHash('sha256').update(c.body||'', 'utf8').digest('hex')})),policy});
  const latest=await get('/pulls/'+num);
  const latestComments=await all('/issues/'+num+'/comments');
  const snapshot=list=>JSON.stringify(list.map(c=>[c.id,c.updated_at,c.body,c.user?.login,c.performed_via_github_app?.id]));
  if(latest.head.sha!==pr.head.sha||latest.base.sha!==pr.base.sha||latest.state!==pr.state||latest.draft!==pr.draft||snapshot(comments)!==snapshot(latestComments)) throw Error('PR or evidence changed during evaluation; retry');
  const errors=result[process.argv[2]];
  if(!Array.isArray(errors)) throw Error('Invalid gate');
  console.log(JSON.stringify({pr:pr.number,head:pr.head.sha,base:pr.base.sha,gate:process.argv[2],errors}));
  if(errors.length) process.exitCode=1;
}
main().catch(e=>{console.error(JSON.stringify({error:e.message}));process.exitCode=1;});
