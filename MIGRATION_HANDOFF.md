# Migration Handoff: Undercut (f1-strategy-hub)

_Written 2026-12-15, before a full wipe and reinstall of the development Mac._

**Read this first:** all the work below lives on GitHub, not on the Mac. It was done in Claude Code cloud sessions and pushed to the repositories. Before wiping, check any local clones on the Mac for uncommitted or unpushed changes (`git status`, `git log origin/main..HEAD`) and push them, or they will be lost.

---

## 1. Project purpose

**Undercut** is a Formula 1 race-strategy and telemetry analytics web app, built as a portfolio project for **Business Operations Analyst / program management / business systems** roles. It shows decision support, forecasting, risk analysis and KPI scorecards, using live F1 data.

- **Live site:** https://rifatibnalam.github.io/f1-strategy-hub/
- **Offline demo:** https://rifatibnalam.github.io/f1-strategy-hub/?demo (serves a bundled data snapshot and makes no live API calls; use this in interviews)
- **Repository:** https://github.com/RifatIbnAlam/f1-strategy-hub (repo name is still `f1-strategy-hub`; the app is branded Undercut)
- **Portfolio site:** https://github.com/RifatIbnAlam/Rifat-Portfolio. It has an Undercut case study under "Selected work", added in Rifat-Portfolio PR #1, which is merged.

Pages in the app:

| Page | What it does |
| --- | --- |
| Dashboard | Standings, calendar, next-race countdown, last result; switches to "final results" wording once the season is complete |
| Strategy Sim | Lap-time model, exhaustive 1-/2-stop optimiser, safety-car Monte Carlo, one-click Strategy Brief (Markdown/PDF), model calibration and out-of-sample backtest on real races, real tyre-degradation fits |
| Driver Compare | Head-to-head points (sprints included), race deltas, result distribution, grid vs finish |
| Telemetry | Lap and sector times, stints, and speed/throttle/brake/gear traces per lap; sector comparison |
| Race Flow | Lap-by-lap position chart |
| Pit Battles | Undercut/overcut detection from line-crossing timestamps |
| Team Ops | Season operations scorecard: circuit-normalised pit-crew speed and consistency, reliability, race-day gains, "inconsistency cost" |
| Championships | Every title since 1950, records, eras, nationalities |

---

## 2. Current status (as of 2026-12-15)

- **`main` is at `badc42d`** ("Merge pull request #4"). No open PRs on `f1-strategy-hub`.
- **Last deploy:** run #49 (push, 2026-12-08), all of build, e2e and deploy passed.
- **Weekly scheduled refresh:** run #50 (2026-12-15) passed. This was the first scheduled run after the fix; the Nov 23, Nov 30 and Dec 7 runs had failed.
- **Data:** the app reflects the completed **2026 season**: 23 rounds, Andrea Kimi Antonelli (Mercedes) drivers' champion, Mercedes constructors' champion. The offline snapshot holds all 23 rounds of pit stops plus the final race.
- **Tests:** 58 Jest unit tests and a Playwright e2e suite of 22 checks. All passed on the last CI runs.
- **Not verified from the cloud sessions:** whether the live site loads Jolpica data in visitors' browsers under Jolpica's new User-Agent rule (see Known issues). github.io was not reachable from the sessions, so the deployed pages themselves were not opened.

---

## 3. What's done

On `f1-strategy-hub`, all merged to `main`:

**PR #1: accuracy and bug fixes**
- Data-correctness fixes: sprint points, DNF detection via `positionText`, real starting grid, Undercut gap from line-crossing timestamps, 2026 team colours, 22-car grid support, corrected championship records.
- Strategy optimiser.
- Car telemetry traces.
- Hash routing and an error boundary.
- First unit tests.
- Python script fixes: FastF1 cache directory, `pick_drivers`.

