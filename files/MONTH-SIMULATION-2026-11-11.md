# No Meat Naan 30-day cafe simulation

The trial covered 12 October to 10 November 2026 in Asia/Kolkata. It started from a newly migrated local PostgreSQL database with empty business tables. The fixture used a synthetic menu, a 5% exclusive tax setting, and a disposable owner, manager, counter user, and kitchen user. App writes ran through the same functions the operator forms use. The compiled local app was used to verify selected pages and CSV downloads. The live Netlify and Supabase environment received zero writes.

## Month totals

| Measure | Result |
| --- | ---: |
| Orders entered | 664 |
| Completed / cancelled / open | 654 / 9 / 1 |
| Servings sold on completed orders | 1,429 |
| Opening stock valuation | ₹12,638.00 |
| Five deliveries, 38 receipt lines | ₹24,288.00 |
| Completed sales excluding tax | ₹1,23,882.00 |
| Recorded material cost of completed sales | ₹19,532.55 |
| Material margin before refunds | ₹1,04,349.45 |
| Payments recorded | ₹1,30,935.00 |
| Refunds recorded | ₹858.90 |
| Net payments recorded | ₹1,30,076.10 |
| Material cost retained on post-preparation cancellations | ₹99.88 |

Sales and material margin use completed orders and their saved prices and costs. Payments and refunds use the dates they were entered and include tax where charged. The margin excludes labour, overhead and other operating expenses. Payment records used simulated cash and external references.

| Menu item | Servings sold | Ex-tax sales | Recorded material cost |
| --- | ---: | ---: | ---: |
| Brownies | 372 | ₹42,702.00 | ₹7,274.77 |
| Butter Buns | 499 | ₹44,910.00 | ₹2,561.74 |
| Masala Chai | 558 | ₹36,270.00 | ₹9,696.04 |

| Produced item | Effective runs | Expected output | Measured output |
| --- | ---: | ---: | ---: |
| Bun Dough | 30 | 60,000 g | 59,760 g |
| Brownies | 31 | 744 pieces | 708 pieces |
| Butter Buns | 30 | 720 pieces | 702 pieces |

The brownie total includes a burnt batch with zero output. A separate incorrect yield was reversed and re-entered. The reversal stayed visible in history and was excluded from the production totals.

## Verification

- Opening-stock CSV import, five replenishments with price changes, a rejected invalid receipt, retry handling, one stock-count adjustment, 65 recorded waste entries, and threshold alerts on six days.
- Daily prepared stock, dough used as a component, chai made to order, measured yields, recipe wastage, 98 completed deliveries, and retained stock consumption after preparation began.
- Five cancellations restored stock before preparation. Four cancellations after preparation retained the material cost and received recorded refunds. Five part-payments were completed the next day, and excess payment was rejected. One unpaid open order remained at month-end.
- An independent calculation matched quantities and weighted costs for 13 stock records at each close, for 390 comparisons. All 13 month-end balances matched a full rebuild from the stock ledger. The ledger contained 3,877 movements.
- All 30 daily purchase, production, ingredient-usage, wastage, order-date and sales reports matched expected figures. The recipe filter and per-item sales totals matched independently. Earlier order snapshots still matched after the brownie price and chai recipe changed.
- The compiled production build passed using Webpack on this PC after the default Turbopack build failed locally. The separate regression suite passed 397 tests with zero skipped. The compiled HTTP checks covered four roles, daily and sales reports in English, Hindi and Marathi, CSV totals, the Brownies ingredient cost breakdown, and public tracking.

## Findings for the trial

- **Direct sales-report URL for counter staff.** The compiled app refused access and returned HTTP 500. Sales figures were withheld. A clear access-denied response would give staff better feedback.
- **Material usage is shown in two places.** Daily Report totals batch production usage. Stock Movement History records POS deductions, including ingredients used by made-to-order chai. A combined day total for both is unavailable in the Daily Report.
- The simulation used a local database and scripted daily activity. The cafe’s actual recipe setup, connection, devices, printers, and staff workflow remain to be exercised during the live trial.

