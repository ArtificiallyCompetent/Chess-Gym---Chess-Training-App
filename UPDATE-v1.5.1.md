# Chess Gym v1.5.1 — friendly-piece reselection

Apply over v1.5.0, the e5 family update. Upload openings.html, index.html and sw.js to the existing repository root, replacing matching files. Keep all other files, including e5-progress.js, puzzle-bank.js and installed Stockfish assets. The service worker cache version is bumped so the change reaches the installed app.

Clicking another friendly piece while one is selected now transfers the selection without scoring an error. Clicking the same piece deselects it. Clicking an empty or opponent square while a piece is selected still attempts the move, using the existing trainer scoring rules. A correct move, including a capture, continues the chapter normally.

No changes to repertoire data, annotations, progress keys or migration logic. The fix was tested directly against the trainer's click handler for White and Black. A live deployed-app check remains to be done.
