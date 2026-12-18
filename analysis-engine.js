/* Independent cancellable worker client; uses the installed Stockfish 18 Lite files. */
(function(root){'use strict';
const url=new URL('./engine/stockfish-18-lite-single.js',document.currentScript.src).href;
let active=null;
function cancel(){if(active)active.finish(new Error('Cancelled.'))}
function search({fen,moves=[],ms=700,lines=3,skill=20,onInfo=()=>{}}){cancel();return new Promise((resolve,reject)=>{let worker,timer,phase='uci',name='Stockfish',data={},finished=false;
function finish(err,result){if(finished)return;finished=true;clearTimeout(timer);if(worker)worker.terminate();if(active&&active.finish===finish)active=null;err?reject(err):resolve(result)}
if(/[\r\n]/.test(fen)||moves.some(m=>!(/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m))))return finish(Error('Invalid engine position.'));
try{worker=new Worker(url)}catch(e){return finish(e)}active={finish};timer=setTimeout(()=>finish(Error('Stockfish did not respond. Check the engine files and reload while online.')),25000);
const send=x=>worker.postMessage(x);worker.onerror=()=>finish(Error('Stockfish could not load. Check engine installation and network.'));
worker.onmessage=e=>{try{for(const raw of String(e.data).split(/\r?\n/)){const s=raw.trim();if(s.startsWith('id name '))name=s.slice(8);if(s==='uciok'&&phase==='uci'){phase='ready';send('setoption name Hash value 16');send('setoption name Skill Level value '+Math.max(0,Math.min(20,skill)));send('setoption name MultiPV value '+Math.max(1,Math.min(3,lines)));send('isready')}else if(s==='readyok'&&phase==='ready'){phase='search';send('position fen '+fen+(moves.length?' moves '+moves.join(' '):''));send('go movetime '+Math.max(100,Math.min(5000,ms)))}else if(phase==='search'&&s.startsWith('info ')){const score=s.match(/\bscore (cp|mate) (-?\d+)/),pv=s.match(/\bpv (.+)$/),depth=s.match(/\bdepth (\d+)/),n=+(s.match(/\bmultipv (\d+)/)||[0,1])[1];if(score&&pv&&depth){const d=+depth[1];if(!data[n]||d>=data[n].depth){data[n]={type:score[1],value:+score[2],depth:d,pv:pv[1].split(/\s+/),bound:(s.match(/\b(lowerbound|upperbound)\b/)||[])[1]||''};onInfo(Object.keys(data).sort((a,b)=>a-b).map(k=>data[k]))}}}else if(phase==='search'&&s.startsWith('bestmove ')){return finish(null,{name,bestmove:s.split(/\s+/)[1],lines:Object.keys(data).sort((a,b)=>a-b).map(k=>data[k])})}}}catch(err){finish(err)}};send('uci')})}
root.AnalysisEngine={search,cancel};})(window);