## Daily results

The yield columns show actual output. Completed orders and servings exclude open and cancelled orders. The purchase column excludes opening stock.

| Date | Completed orders | Servings sold | Brownies (pieces) | Butter buns (pieces) | Bun dough (g) | Purchases (₹) | Ex-tax sales (₹) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2026-10-12 | 18 | 40 | 23 | 23 | 1,970 | 0.00 | 3,400.00 |
| 2026-10-13 | 19 | 42 | 24 | 24 | 2,015 | 0.00 | 3,600.00 |
| 2026-10-14 | 19 | 42 | 25 | 22 | 1,945 | 0.00 | 3,600.00 |
| 2026-10-15 | 20 | 44 | 22 | 25 | 2,040 | 0.00 | 3,730.00 |
| 2026-10-16 | 22 | 48 | 24 | 23 | 1,990 | 0.00 | 4,085.00 |
| 2026-10-17 | 26 | 56 | 23 | 23 | 1,970 | 5,662.00 | 4,790.00 |
| 2026-10-18 | 27 | 58 | 24 | 24 | 2,015 | 0.00 | 4,990.00 |
| 2026-10-19 | 20 | 43 | 25 | 22 | 1,945 | 0.00 | 3,665.00 |
| 2026-10-20 | 20 | 45 | 22 | 25 | 2,040 | 0.00 | 3,865.00 |
| 2026-10-21 | 22 | 48 | 24 | 23 | 1,990 | 0.00 | 4,085.00 |
| 2026-10-22 | 17 | 38 | 23 | 23 | 1,970 | 4,772.00 | 3,200.00 |
| 2026-10-23 | 19 | 42 | 24 | 24 | 2,015 | 0.00 | 3,600.00 |
| 2026-10-24 | 28 | 60 | 25 | 22 | 1,945 | 0.00 | 5,145.00 |
| 2026-10-25 | 29 | 62 | 22 | 25 | 2,040 | 0.00 | 5,320.00 |
| 2026-10-26 | 21 | 47 | 24 | 23 | 1,990 | 0.00 | 4,128.00 |
| 2026-10-27 | 18 | 40 | 23 | 23 | 1,970 | 5,813.00 | 3,490.00 |
| 2026-10-28 | 19 | 42 | 24 | 24 | 2,015 | 0.00 | 3,699.00 |
| 2026-10-29 | 19 | 41 | 25 | 22 | 1,945 | 0.00 | 3,555.00 |
| 2026-10-30 | 21 | 46 | 22 | 25 | 2,040 | 0.00 | 4,038.00 |
| 2026-10-31 | 30 | 64 | 24 | 23 | 1,990 | 0.00 | 5,628.00 |
| 2026-11-01 | 25 | 55 | 23 | 23 | 1,970 | 4,261.00 | 4,860.00 |
| 2026-11-02 | 19 | 42 | 24 | 24 | 2,015 | 0.00 | 3,699.00 |
| 2026-11-03 | 20 | 43 | 25 | 22 | 1,945 | 0.00 | 3,764.00 |
| 2026-11-04 | 21 | 46 | 22 | 25 | 2,040 | 0.00 | 4,038.00 |
| 2026-11-05 | 21 | 46 | 24 | 23 | 1,990 | 0.00 | 3,984.00 |
| 2026-11-06 | 18 | 40 | 23 | 23 | 1,970 | 3,780.00 | 3,490.00 |
| 2026-11-07 | 26 | 57 | 24 | 24 | 2,015 | 0.00 | 5,069.00 |
| 2026-11-08 | 28 | 60 | 25 | 22 | 1,945 | 0.00 | 5,289.00 |
| 2026-11-09 | 21 | 46 | 22 | 25 | 2,040 | 0.00 | 4,038.00 |
| 2026-11-10 | 21 | 46 | 24 | 23 | 1,990 | 0.00 | 4,038.00 |
| **Total** | **654** | **1,429** | **708** | **702** | **59,760** | **24,288.00** | **1,23,882.00** |
