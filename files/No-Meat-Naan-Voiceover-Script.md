# No Meat Naan Inventory voiceover script

Copy the narration under each heading into your voice generator. The time ranges match the silent MP4. Keep each clip within its chapter and pad any spare time with silence.

## 00:00.000–00:34.087 · Start here

Welcome to No Meat Naan Inventory. This walkthrough follows the same sequence you will use at the cafe, from setting up the first ingredient to checking the end of day reports.

We will use a small sample menu with Brownies and Masala Chai. All training quantities, prices and sales are examples. Enter your own measurements and figures when working in the live app.

If you are working the counter, jump to Taking orders. If you manage stock or production, start with the setup and follow the example through to closing.

## 00:34.087–01:10.518 · Sign in and find your pages

Open the cafe inventory website and use the account assigned to you by the owner. A manager or owner can open Staff and give each colleague a separate account.

Counter staff can enter orders and stock movements. The kitchen account lands on the Kitchen board. Owners and managers can also see costing and sales figures.

Use the language selector on the sign-in screen or in the header to switch between English, Hindi and Marathi. Every main page has a section called How this page works. Expand Step-by-step guide whenever you need the instructions for that screen.

## 01:10.518–01:52.414 · Create the ingredient list

Go to Ingredients and add flour, butter, sugar, cocoa, milk, tea and any packaging you want to track. Give each item a name people recognise, and add the brand if it helps with buying.

Pick a measurement type first. A kilogram of flour is a weight purchase unit with one thousand grams in each unit. A litre of milk has one thousand millilitres. A tray of thirty eggs is a count unit.

Set the low stock threshold using the purchase unit displayed on the form. For example, set one kilogram on a flour record that is bought by the kilogram. The app uses that figure to flag the shelf when it reaches the threshold.

## 01:52.414–02:44.749 · Import from Excel

To add a list from Excel, open Import stock file and download the template. Keep the eight headings. Excel workbooks should be saved as CSV UTF-8. Each file supports up to one hundred ingredient rows.

Use catalogue mode to set up ingredient names. Use opening stock for goods you already own. Use delivery mode for a new purchase that just arrived.

Put quantity in the purchase unit. For one point two five kilograms worth one hundred twenty five rupees, enter one point two five as the quantity and one hundred twenty five as the total cost.

Enter a reference, preview the results and fix any flagged row before confirming. An identical file, mode and reference are treated as a retry. Give a genuinely separate delivery its own reference.

## 02:44.749–03:28.320 · Record opening stock

Before the first sale, count what is physically on the shelf. Use Opening stock and valuation to enter that quantity and its verified total value. In this example, two kilograms of flour have a total value of one hundred twenty rupees.

Opening stock establishes a starting balance without showing up as a new purchase on the daily report. Use a real value based on the cafe's records. The app treats unknown value and a genuinely free item differently.

If positive stock already exists with an unknown value, entering the exact current quantity lets you value it without adding another quantity to stock. A physical count discrepancy belongs in a separate adjustment.

## 03:28.320–04:13.336 · Enter deliveries and check stock

When a delivery arrives, open Stock receipt. Enter the supplier if available, then add each item, the quantity received, and the total amount paid for that line. Save the invoice lines together.

Here, we already have two kilograms of flour valued at one hundred twenty rupees. Another kilogram costs ninety rupees. The shelf now holds three kilograms valued at two hundred ten rupees. Its weighted cost is seventy rupees per kilogram.

Use Low stock to plan what to buy. Use Movement history to trace the receipt, the current balance and later deductions. A negative balance is a prompt to check for a missing receipt, a measurement error or a count issue.

## 04:13.336–05:00.226 · Build recipes and set yields

Open Recipes and costing and choose New recipe. Enter Brownies, a count yield of twenty-four pieces, and how many minutes a full batch takes.

Add the ingredients one at a time in the measurement shown. For example, six hundred grams of flour, four hundred fifty grams of butter, seven hundred fifty grams of sugar and two hundred forty grams of cocoa.

If cocoa has five percent line wastage, the app plans to issue two hundred fifty-two grams of cocoa. The batch yield is the usable output. Use the measured number of good pieces when logging production.

Use a sub-recipe when an item uses another preparation. A bun, for example, can use a weighed quantity of already prepared dough.

## 05:00.226–05:46.591 · Read costs by ingredient

Open a saved recipe to see the ingredient-by-ingredient breakdown. At seventy rupees per kilogram, six hundred grams of flour contributes forty-two rupees to the batch.

If all material inputs total four hundred eighty rupees and the expected batch makes twenty-four pieces, the planned material cost is twenty rupees per piece.

The Hourly rates settings can add labour and kitchen costs to the estimated recipe cost, using preparation time. If you have not priced one of the ingredients, the app flags the missing cost. Check the purchase or opening valuation.

For pricing decisions, use the what-if control to try a different ingredient rate. This leaves the real purchase and stock history intact.

## 05:46.591–06:34.997 · Prepare the menu and tax setting

From the recipe, open Portions and selling prices. Add the menu name, the serving quantity, its price and its stock policy.

