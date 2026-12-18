// Rebuild shortest forced-mate trees, considering every legal attacking and defending move.
const fs=require('fs'),vm=require('vm');
const h=fs.readFileSync(process.argv[2]||'mates.html','utf8');
const bundled=h.match(/<script[^>]*id="bundled-pgn"[^>]*>([\s\S]*?)<\/script>/)[1];
const c={document:{getElementById:()=>({textContent:bundled})}};vm.createContext(c);
vm.runInContext(h.slice(h.indexOf('const STUDIES='),h.indexOf('let solutionNode='))+`
// Attack test from target instead of scanning all pieces.
attacked=function(s,t,by){const b=s.b;const p=by===1?'P':'p',n=by===1?'N':'n',k=by===1?'K':'k',r=by===1?'R':'r',q=by===1?'Q':'q',z=by===1?'B':'b';
for(const d of [-1,1]){let f=t+16*by+d;if(on(f)&&b[f]===p)return true;}
for(const d of dirs.n){let f=t+d;if(on(f)&&b[f]===n)return true;}
for(const d of dirs.k){let f=t+d;if(on(f)&&b[f]===k)return true;let piece=dirs.r.includes(d)?r:z;for(;on(f);f+=d){if(b[f]!=='.'){if(b[f]===piece||b[f]===q)return true;break;}}}return false;};
function audit(i,limit){const p=chapters[i],attacker=p.side,old=SOLUTIONS[p.chapterURL];let cache=new Map(),calls=0;const started=Date.now();
const key=(s,d)=>s.b.join('')+s.t+':'+s.c+':'+s.ep+':'+d;
function winning(s,d){if((++calls&8191)===0&&Date.now()-started>limit)throw Error('time limit');const a=s.t===attacker;
if(d===0)return !a&&checked(s)&&!legal(s).length;
if(a&&d===1){for(const m of pseudo(s)){const n=apply(s,m);if(!checked(n)||checked(n,s.t))continue;if(!legal(n).length)return true;}return false;}
const k=key(s,d);if(cache.has(k))return cache.get(k);
const moves=legal(s);let result;
if(!moves.length)result=!a&&checked(s);else if(a){const ns=moves.map(m=>apply(s,m));ns.sort((x,y)=>Number(checked(y))-Number(checked(x)));result=ns.some(n=>winning(n,d-1));}else{result=moves.every(m=>winning(apply(s,m),d-1));}
if(cache.size<750000)cache.set(k,result);return result;}
function shortest(s,d){for(let x=s.t===attacker?1:0;x<=d;x+=2)if(winning(s,x))return x;return -1;}
function tree(s,d){const moves=legal(s),out={};if(!moves.length){if(s.t===attacker||!checked(s))throw Error('not mate');return out;}
if(s.t===attacker){const best=shortest(s,d);if(best<0)throw Error('no mate');for(const m of moves){let n=apply(s,m);if(winning(n,best-1))out[moveKey(m)]=tree(n,best-1);}}
else for(const m of moves)out[moveKey(m)]=tree(apply(s,m),d-1);return out;}
function line(s,t){const entries=Object.entries(t).sort((a,b)=>treeDepth(b[1])-treeDepth(a[1]));if(!entries.length)return [];const [k,n]=entries[0],m=legal(s).find(m=>moveKey(m)===k);return [label(s,m),...line(apply(s,m),n)];}
function inspect(s,t){const moves=legal(s);if(!Object.keys(t).length)return !moves.length&&checked(s)&&s.t!==attacker;return (s.t===attacker||moves.every(m=>Object.hasOwn(t,moveKey(m))))&&Object.entries(t).every(([k,n])=>{const m=moves.find(m=>moveKey(m)===k);return !!m&&inspect(apply(s,m),n);});}
const oldDepth=treeDepth(old.tree);let result={index:i+1,title:p.title,level:p.number,url:p.chapterURL,fen:p.fen,oldMate:Math.ceil(oldDepth/2),sourceMate:p.mateN,oldLine:line(p.start,old.tree),oldValid:inspect(p.start,old.tree),oldRoots:Object.keys(old.tree)};
try{const d=shortest(p.start,Math.max(oldDepth,p.mateN*2-1));if(d<0)throw Error('no mate within original bound');const t=tree(p.start,d);if(!inspect(p.start,t))throw Error('generated tree failed legal validation');return {...result,mate:(d+1)/2,tree:t,roots:Object.keys(t).map(k=>san(p.start,legal(p.start).find(m=>moveKey(m)===k))),line:line(p.start,t),calls,ms:Date.now()-started};}catch(e){return {...result,error:String(e),calls,ms:Date.now()-started};}}
globalThis.audit=audit;globalThis.count=chapters.length;`,c);
const i=Number(process.argv[3]||0),limit=Number(process.argv[4]||180000);const out=c.audit(i,limit);console.log(JSON.stringify(out));
