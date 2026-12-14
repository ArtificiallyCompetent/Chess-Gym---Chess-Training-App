// Verify every candidate using the exact legal-move implementation used by the trainer.
import fs from 'node:fs';
import vm from 'node:vm';
const [htmlPath,inputPath,outputPath]=process.argv.slice(2);
const html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const dirs='),end=html.indexOf('const pieceArt=',start);
if(start<0||end<0)throw Error('Chess rules not found');
const context=vm.createContext({});
vm.runInContext(html.slice(start,end)+`
 globalThis.validatePuzzle=p=>{
   const key=m=>sq(m[0])+sq(m[1])+m[2];
   let s=parseFen(p.fen),signature;
   if(s.b.filter(x=>x==='K').length!==1||s.b.filter(x=>x==='k').length!==1)throw Error('Missing king');
   if(p.moves.length<2||p.moves.length%2)throw Error('Incomplete puzzle');
   for(let i=0;i<p.moves.length;i++){
     const m=legal(s).find(x=>key(x)===p.moves[i]);if(!m)throw Error('Illegal move '+p.moves[i]);
     s=apply(s,m);
     if(i===0)signature=s.b.join('')+':'+s.t+':'+s.c+':'+(s.ep>=0&&legal(s).some(x=>x[3]==='ep')?s.ep:-1);
   }
   if(p.themes.includes('mate')&&(!checked(s)||legal(s).length))throw Error('Not checkmate');
   return signature;
 };`,context);
const data=JSON.parse(fs.readFileSync(inputPath,'utf8'));
let valid=[],bad=0;
for(const p of data){try{valid.push([p,context.validatePuzzle(p)])}catch(e){bad++;if(bad<=5)console.warn(p.id,String(e))}}
fs.writeFileSync(outputPath,JSON.stringify(valid));
console.log(`Legality: ${valid.length}/${data.length} valid; ${bad} excluded`);