Brownies are prepared in advance. Enable Hold in stock on the recipe, then select Prepared item on the menu entry. An order takes the finished Brownie from that shelf.

For Masala Chai, choose Made when ordered. Confirming the order uses milk, tea, sugar and a cup from the recipe. Enter chai through Orders to keep the deduction to one pass.

An owner or manager also needs to open Sales settings. Select no tax, tax included, or tax added, as the cafe's verified treatment requires. The app requires an explicit choice before it will confirm orders.

## 06:34.997–07:24.127 · Record daily production

Open Daily production. Choose the date the kitchen made the batch, select Brownies, and record how many batches were made. A batch can be entered for a past day.

If the recipe plans twenty-four pieces and the kitchen measures twenty-two good pieces, enter twenty-two as the actual usable yield. This saves the shortage against the plan.

Using the example batch cost of four hundred eighty rupees, twenty-two usable pieces produce a shelf material cost of roughly twenty-one rupees and eighty-two paise per piece, before any averaging with old shelf stock.

The batch takes its inputs from stock. A stocked product adds the usable pieces to the shelf. If the entire batch really burnt, record zero output so that the consumed ingredients are accounted for.

## 07:24.127–08:10.543 · Correct batches, counts and waste

If you typed the wrong output on a batch, use Correct this batch and enter a reason. When the stock history permits it, the app reverses that entry. The original remains visible and the effective report excludes it.

If a later movement has already touched stock used by that batch, the app can refuse the reversal. In that situation, have the owner review Movement history and record the appropriate correction.

If a physical count differs, recount it and use Adjustment or wastage with the correct reason. For stock that spoiled or was dropped, record the actual waste.

A shortfall already captured in the measured yield belongs to that batch. A separate waste entry is for material genuinely lost outside that recorded yield.

## 08:10.543–08:59.363 · Take a counter order

At the counter, open Orders and choose New order. Select dine-in, takeaway or delivery. For delivery, enter the customer phone and address.

Add one Brownie and two Masala Chai. Review the items, serving quantities, subtotal, tax and final total before confirming.

Choose unpaid if the money has not arrived. Choose cash if you have received it. For an external payment, enter the reference after confirming receipt in that payment service.

Confirm once. The app records a bill and deducts one Brownie from prepared stock and two servings of chai ingredients. The confirmed order keeps its saved quantities, price, tax and material cost even if ingredients or menu prices change later.

## 08:59.363–09:41.509 · Run the kitchen and share tracking

Kitchen staff open the Kitchen board and work through the oldest active orders. You can move an order to In kitchen, then Ready. Use Baking and Out of oven for items where those steps are useful.

For delivery, mark the order Out for delivery before completing it. For counter service, complete it when handed over.

Moving the status does not use ingredients again. The stock entry already happened when the order was confirmed.

From the bill, use Print bill to open the print dialog, or copy the tracking link for the customer. The tracking page shows item and status progress. Share that link only with the intended recipient.

## 09:41.509–10:22.615 · Record payments, refunds and cancellations

Open the order to record an additional payment or a part-payment. If the remainder arrives tomorrow, record it tomorrow so the payment report shows the day the money actually moved.

To cancel, enter a reason. Before preparation, the app can restore the stock if no later movement has touched it. After preparation has started, used material stays consumed. The sales report shows that cancellation material cost.

If you already returned money to the customer, an owner or manager can record the refund. The app records cash or external payment events. It does not charge the customer or send money back to them.

## 10:22.615–11:07.305 · Reconcile daily production and usage

At close, open Daily reports and select the working date. Start with the deliveries and amounts paid. Then check each recipe's batch count, planned yield, actual yield and recorded input cost.

Use the recipe selector to inspect one item's production and usage. Purchases and extra wastage still show the whole day.

The material section totals ingredients consumed by batches. For made-to-order usage, such as milk deducted when you confirm chai, open Movement history and look at the day's order movements.

Use Download CSV to keep the selected day's report. If a batch was reversed, you can still find it in the individual production history.

## 11:07.305–11:54.756 · Read the sales report

Open Sales reports and choose a date range. You can check today, a week, or a custom range. The example here is from the thirty-day simulation.

Completed sales use the order's creation date and exclude tax. The cost column uses the saved material cost from each completed sale. The material margin subtracts those costs. Review wages, rent, refunds and other expenses separately when judging profit.

Payments and refunds are listed by the date they were entered. A payment for yesterday's order can therefore appear in today's payment section.

Download the CSV if you want to review the same totals in Excel. A missing recorded ingredient cost will leave that sale's margin unknown.

## 11:54.756–12:43.041 · Daily checklist for staff

Before the first day, make sure the real ingredients, opening quantities, menu prices and confirmed tax settings are in place. Ask each staff member to sign in with their own account and practise the part they will use.

At opening, check Low stock and enter any deliveries. Record batches with their measured yields. During service, confirm each order once and let the kitchen mark its progress.

At close, count important stock, record confirmed waste and reconcile the daily report with invoices and batch notes. Compare recorded payments with your actual cash and external receipts.

Use the on-page tutorials when you need a reminder. Begin with one complete shift and check the figures against the cafe's physical records.
