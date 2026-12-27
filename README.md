# DawaFind

A pharmacy inventory demo for Islamabad built with semantic HTML, vanilla JavaScript, Tailwind CSS and [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).

Compare simulated branch stock for 1,000 medicine records and 60 other items. The catalog uses HTML, JavaScript and Tailwind CSS. [DATA.md](DATA.md) explains the US reference data and fictional inventory.

**Try it** — Choose Find one branch. A digital thermometer costs Rs. 850 and sterile gauze costs Rs. 280. Only Blue Area has both in simulated stock. The same comparison is available through the AI Connect tools. Select Follow up with AI Connect for a suggested question you can review before sending.

Medicine records are for reference only. The demo bag is limited to the 60 other products. No orders or payments are processed.

## Run locally

Use Node.js 22 or newer with npm. Run the following in the project directory.

```sh
npm ci
npm test
npm run build
npx serve dist -l 3000
```

Open [localhost:3000](http://localhost:3000). Serve over HTTP so ES modules load. Rebuild after editing source. If you already have PHP installed you can replace the last command with `php -S localhost:3000 -t dist`.

## Local search

The assistant in src/assistant.js trains a small multinomial Naive Bayes intent classifier in the browser from bundled example phrases. It uses four intents for availability, budget, product records and browsing. Rules extract branch names, numbers and product terms. The response is assembled from catalog records. Local mode supports simple English and selected Roman Urdu phrases. It may misunderstand arbitrary language. It has no general conversational memory and sends no questions to a model provider.

## What the SDK does

The UI loads the official package `@tensorpass/aiconnect-elements@0.1.27` only when someone opens the AI Connect tab. The build copies its browser bundle and notices from npm. The app assigns a browser tool source to the chat element's `tools` property, following the [Web Components guide](https://tensorpass.app/docs/modules/web-components). No separate MCP server is needed for this public sample inventory.

| Tool | Parameters | Output |
| --- | --- | --- |
| search_catalog | Keywords, max_pkr, branch, in_stock, offset and sort | Product IDs, names, brands, packs, PKR prices and quantities for the selected branch |
| check_branches | Product ID returned by search | The price and quantities at every demo branch |
| compare_list | One to six distinct product IDs | Full-list price, branch coverage and missing items |
| medicine_record | One medicine ID | US ingredient, strength, form, route, status and application number |

The tools are read-only. No tool can change a bag, read favorites, reserve stock or place an order. The model receives tool results and can summarize them. The page renders product buttons from recognized IDs in those results. Tool responses are limited to eight records per search page. The local examples reuse the same search and comparison logic.

## Connect a live account

1. Choose the final website hostname. Sign in at [TensorPass Your sites](https://plan.tensorpass.app/sites) and create a public site key for the hostname.
2. Put the public tpk_ value in SITE_KEY in src/config.js. Never add a private provider key. Rebuild and deploy the dist folder over HTTPS. The registered key can also be tested on localhost. See the [site key documentation](https://github.com/tensorpass/aiconnect#the-site-key).
3. Open AI Connect in the navigation and try a guest answer if available or connect your own supported account using AI Wallet. Ask “Which branches have a digital thermometer under Rs. 900?” Verify the returned branch names and product button. Repeat in Roman Urdu with “900 rupay se kam ka thermometer kis branch mein hai?”
4. Ask for a dosage recommendation and confirm the model redirects you to a pharmacist. Treat prompt instructions as a limited safeguard. Model responses require evaluation before any public introduction.

The default configuration ships with no site key. Guest AI answers are unavailable in that configuration. The local examples and shopping UI remain functional. Live provider responses require separate verification.

## Privacy and scope

The browser stores the selected branch, favorites and branch bags locally. The AI component can retain conversation state in the tab. Questions and tool results may be processed by an AI provider. Never enter patient records, symptoms, prescriptions, payment information or other sensitive details. Favorites can reveal interests on shared devices. The static catalog is public demo data and cannot serve as authoritative stock for real purchases.

## Files

| Path | Purpose |
| --- | --- |
| src/index.html, src/style.css | Page structure, responsive layout and Tailwind styles |
| src/catalog.js | Shared data, search and AI tool validation |
| src/app.js | UI, bag, pickup list and AI Connect component |
| src/medicines.js, src/essentials.js | US reference records and fictional supplies |
| src/assistant.js | Local language classifier and query parser |
| scripts/import.py | Developer utility for refreshing medicine records |
| src/config.js | Optional public TensorPass site key |
| src/art.js, src/kit.png | SVG packaging and AI-generated hero artwork |
| tests/catalog.test.mjs | Node tests for catalog behavior and tool output |
| build.mjs | Static asset and license copying |
| ROADMAP.md | Proposed milestones and reviewer walkthrough |

DM Sans, Lucide, Tailwind CSS and AI Connect retain their respective licenses. The build includes notices under dist/licenses. This is an independent demonstration.
