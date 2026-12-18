# Chess Gym v1.1.2
Static, installable chess training app for GitHub Pages. No build step or backend.
## Upload
1. Extract the ZIP. Upload the **contents** (index.html, openings.html, mates.html, assets/, etc.) to the root of a GitHub repository. Keep the filenames and assets directory intact.
2. In repository Settings → Pages, select Deploy from a branch, main, / (root), then Save.
3. After Pages builds, open the published HTTPS URL on your phone in Chrome. Wait until Settings says offline files are ready. In Chrome's menu choose Add to Home screen / Install app when available. On subsequent launches, the app works offline.
4. Before leaving the old opening trainer, use Backup all progress. In Chess Gym → Openings → Restore all progress, select that JSON backup. Confirm the four profiles (Dad/James, White/Black). If on the same web origin, existing progress may already be available. Local HTML/Telegram and different origins cannot automatically share storage.

## Contents
- Openings: v25 with all 43 white and 44 black training lines, annotation arrows and unchanged progress storage keys.
- Mates: v7 with the 74 offline exercises, saved active session, and separate Dad/James sessions.
- Tactics: Puzzle Rush Survival, 126 selected Lichess database puzzles, offline, separate per-profile active runs and personal bests. Endgames remains a future feature.
- The home screen profile is shared with the opening trainer; the mate trainer uses the profile selected before entering it.
- No user data is sent to GitHub or a server. Progress stays in browser storage; back up opening progress regularly.

## Updating
Keep the same repository and Pages address to retain progress. Replace only changed files, preserving filenames and local storage keys. Bump VERSION in sw.js whenever app files change (all core files are cached together). Commit and push; after the new service worker installs, close and reopen the installed app to load the update. No need to reinstall. Keep a copy of the previous release.

## v1.0.2 icon refresh

Copy all contents into the existing repository root, replacing existing files. Commit and push. The manifest ID, start URL, scope and local-storage keys are unchanged. Versioned icons and manifest bypass old cache entries; the old manifest URL is also updated for existing installations. Close and reopen while online; Android may refresh the launcher icon later. Keep your opening progress backup, and do not clear site data.

## v1.1.0 Puzzle Rush
Adds tactics.html and activates the Tactics tile. Puzzle library from the Lichess open database (CC0), via https://github.com/aKevinM/Lichess-Puzzles-Analysis/blob/main/lichess_db_puzzle_sample.csv. Ratings are source snapshot ratings, not a conversion to Chess.com. The first ten puzzles use low-rating bands, with forced variety; runs are finite, and recorded lines may not recognise all alternatives. No engine or network calls during play. Existing openings and mates files are byte-for-byte unchanged.

## v1.1.1 — Retry and expandable puzzle library
- Tap any result to solve it again; the answer and motif are hidden until Show solution. Retries do not change the rush score.
- Unseen IDs have priority within each rating band, before a previously seen puzzle can be repeated. The original 126 IDs and all storage keys remain unchanged.
- `puzzle-bank.js` initially contains an empty expansion. Build the larger library from the official CC0 Lichess puzzle export, using GitHub Actions (no need to download the full export to your computer):
  1. Commit and push this release, including the hidden `.github` folder and `tools` folder.
  2. On GitHub, choose Actions → Build Puzzle Library → Run workflow (main). If prompted, enable Actions first.
  3. When the run succeeds, download its `Chess-Gym-Puzzle-Library-Update` artifact. Extract and copy **puzzle-bank.js and sw.js** into the repository root, replacing the existing files. Read Library-summary.txt for the actual count. Commit and push again.
  4. Open Chess Gym online so the new cache installs, then close and reopen. Puzzle Rush's welcome screen shows the actual number of offline puzzles. No reinstall or storage reset is necessary.
  5. Optional: the `Puzzle-Rush-Expanded-Test` artifact provides a standalone HTML test with the same library embedded.
- The builder streams the compressed source, prioritizes low-rated and high-quality puzzles, balances mates with material tactics, excludes duplicate initial positions in the expansion, and validates every selected move. It targets up to 14,200 additional puzzles (actual count depends on available source). The workflow is read-only and does not publish changes automatically.
- Local alternative: download the official CSV.zst and run `python tools/build-puzzle-bank.py PATH_TO_CSV_OR_CSV_ZST` with Python 3, Node.js and zstd installed (zstd only needed for compressed input). The output is in `built-library/`.

## v1.1.2 — Puzzle feedback sounds
Clean Ding for accepted moves (including completion), Wooden Tick for wrong legal attempts, in rush and retry modes. Audio is embedded and works offline. A sound toggle remembers each player’s preference; audio playback failure does not affect scoring. If you already installed an expanded puzzle bank, keep your existing puzzle-bank.js instead of replacing it with the starter placeholder in this ZIP.

## v1.3.0 — Mate audit candidate
This update is based on the full expanded app snapshot, not the old starter puzzle bank. Copy the updated files into the existing repository root without clearing browser data. Mate audit coverage and limitations are documented in DEVELOPMENT.md. For optional Stockfish, run Actions → Install Stockfish Lite → Run workflow; extract the resulting `Chess-Gym-Stockfish-engine` artifact into `engine/` (the JS and WASM must be alongside `engine-client.js`), commit and push. Alternatively run `python3 tools/install-stockfish.py` locally and commit the resulting files. This ZIP does not itself contain the Stockfish binaries. Normal mate drills do not require the engine.
