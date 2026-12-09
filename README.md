# Chess Gym v1.0.5 (rollback)
Static, installable chess training app for GitHub Pages. No build step or backend.
## Upload
1. Extract the ZIP. Upload the **contents** (index.html, openings.html, mates.html, assets/, etc.) to the root of a GitHub repository. Keep the filenames and assets directory intact.
2. In repository Settings → Pages, select Deploy from a branch, main, / (root), then Save.
3. After Pages builds, open the published HTTPS URL on your phone in Chrome. Wait until Settings says offline files are ready. In Chrome's menu choose Add to Home screen / Install app when available. On subsequent launches, the app works offline.
4. Before leaving the old opening trainer, use Backup all progress. In Chess Gym → Openings → Restore all progress, select that JSON backup. Confirm the four profiles (Dad/James, White/Black). If on the same web origin, existing progress may already be available. Local HTML/Telegram and different origins cannot automatically share storage.

## Contents
- Openings: v25 with all 43 white and 44 black training lines, annotation arrows and unchanged progress storage keys.
- Mates: v7 with the 74 offline exercises, saved active session, and separate Dad/James sessions.
- Tactics and Endgames are future features.
- The home screen profile is shared with the opening trainer; the mate trainer uses the profile selected before entering it.
- No user data is sent to GitHub or a server. Progress stays in browser storage; back up opening progress regularly.

## Updating
Keep the same repository and Pages address to retain progress. Replace only changed files, preserving filenames and local storage keys. Bump VERSION in sw.js whenever app files change (all core files are cached together). Commit and push; after the new service worker installs, close and reopen the installed app to load the update. No need to reinstall. Keep a copy of the previous release.

## v1.0.2 icon refresh

Copy all contents into the existing repository root, replacing existing files. Commit and push. The manifest ID, start URL, scope and local-storage keys are unchanged. Versioned icons and manifest bypass old cache entries; the old manifest URL is also updated for existing installations. Close and reopen while online; Android may refresh the launcher icon later. Keep your opening progress backup, and do not clear site data.

## Rollback
Restores the v1.0.2 repertoire and trainer behavior. Upload over the current files at the same site address. Do not clear site data. On opening the trainer, progress for removed chapters is archived separately in localStorage; original chapter records are retained. Back up the current app before updating.