**PR #2: calibration, Monte Carlo, offline mode; Undercut rebrand**
- Fixed-effects regression calibration and an out-of-sample backtest.
- Safety-car Monte Carlo.
- Offline snapshot layer with `?demo` mode.
- Playwright e2e suite.
- CI moved to Node 22.
- Renamed to **Undercut**.
- Contrast and colour system for light and dark themes. Team colours are kept exact for lines; text uses a toned colour via `color-mix`.
- Layout fixes and README rewrite.

**PR #3: Team Ops and Strategy Brief**
- Team Ops scorecard.
- Strategy Brief.
- Rate-limit pacing for pit-stop downloads, and Team Ops reporting pit rounds that fail to load.

**PR #4: CI fix, 2026 end-of-season updates, Jolpica fixes**
- CI runners pinned to `ubuntu-24.04`.
- 2026 end-of-season updates: champions, youngest-champion record (Antonelli, 20y 68d), Dashboard season-complete state, Madring and Sepang strategy presets, Bulgarian and Estonian flags, Python defaults set to 2026.
- Snapshot script sends an identifying User-Agent and waits out Jolpica 429s (Retry-After).

On `Rifat-Portfolio`:
- PR #1 (merged): the Undercut case study.

---

## 4. In progress

- **Nothing on `f1-strategy-hub`.** No open PRs or branches with unmerged work.
- **Rifat-Portfolio PR #6, "Minimal restyle with EB Garamond headings", is open.** It was not reviewed in these conversations: its author, content and CI status were not checked. Review it before merging.
- **Deferred by choice:** refining the model logic. You said you'd come back to it.

---

## 5. Known issues

1. **Jolpica User-Agent rule and the live site (unverified).** Since Aug 21, 2026, Jolpica blocks default User-Agents, such as Node's `node`, with HTTP 403. The snapshot script now sends `Undercut/<version> (+repo URL)`. Browsers always send their own User-Agent, and page code can't set it, so whether Team Ops and Race Flow load live data in a browser was **not verified**. If they fail, the app falls back to the bundled snapshot.
2. **Pit-loss estimate runs ~5 s high.** `estimatePitLoss` in `frontend/src/models/calibration.js` gave 28.9 s at Monza against the known ~24 s. The Madring and Sepang presets were corrected for this by hand; the function itself was not changed.
3. **Calibration fits can be noisy.** Example: the 2026 Sepang fit had R² 0.46 and showed softs slower than hards. Wet, interrupted or safety-car-heavy races fit poorly, and the panel reports races it can't fit.
4. **Model limitations.**
   - No traffic, overtaking difficulty or track position.
   - Virtual safety cars and red flags aren't modelled.
   - Per-circuit safety-car rates are rough estimates.
5. **CI runner pin.** Playwright 1.56.1 can't install Chromium on Ubuntu 26.04 (the current `ubuntu-latest`). The runners are pinned to `ubuntu-24.04`. Upgrade Playwright and the runner image together, deliberately.
6. **Node 20 deprecation warnings in CI.** `actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5` and the upload-artifact action are forced onto Node 24. They still work; it's a warning only.
7. **Create React App is unmaintained.** CI reported ~98 `npm audit` findings in Oct 2026, mostly in build tooling. Migrating to Vite was discussed and deferred.
8. **Jolpica rate limits:** 4 req/s burst and 500 req/hour unauthenticated, shared per IP. GitHub-hosted runners share IPs, so the snapshot can hit 429; it now waits these out.
9. **The Python analysis scripts have never been run end to end** in the cloud sessions (FastF1 data was not reachable). `docs/images/` is empty.

---

## 6. How to set up and run (new Mac)

```bash
# Prerequisites: Homebrew, Git, Node.js 22, Python 3.10+ (see section 7)
git clone https://github.com/RifatIbnAlam/f1-strategy-hub.git
cd f1-strategy-hub/frontend
npm ci                          # exact versions from package-lock.json

npm start                       # dev server at http://localhost:3000
npm test                        # unit tests (Jest, watch mode; CI=true npm test -- --watchAll=false for one run)
npm run build                   # production build into frontend/build

# End-to-end suite (offline fixtures, no live APIs)
npx playwright install chromium # once, downloads the browser Playwright 1.56.1 expects
npm run snapshot:mock && npm run build && npm run e2e

# Capture live API data into frontend/public/snapshot/ (what CI does before each deploy)
npm run snapshot
```

