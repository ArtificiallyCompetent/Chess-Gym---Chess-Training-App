/* Lazy, single-threaded UCI engine client. No engine needed for normal drills. */
(function (root) {
  'use strict';
  const url = new URL('./stockfish-18-lite-single.js', document.currentScript.src).href;
  let worker = null, busy = false;
  function stop() { if (worker) worker.terminate(); worker = null; busy = false; }
  function analyse(fen, milliseconds = 600) {
    if (busy) return Promise.reject(new Error('Engine is already analysing.'));
    busy = true;
    return new Promise((resolve, reject) => {
      let timer, last = '', identity = '', phase = 'uci', done = false;
      function finish(err, value) { if (done) return; done = true; clearTimeout(timer); stop(); err ? reject(err) : resolve(value); }
      if (typeof fen !== 'string' || /[\r\n]/.test(fen)) return finish(new Error('Invalid FEN.'));
      try { worker = new Worker(url); } catch(e) { return finish(e); }
      timer = setTimeout(() => finish(new Error('Stockfish did not respond. Check engine installation and browser support.')), 20000);
      worker.onerror = () => finish(new Error('Stockfish unavailable. Install the engine files or try a supported browser.'));
      worker.onmessage = e => {
        for (const raw of String(e.data).split(/\r?\n/)) {
          const s = raw.trim();
          if (s.startsWith('id name ')) identity = s.slice(8);
          if (s === 'uciok' && phase === 'uci') { phase = 'ready'; worker.postMessage('setoption name Hash value 16'); worker.postMessage('isready'); }
          else if (s === 'readyok' && phase === 'ready') { phase = 'search'; worker.postMessage('position fen '+fen); worker.postMessage('go movetime '+Math.max(100, Math.min(5000, Number(milliseconds)||600))); }
          else if (phase === 'search' && /^info .*\bscore (cp|mate) -?\d+/.test(s) && /\bpv\s/.test(s)) last = s;
          else if (phase === 'search' && s.startsWith('bestmove ')) { const score = last.match(/\bscore (cp|mate) (-?\d+)/); return finish(null, {name:identity||'Stockfish', bestmove:s.split(/\s+/)[1], score:score?{type:score[1],value:Number(score[2])}:null, info:last}); }
        }
      };
      worker.postMessage('uci');
    });
  }
  root.ChessGymEngine = { analyse };
})(window);
