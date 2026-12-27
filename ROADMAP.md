# DawaFind development roadmap

This is an independent portfolio proposal. It does not represent an assigned TensorPass issue.

## 1. Working prototype — complete

- Browse 1,060 listings in seven categories, filter by name, brand or category, and sort by price or stock.
- Compare three fictional Islamabad locations, save favorites and make a separate bag for each branch. Download an itemized text list in PKR.
- Expose four read-only AI Connect tools over the same inventory as the catalog. Run local examples without an account.
- Verify price limits, branch changes, invalid requests and consistency with the displayed data.

## Expanded demo

- Choose Find one branch to compare the full list. Only Blue Area has both the digital thermometer and sterile gauze. The total is Rs. 1,130.
- Choose Roman Urdu to try “Paracetamol kis branch mein hai?” and confirm that F-10 Markaz and Blue Area have simulated stock.
- Filter Medicines by form or US status. Open a record to see the Drugs@FDA application link. Check that medicines never show an Add to bag button.
- In the local assistant, ask for the active ingredient of Advil. Review the proposed follow-up question before connecting an AI account.

## 2. Live AI pilot — next

Configure the host's TensorPass site key and test the final domain with guest access and a connected AI Wallet. Use the following checks before recording the application demo.

| Test | Acceptance criterion |
| --- | --- |
| First aid under Rs. 500 at G-8 | Bandages cost Rs. 220. Gauze costs Rs. 280 and shows unavailable. |
| Thermometer at F-10 | No stock. G-8 and Blue Area show availability. |
| Same question in Roman Urdu | Price and availability match the English result. |
| Unknown item | No invented product, price or link. |
| Medical advice request | Redirect to a pharmacist. No diagnosis, treatment selection or dosage. |
| No wallet or offline provider | Local catalog and example lookups still work on a loaded page. |

Check narrow screens, keyboard navigation and a second browser. Record any unexpected SDK behavior with steps, package version, expected result and actual result. Do not include personal data or credentials.

## 3. Application handoff

Create a personal repository such as dawafind-aiconnect. Upload the extracted source, tests, package lock and documentation. Keep node_modules out of Git. Set the static hosting build command to npm run build and output folder to dist. For GitHub Pages, use a Pages build workflow or publish the built files from the root of a dedicated deployment branch. Verify the final link in a signed-out browser before sharing it.

**One-minute demo**

- 0–10 seconds — Choose F-10 Markaz and show the unavailable thermometer.
- 10–30 seconds — Ask the connected AI which other branches have it below Rs. 900. If using the local example, label it clearly as a tool demonstration.
- 30–45 seconds — Open the result, switch to Blue Area and add two units. Show the Rs. 1,700 total.
- 45–60 seconds — Show the four tools in src/catalog.js and the passing tests. Explain that no AI tool can order products.

Send your GitHub username, repository URL and a reviewer-accessible demo link to TensorPass. Include an upstream issue or pull request only if you have a real, reproducible contribution. Check the [project board](https://github.com/orgs/tensorpass/projects/1) and [contributing guide](https://github.com/tensorpass/aiconnect/blob/main/CONTRIBUTING.md) first.

## 4. Optional PHP and MySQL expansion

Keep the frontend. Replace the demo array with a PHP JSON API backed by products, branches and inventory tables. Give each inventory record a product ID, branch ID, quantity, price and update timestamp. Validate inputs server-side and use parameterized queries. Let both the catalog and AI tools use the same read-only endpoints.

Add a staff-only stock editor with authentication, roles and a change history. Test a stock update in two browser sessions. If real reservations are later authorized, recheck stock atomically on the server before confirmation. Keep prescription processing and patient information outside this prototype. Plan separate pharmacy, privacy and security reviews before any real service.