Python analysis (optional):

```bash
cd f1-strategy-hub/analysis
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python scripts/race_pace_model.py --year 2026 --race "Monza" --driver NOR
```

Figures go to `docs/images/`, and the FastF1 cache goes to `analysis/cache/`. Both are git-ignored or empty.

**Deployment** is automatic; there's no manual step:
- A push to `main` triggers `.github/workflows/deploy-pages.yml`: unit tests, e2e, live snapshot, build, then deploy to GitHub Pages.
- It also runs every Monday at 06:17 UTC to refresh the data.
- Pull requests run everything except the deploy.

---

## 7. Required software versions

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | **22.x** | CI uses `node-version: 22`; the scripts use `node --import` |
| npm | 10.x (ships with Node 22) | Use `npm ci` to respect the lockfile |
| React | ^18.2.0 | |
| react-scripts (CRA) | 5.0.1 | |
| Recharts | ^2.12.0 | |
| lucide-react | ^0.383.0 | |
| Playwright | **1.56.1** (pinned exactly) | Dev dependency for the e2e suite |
| TypeScript | 4.9.5 | Dev dependency |
| gh-pages | ^6.1.0 | Legacy `npm run deploy`; CI deploys via GitHub Actions instead |
| Python | 3.10+ | Analysis scripts only |
| FastF1 | >=3.8.0 | Plus pandas>=2.0, numpy>=1.24, matplotlib>=3.7, scipy>=1.10, seaborn, plotly, scikit-learn, jupyter, requests, python-dotenv (see `analysis/requirements.txt`) |
| CI runner | `ubuntu-24.04` | Pinned; see Known issues #5 |

---

## 8. Environment variables (names only; there are no secrets)

**No API keys or secrets are needed.** Both data APIs are free and keyless, and the deploy uses GitHub Actions' built-in Pages permissions, so there are no repository secrets.

| Name | Used by | Purpose |
| --- | --- | --- |
| `PUBLIC_URL` | React build (`services/snapshot.js`) | Set automatically by CRA from `homepage` in `package.json`; don't set it by hand |
| `CI` | `npm test`, `npm run build` | `CI=true` runs tests once (no watch) and treats build warnings as errors, as in CI |
| `SNAPSHOT_NO_THROTTLE` | `scripts/snapshot.mjs` | `1` disables request spacing and 429 retries; used only by `npm run snapshot:mock` against fixtures |
| `CHROMIUM_PATH` | `e2e/smoke.cjs` | Optional path to a preinstalled Chromium, instead of Playwright's download |
| `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` | `npm ci` in CI | `1` skips the browser download during install |
| `NODE_USE_ENV_PROXY`, `NODE_EXTRA_CA_CERTS` | Running the snapshot script behind an HTTPS proxy | Only needed in proxied environments such as Claude cloud sessions, not on a normal Mac |

`python-dotenv` is listed in `analysis/requirements.txt`, but no script currently reads any environment variable.

---

## 9. External APIs and services

| Service | Used for | Notes |
| --- | --- | --- |
| **Jolpica F1 API** (`api.jolpi.ca/ergast/f1`) | Schedules, results, standings, sprints, qualifying, lap positions, pit stops | Keyless; **requires a custom User-Agent** (default UAs are blocked with 403); 4 req/s, 500 req/hour; non-commercial terms (CC BY-NC-SA 4.0) |
| **OpenF1** (`api.openf1.org/v1`) | Sessions, meetings, drivers, laps, stints, car telemetry (`car_data`) | Keyless; data from 2023; free tier rate-limited (the snapshot spaces requests 2.1 s apart) |
| **FastF1** (Python library) | Analysis scripts only | Fetches its own data and caches it locally |
| **GitHub Pages / Actions** | Hosting and CI/CD | Workflow `.github/workflows/deploy-pages.yml` |
| Google Fonts | Inter, JetBrains Mono | Loaded in `public/index.html` |

