# Foundry

**Build a business. Learn by doing.**

Foundry is a **turn-based SLG / business SIM** built with **Phaser 3 and React**. Build an isometric district, assign people, procure stock, compete for customers and fulfill dated trade contracts. Start with $25,000 and two founders in one of five countries. Each week you have **three management orders and two founder actions**; every commitment shares the same treasury. [Play the published game](https://sloth-os.github.io/business/).

## Run it

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

The development server listens on **0.0.0.0:3000**. In the managed Cloud workspace, use `npm install --cache /tmp/foundry-npm-cache` if the default npm cache is not writable. A browser on that computer can use `http://localhost:3000`. To obtain a hosted Cloud link, configure HTTP preview port **3000** under **Edit Environment → HTTP Previews → Apply to this chat**.

```sh
npm run build       # Create dist/ for static hosting
npm run preview     # Serve the production build on port 3000
npm test            # Simulation, country, tax, subsidy, and accounting tests
npm run test:e2e    # Browser gameplay and learning workflows
npm run test:pwa    # Production subpath, install manifest, and real offline play
npm run icons       # Regenerate committed PWA icons from public/icons/icon.svg
npm run format      # Format source, tests, and documentation
```

Browser tests use `/usr/bin/chromium` in this workspace. Set `PLAYWRIGHT_CHROMIUM_PATH` to another installed Chromium executable if needed. No backend, account, API key, or paid service is required. Fonts and artwork are served locally.

## Publish to GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. This one-time setting is required before the workflow can publish.
2. Push the project to the repository’s default branch. The [Pages workflow](.github/workflows/pages.yml) runs automatically on default-branch pushes; you can also run it manually from **Actions → Publish Foundry to GitHub Pages → Run workflow**.
3. The workflow installs locked dependencies, runs simulation, browser, accessibility, and offline tests, builds the site, uploads `dist/`, and deploys it to the `github-pages` environment. The deployment’s URL appears in the workflow run.

The workflow reads GitHub Pages’ configured base path. Project sites such as `https://OWNER.github.io/business/`, user sites at the domain root, and Pages custom domains use the correct asset URLs, manifest scope, and service worker scope. No personal access token or `gh-pages` branch is needed. Only the deployment job gets Pages write and identity-token permissions.

For a manual build under a repository path:

```sh
VITE_BASE_PATH=/business/ npm run build
VITE_BASE_PATH=/business/ npm run preview
```

Stop the development server before starting the preview on port 3000. Omit `VITE_BASE_PATH` to build for `/`. The Pages workflow does this automatically; do not hard-code your repository name in the source.

## Install and play offline

Open the production site over HTTPS, or use `localhost` for local testing. On the first visit, wait until **Ready for offline play** appears in the game HUD. Foundry then caches the complete game, lessons, local fonts, icons, and app shell. Later visits, reloads, gameplay, quizzes, canvas edits, personal notes, and journal downloads work without an internet connection.

Where supported, use **Install app** in Foundry or your browser’s install menu. On iPhone or iPad, use **Safari → Share → Add to Home Screen**. Installation is optional: offline play also works in a regular browser tab after caching completes. A new device or a browser whose site data was cleared needs an online first visit. Progress remains in that browser’s local storage; it does not sync across devices. External reference websites still require internet access.

When a new deployment is available, Foundry offers **Update now** and **Later**. Finish any unsubmitted decision or note before updating. Updates preserve the venture already saved in local storage and refresh the app only when you choose to update. Cached game files remain available while offline; reconnect to receive future updates.

PWA caching is enabled for production builds only, keeping development free of stale service workers. `npm run test:pwa` builds an isolated production site at `/foundry-test/` to catch repository-path regressions and verifies real service-worker caching with the browser network and HTTP cache disabled.

## What you can play

- **A buildable SLG district:** nine persistent plots, six facility types including HQ, multiweek construction, upgrades, upkeep and adjacency bonuses.
- **Workforce management:** two founders, up to eight employees, production/sales/research/care assignments, recurring payroll and employment obligations.
- **A working supply chain:** storage, labor and dispatch constraints; three suppliers; lead times, input VAT, prepaid purchases, weighted-average inventory and produce spoilage.
- **Competitive strategy:** seasonal demand, three market positions and two rivals that respond to acquisition, relative quality and positioning.
- **Trade contracts:** two-week deadlines, quality requirements, competing claims on capacity, delivery revenue and shortfall charges.
- **A planning calendar and live forecast:** upcoming facilities, deliveries, tax checkpoints and contracts; weekly reports name the limiting factor and reconcile stock with cash.
- **Five district objectives and a strategy manual:** systemic business lessons, operating rules, research references and a separate district debrief.

- **Three ventures:** Morrow, a rescued-produce subscription; Taskbird, software for independent creatives; and Loop Goods, reusable household essentials. Their starting prices and delivery costs differ.
- **A Phaser game world:** camera panning and zoom, interactive districts, day/night lighting, optional ambient audio, fullscreen mode, animated decision feedback, and keyboard navigation.
- **Five country scenarios:** United States, United Kingdom, Germany, Singapore, and Türkiye. Each has official-source briefings and distinct teaching assumptions for company tax, VAT/GST, compliance, and public support.
- **Twelve decision families and thirty-five approaches:** interviews, demand tests, prototyping, pricing, launch, acquisition, retention, team formation, operations, capital, operating compliance, and conditional public support.
- **Five founder moments:** weak evidence, customer privacy, supplier disruption, growth pressure, and team wellbeing.
- **Connected economics:** revenue, contribution, fixed and variable costs, operating break-even, customer churn, capacity, financing, dilution, and cash runway, protected tax reserves, VAT/GST input credits and remittances, income-tax accrual and payments, and conditional grant income.
- **Eight milestones:** discovery, validation, product, pricing, launch, traction, capital, and a sustainable operating model.
- **An editable Business Model Canvas:** nine connected blocks plus an explicit problem hypothesis.
- **Eight substantial field guides:** worked examples, practical exercises, source links, and interactive concept checks.
- **An automatic experiment journal**, personal reflections, search, and a Markdown export that includes your canvas and weekly ledger.
- **A final founder reflection** with a transparent teaching score, venture signals, milestones, and specific next questions.

Progress saves automatically in this browser. Foundry uses one local save slot. Starting a new venture replaces it after an explicit warning. Journal exports preserve a human-readable record; they are not importable saves. When browser storage is blocked, gameplay continues and the app reports that persistence is unavailable.

## Country, law, tax, and subsidies

Choose the country when starting a campaign. All game money is **USD** so scenarios can be compared without invented exchange rates or converting local statutory thresholds. The country briefing distinguishes official information from the model’s explicit assumptions.

- **Operating obligations:** a launch/safety file gates trading; privacy and consumer duties have deadlines; hiring creates employment obligations. Unresolved obligations cause fictional cash enforcement costs, trust or capacity consequences. Completing a file uses cash and one weekly action. Selling customer data reopens a recorded privacy breach.
- **Tax:** customer prices include modeled VAT/GST where applicable. Net sales, tax collections, direct-input credits, remittances, cumulative taxable income, loss offsets, tax accrual, paid tax, and restricted reserves are separate. The game uses accelerated settlement checkpoints rather than pretending its weeks are real filing dates.
- **Subsidies:** two explicitly fictional challenges require evidence, completed legal files, future eligible project costs, matching finance and a multiweek review. Applying is not receiving cash. Grants can be declined; qualifying reimbursement is company grant income rather than customer revenue or equity financing. The in-app official links describe actual programs with different terms.
- **Existing saves:** version-1 campaigns migrate without changing past cash, ownership, notes, decisions, or historical ledger amounts. Country rules start prospectively, with a short transition grace period.

The game models selected obligations, not every legal or tax rule. Primary-source references and the full assumptions are included in the **City hall → Country briefing** dossier and [src/countries.js](src/countries.js).

## Game controls

Drag the world to explore; use the camera controls or mouse wheel to zoom. Select a plot to build or upgrade. Use **Build / Crew / Supply / Market / Contracts / Plan**, or keys **1–6**, to manage the district. **Escape** closes controls. Switch to **Founder district** to visit the original learning landmarks. The HUD dock opens objectives, the business blueprint, city hall, journal, and codex. Keyboard shortcuts: **H** world, **M** objectives, **B** blueprint, **L** city hall, **J** journal, **C** codex, **?** help. Shortcuts pause while typing or making a modal decision. Sound is off until enabled. Reduced-motion preferences are respected.

## The learning loop

1. Inspect cash, customer evidence and the supply-chain constraint. Check construction, deliveries and deadlines in Plan.
2. Choose a hypothesis and compare an experiment’s three approaches.
3. Commit founder experiments and up to three management orders. Allocate people, build the relevant capacity, and order stock with lead time.
4. Update your canvas or capture a reflection. Read the relevant field guide when useful.
5. Close the week. Review fulfillment, missed promises, inventory, operating results, tax and cash separately. Buildings open, research advances and rivals adapt.
6. Respond to any founder moment, then decide what the evidence suggests doing next.

Reaching week twelve ends the season. Available cash of zero or less at a weekly close ends it earlier; protected tax reserves cannot fund experiments. Both outcomes produce a debrief. Running out of cash is an opportunity to inspect decisions, not a judgment of the learner.

## Research and teaching design

The curriculum draws from **Strategyzer**, **Steve Blank**, **Eric Ries / The Lean Startup**, the **U.S. Small Business Administration**, **Y Combinator**, and the **Federal Trade Commission**. Eleven primary-source pages were retrieved and checked during development. Each lesson cites its sources, and the playbook contains the full reference list.

The simulation’s numerical parameters are fictional teaching choices. They are not fitted to those sources, real market data, or an estimated probability of startup success. The country source module adds official government and regulator references for five jurisdictions. All three ventures use a simplified weekly subscription model to make the connections legible. The in-app “How the simulation works” dialog documents the rules and their limits.

See [RESEARCH-SLG.md](./RESEARCH-SLG.md) for the SLG/SIM research, design, exact rules and resolution order. See [DESIGN.md](./DESIGN.md) for the curriculum map, exact model, tradeoffs, source list, and facilitator prompts.

## Structure

| File                                     | Responsibility                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/simulation.js`                      | District orders, construction, adjacency, staff, inventory, supply, contracts, rivals and save validation                       |
| `src/components/StrategyWorld.jsx`       | Phaser city-builder scene with original procedural isometric art and accessible plot pins                                       |
| `src/components/StrategyDistrict.jsx`    | Persistent forecast, six management panels, planning calendar and objectives                                                    |
| `src/engine.js`                          | Pure state transitions, experiment definitions, events, accounting, save validation, milestones, quiz questions, and assessment |
| `src/curriculum.js`                      | Eight research-backed lessons and eleven references                                                                             |
| `src/components/GameWorld.jsx`           | Phaser scene, camera, hit areas, graphics feedback, responsive rendering, and accessible location pins                          |
| `src/components/WorldScene.jsx`          | Original isometric level artwork rendered as a Phaser texture                                                                   |
| `src/components/GameExperience.jsx`      | Fullscreen game HUD, missions, location console, dossiers, and controls                                                         |
| `src/components/CountryPolicy.jsx`       | Operating obligations, tax office, conditional grants, and official country briefings                                           |
| `src/countries.js`                       | Official facts, explicit scenario assumptions, country rules, tax reserves, and readiness                                       |
| `src/App.jsx`                            | Workspace navigation, state persistence, notifications, and journal export                                                      |
| `src/components/PwaAvailability.jsx`     | Offline readiness, native installation, connectivity, and player-controlled updates                                             |
| `.github/workflows/pages.yml`            | Verified build and GitHub Pages deployment with the correct repository base path                                                |
| `src/components/Dashboard.jsx`           | Founder dashboard, real-history chart, and venture signals                                                                      |
| `src/components/Views.jsx`               | Journey, canvas, economics ledger, journal, and playbook                                                                        |
| `src/components/GameModal.jsx`           | Experiment decisions, weekly reports, lessons, quizzes, onboarding, and final reflection                                        |
| `src/components/ui.jsx`                  | Accessible dialog, focus management, icons, and shared components                                                               |
| `src/components/VentureIllustration.jsx` | Original self-contained SVG campus illustration                                                                                 |
| `tests/simulation.test.js`               | Stock and bank reconciliation, all fifteen country/venture seasons, construction, labor, contracts and fresh-start viability    |
| `tests/strategy.spec.js`                 | Real plot building, assignments, deliveries, contracts, camera controls, mobile panels and accessibility                        |
| `tests/engine.test.js`                   | Accounting, unlocks, lifecycle, save recovery, and nine complete venture/funding combinations                                   |
| `tests/game.spec.js`                     | Browser interactions, a complete season, persistence, mobile layout, keyboard use, and export                                   |
| `tests/pwa.spec.js`                      | Production manifest, scoped assets, offline reloads and gameplay, and local persistence                                         |

## Verification

The engine and country suites cover core decision options, country-specific legal gates, tax accrual and settlement, VAT/GST accounting, conditional grant approvals and rejections, save migration, every event response, cumulative cash reconciliation, all three financing choices for all three ventures, dilution, cash exhaustion, capacity, churn, bounded improvements, and corrupted saves. Regression tests protect cent-based break-even rounding and equity grants.

Browser checks exercise all five views, actual experiment execution, the full twelve-week season, founder moments, canvas editing, correct quiz answers, personal notes, file downloads, new venture setup, reload persistence, unavailable local storage, mobile navigation, and dialog focus restoration. Accessibility scans cover the main views and learning dialogs. Respect for reduced motion and responsive layouts are included.

DM Sans and Manrope are included under the SIL Open Font License; their licenses are in `public/fonts/`. Interface icons come from Lucide.

The original art is two-dimensional isometric geometry rendered by Phaser. The default strategy scene uses engine graphics and game objects for lots, buildings, cranes, people and vehicles; the founder map uses the original illustrated district. The game engine provides its render loop, real camera transforms, pointer controls, location hit areas, tweens, and feedback. The full Phaser chunk is included in the production precache for offline play.