**Claude cloud environment:** a personal environment named **"Undercut + portfolio (F1 data APIs)"** allows `api.jolpi.ca` and `api.openf1.org`. It's for Claude Code cloud sessions only and isn't stored on the Mac. The Default environment can't reach these APIs.

---

## 10. Key decisions from our conversations

- **Target audience:** BizOps, program management and business-systems hiring managers. The features were picked to show business framing (KPIs, decision briefs, risk) rather than more algorithms.
- **Name:** "Undercut", chosen over Pit Wall, Stint and Delta. The nav item formerly called "Undercut Analyzer" is now **"Pit Battles"** so it doesn't clash.
- **Repo name kept as `f1-strategy-hub`** for now. Renaming it to `undercut` changes the site address to `rifatibnalam.github.io/undercut`, and `homepage` in `frontend/package.json`, the README links and the sidebar GitHub link would all need updating.
- **Colour system:**
  - Team colours stay exact for lines, bars and swatches.
  - Team-coloured text is toned toward the theme's text colour.
  - Generic UI states use semantic tokens (`--positive`, `--warning`, `--accent-text`) instead of borrowing team colours.
  - Strategy B is violet, which no team uses.
  - Teammates get a contrasting colour or a dashed line.
- **Honesty about data:** README screenshots show only model output, never mock race data. The case study claims only what the app does; no accuracy figure until it has been measured on real races.
- **Offline resilience:** a build-time snapshot plus `?demo`. A failed snapshot never fails the build.
- **Calibration is validated out of sample:** fit on the previous season's race at the same circuit, test on the current one, against a per-driver-median baseline.
- **Strategy Brief** compares only genuinely different strategies (one per tyre sequence) and flags margins under 1 s as within noise.
- **CI:** runners are pinned rather than left on `ubuntu-latest`; unit and e2e tests gate every deploy.
- **Jolpica compliance:** fixed with an identifying User-Agent, per their docs. Browser User-Agents are not spoofed.
- **Deferred on purpose:**
  - Refining the model logic, including the pit-loss estimate.
  - A Vite migration.
  - A SQL/data pipeline.
  - Renaming the repo.
  - Bumping the Actions versions.

---

## 11. Exact next steps

1. **Before wiping:** in each local clone on the Mac (`f1-strategy-hub`, `Rifat-Portfolio`), run `git status` and `git log origin/main..HEAD`, and push anything not yet on GitHub.
2. **After reinstalling:**
   1. Install Homebrew, Git, Node 22 and Python 3.10+.
   2. Clone both repos.
   3. Run the setup in section 6 and confirm `npm test` (58 tests) and the e2e suite pass.
3. **Check the live site in a real browser:**
   - Hard refresh (Cmd+Shift+R).
   - Confirm the Dashboard shows the 2026 final results and that **Team Ops** and **Race Flow** load data. That tells you whether browsers pass Jolpica's User-Agent rule (Known issue #1).
   - If they show errors, ask on https://github.com/jolpica/jolpica-f1/discussions.
4. **Review Rifat-Portfolio PR #6** ("Minimal restyle with EB Garamond headings") and merge or close it.
5. **Measure the model on real races:**
   1. In Strategy Sim → Calibrate & Backtest, pick a few 2026 races with "Same circuit, previous season".
   2. Note the error-reduction figures.
   3. Add a measured result to the portfolio case study.
6. **When you return to the model logic:**
   - Fix `estimatePitLoss`, which reads ~5 s high (Known issue #2).
   - Consider virtual safety cars and traffic.
7. **Optional engineering upkeep:**
   - Bump the Actions versions (Known issue #6).
   - Upgrade Playwright and the runner together (Known issue #5).
   - Plan a Vite migration (Known issue #7).
8. **Optional:** rename the repo to `undercut`, then update `homepage`, the README links and the sidebar link.
9. **Next season:** after each season ends, add the champions to `frontend/src/data/championshipHistory.js`, review the records and era text, and add presets for any new circuits in `frontend/src/models/strategy.js`.
