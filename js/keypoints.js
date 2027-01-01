/* Key points check: closes each weekly lab with that week's main ideas.
   Each point has one quick question; every choice explains itself.
   Written for the labs: not taken from the Canvas quizzes, the class deck,
   or the recap practice. Nothing is stored or sent.
   Usage: <section data-keypoints="w01"></section> */
(function (root) {
  'use strict';
  // [choice, feedback, true if right]
  const POINTS = {
    w01: { recap: 'w01', points: [
      { point: 'Services are used as they are produced.', q: 'Three Cowford Logistics vans sit idle on a slow Tuesday. Can Logistics use that time to get ahead on Friday\'s deliveries?', options: [
        ['Yes, it can build up deliveries like inventory', 'A finished delivery cannot be put on a shelf. Goods can be made ahead; services cannot.'],
        ['No, Tuesday\'s idle van hours are gone', 'Delivery is a service, so unused capacity is lost. That is why service operations work so hard to match capacity to demand.', true],
        ['Yes, if it buys more vans', 'More vans add capacity on both days. They still do not carry Tuesday\'s unused hours to Friday.']] },
      { point: 'Qualifiers get you considered. Winners get you chosen.', q: 'Every brewery a distributor will talk to holds a food-safety license. It buys from Cowford Brewery because Cowford restocks within a day. What is one-day restocking?', options: [
        ['An order winner', 'It is the reason the distributor picks Cowford over the others on the list. The license, which everyone has, is the qualifier.', true],
        ['An order qualifier', 'A qualifier is what every brewery needs just to be considered. Here that is the license.'],
        ['A transformation input', 'Inputs are what goes into the process, such as labor and grain. Restocking speed is something the customer judges.']] },
      { point: 'Productivity is output divided by input.', q: 'Cowford Tech Services closed 360 tickets in 120 labor hours last month and 396 tickets in 110 hours this month. How much did labor productivity rise?', options: [
        ['10%', 'That is the rise in tickets alone. Productivity also counts the hours it took.'],
        ['0.6%', '0.6 is the change in tickets per hour (3.0 to 3.6). Divide it by the starting 3.0 to get a percent.'],
        ['20%', '360 ÷ 120 = 3.0 and 396 ÷ 110 = 3.6 tickets per hour. (3.6 − 3.0) ÷ 3.0 = 20%.', true]] },
      { point: 'Break-even assumes the costs stay put.', q: 'Above 5,000 cold brews a month, Cowford Coffee needs a second brewer that adds $6,000 a month in fixed costs. Price and variable cost stay the same. What happens to break-even?', options: [
        ['It stays at 4,391, because the contribution margin did not change', 'The margin is the same, but there are now more fixed costs for it to cover.'],
        ['It rises to 5,854', 'Fixed costs are now $24,000, and $24,000 ÷ $4.10 = 5,853.7, so 5,854. When a cost changes, calculate again.', true],
        ['It falls, because Coffee can make more', 'More capacity lets you sell more, but it does not make the volume you need any smaller.']] }
    ] },
    w02: { recap: 'w02', points: [
      { point: 'Volume and variety pick the process type.', q: 'Cowford Coffee roasts 40 pounds of one blend, cleans the roaster, then roasts the next blend. Which process type is this?', options: [
        ['Job shop', 'In a job shop, each order takes its own path. Here the same blends repeat through the same roaster.'],
        ['Continuous', 'A continuous process never stops to change over. This one does, after every blend.'],
        ['Batch', 'Similar items run together, then the equipment changes over. That is a batch process.', true]] },
      { point: 'Time for one unit is not the pace of the line.', q: 'A process has three steps of 6, 10, and 4 minutes, with one person at each. Which pair is right?', options: [
        ['Throughput time 20 minutes, cycle time 10 minutes', 'One unit takes 6 + 10 + 4 = 20 minutes, but a finished unit comes off every 10 minutes, the pace of the slowest step.', true],
        ['Throughput time 10 minutes, cycle time 20 minutes', 'These are swapped. Add the steps for throughput time; take the slowest step for cycle time.'],
        ['Both are 20 minutes', 'The next unit does not wait for the first one to finish every step. It only waits for the slowest step.']] },
      { point: 'The process should fit what you win on.', q: 'Cowford Tech Services wins custom network projects because it adapts to each client. A manager wants every project run through one fixed script, like an assembly line. What is the likely result?', options: [
        ['Lower cost and the same flexibility', 'Moving toward an assembly line lowers unit cost only at high volume, and it gives up flexibility to do it.'],
        ['A mismatch: it loses the flexibility clients pay for', 'Low volume and high variety fit a job shop. A rigid process works against the priority Tech Services wins on.', true],
        ['No effect, because process type is only for factories', 'Services have process types too. A help desk, a clinic, and a kitchen all make this choice.']] },
      { point: 'Layout follows the process.', q: 'Cowford Medical Supply packs one pouch in very high volume, but its machines are grouped by type, so pouches crisscross the floor. Which layout fits better?', options: [
        ['Product layout', 'One standard product in high volume calls for machines in the order the product needs them, with one-way flow.', true],
        ['Process layout', 'That is what it has now: machines grouped by function. It fits varied work, not one standard product.'],
        ['Fixed-position layout', 'That is for products too large to move, such as a building. A pouch is easy to move.']] }
    ] },
    w03: { recap: 'w03', points: [
      { point: 'Efficiency and utilization use different capacities.', q: 'A Cowford Fitness studio is designed for 200 members an hour, can realistically handle 160, and served 120. What is its efficiency?', options: [
        ['60%', '120 ÷ 200 = 60% is utilization, which compares with design capacity.'],
        ['75%', 'Efficiency compares actual output with effective capacity: 120 ÷ 160 = 75%.', true],
        ['80%', '160 ÷ 200 = 80% compares two capacities and never uses the actual output.']] },
      { point: 'Fix one constraint and another takes over.', q: 'Cowford Brewery upgrades its slowest station, the labeler, from 90 to 150 cans a minute. The filler runs at 110 and the packer at 130. How many cans a minute can the line make now?', options: [
        ['150', 'The labeler can do 150 now, but the filler cannot feed it that fast.'],
        ['130', 'The packer is faster than the filler. Look for the slowest station, not the last one.'],
        ['110', 'The filler is now the constraint. This is the fifth focusing step: repeat.', true]] },
      { point: 'Sometimes the market is the constraint.', q: 'A Cowford Logistics dock can load 1,300 parcels a day. Customers send 1,100. What would more dock capacity do?', options: [
        ['Add cost without adding sales', 'The dock is sales constrained. The next move is winning more orders, not adding doors.', true],
        ['Raise output to match the new capacity', 'Output cannot pass demand. Only 1,100 parcels arrive, whatever the dock can handle.'],
        ['Nothing, unless it is added at the slowest step', 'Even at the slowest step it would not help, because demand is already below capacity.']] },
      { point: 'Expected value is not the only rule.', q: 'Cowford Bakery can buy a van (gain $60,000 in a good year, lose $15,000 in a bad one) or rent one (gain $35,000 or $5,000). Which would a cautious, maximin manager choose?', options: [
        ['Buy, because $60,000 is the best result', 'Going for the best possible result is the optimistic rule, maximax.'],
        ['Rent, because its worst result is better', 'Maximin compares the worst results, −$15,000 and $5,000, and takes the better one.', true],
        ['Neither, until the probabilities are known', 'Expected value needs probabilities. Maximin does not; it looks only at the worst case.']] }
    ] },
    w04: { recap: 'w04', points: [
      { point: 'Look for the pattern before you pick a method.', q: 'Cowford Brewery\'s sales climb every October and dip every January, year after year. Which demand pattern is this?', options: [
        ['Trend', 'A trend keeps moving one way over time. This rises and falls at the same times each year.'],
        ['Seasonal', 'The same rise and fall repeats at the same time each year.', true],
        ['Random', 'Random variation has no pattern you can plan around. This one you can put on a calendar.']] },
      { point: 'Alpha is the share of the miss you react to.', q: 'The forecast was 200 and actual demand was 240. With α = 0.25, what is the next forecast?', options: [
        ['210', '200 + 0.25 × (240 − 200) = 210. The forecast moves a quarter of the way toward what happened.', true],
        ['230', 'That puts 0.75 of the weight on the latest demand. With α = 0.25, only a quarter of the miss counts.'],
        ['240', 'That is the naive forecast, the same as setting α to 1.']] },
      { point: 'MAD shows the size of the misses. The tracking signal shows the direction.', q: 'Five errors in a row are +6, +4, +7, +3, and +5. MAD is 5. What does the tracking signal say?', options: [
        ['0: the errors are small, so the forecast is fine', 'Small errors can all point the same way. Add them with their signs before you divide.'],
        ['1: about average', 'That divides MAD by itself. The numerator is the running sum of errors, 25.'],
        ['5: the forecast is consistently too low', 'CFE is 25, and 25 ÷ 5 = 5, outside ±4. Demand keeps beating the forecast, so it is biased low.', true]] },
      { point: 'Compare methods on the same weeks.', q: 'Method A has a MAD of 8 over Weeks 4 to 8. Method B has a MAD of 6 over Weeks 7 and 8 only. Which is more accurate?', options: [
        ['Method B, because 6 is less than 8', 'Weeks 7 and 8 may simply have been easy weeks to forecast.'],
        ['You cannot tell yet', 'They were scored on different weeks. Score both on Weeks 4 to 8, then compare.', true],
        ['Method A, because it used more weeks', 'More weeks make a fairer test, but they do not make the method more accurate.']] }
    ] },
    w05: { recap: 'w05', points: [
      { point: 'Know the weak spot of each judgment method.', q: 'Four Cowford vice presidents meet in one room and settle on a sales forecast. The most senior one speaks first. Which problem would the Delphi method fix?', options: [
        ['They have no sales history', 'Delphi does not create history either. All judgment methods work without it.'],
        ['One strong voice can steer the group', 'Delphi keeps experts anonymous and repeats the rounds, so rank and confidence count for less.', true],
        ['They did not ask customers', 'Asking customers is market research. Delphi surveys experts.']] },
      { point: 'The slope is the change in Y for one more X.', q: 'Cowford Bakery fits: loaves sold per day = 420 − 40 × price in dollars. What does −40 mean?', options: [
        ['Each $1 increase goes with about 40 fewer loaves a day', 'The slope is the change in loaves for each one-dollar change in price, and the minus sign means they move in opposite directions.', true],
        ['The bakery sells 40 loaves at a price of zero', 'That describes the intercept, which is 420 here.'],
        ['Price explains 40% of loaf sales', 'The share of variation explained is R², not the slope.']] },
      { point: 'A strong fit does not prove a cause.', q: 'Ice cream sales near a Cowford Fitness studio and its outdoor class attendance have R² = 0.90. Should Fitness sponsor an ice cream truck to fill classes?', options: [
        ['Yes, ice cream explains 90% of attendance', 'It explains the variation in this data. That is not the same as causing it.'],
        ['Yes, if R² stays above 0.80', 'No value of R² proves cause and effect, however high.'],
        ['No, warm weather may drive both', 'Two things can move together because a third drives them. Look for the driver before you spend money.', true]] },
      { point: 'Stay near the data.', q: 'Cowford Fitness built a line from months when it spent $100 to $900 on ads. Now it plans to spend $5,000. How should it use the line?', options: [
        ['Plug in $5,000; the equation still works', 'The arithmetic works, but the line has never seen spending like that. The pattern may flatten or break.'],
        ['Treat the result with caution and test a smaller step first', 'Nothing in the data shows what happens at $5,000. Try a smaller increase, then refit the line.', true],
        ['Use only the intercept', 'The intercept is the forecast at zero spending, which is even less useful here.']] }
    ] },
    w06: { recap: 'w06', points: [
      { point: 'Services cannot build ahead.', q: 'Cowford Tech Services gets twice as many tickets in March. A planner suggests a level plan that closes extra tickets in January and stores them. What is wrong?', options: [
        ['Closed tickets cannot be stored', 'A March ticket does not exist in January. Services lean on chase options: schedules, part-time staff, overtime.', true],
        ['Level plans always cost more', 'Level plans are often cheaper when the product can be stored, as with sterile supplies.'],
        ['Nothing, if January is slow', 'A slow January gives you idle time, not finished March work.']] },
      { point: 'Offset by the lead time, backward.', q: 'Cowford Medical Supply needs 120 kits in week 6, and each kit takes 3 wipes. It has 100 wipes on hand and 60 arriving in week 4. Lead time is 2 weeks, lot-for-lot, no safety stock. What is the planned order release?', options: [
        ['200 wipes in week 8', 'The quantity is right, but adding the lead time orders the wipes after they are needed.'],
        ['360 wipes in week 4', 'The week is right, but 360 is the gross requirement. Subtract the 160 you have or expect.'],
        ['200 wipes in week 4', '120 × 3 = 360 gross. 360 − 100 − 60 = 200 net. Week 6 − 2 = week 4.', true]] },
      { point: 'Lot size trades ordering for holding.', q: 'The net requirement is 340 pouches, and the supplier ships only in lots of 200. What happens?', options: [
        ['It orders 340', 'That is lot-for-lot. This supplier only ships in lots of 200.'],
        ['It orders 400, and 60 carry into later weeks', 'Two lots cover the need. The extra 60 become on-hand inventory and reduce the next net requirement.', true],
        ['It orders 200 and stays 140 short', 'The order has to cover the full net requirement, so one lot is not enough.']] },
      { point: 'Lateness can be negative. Tardiness cannot.', q: 'A Cowford Bakery order finishes at hour 9 and is due at hour 12. What are its lateness and tardiness?', options: [
        ['Lateness −3, tardiness 0', 'Completion minus due date is 9 − 12 = −3, so it is early. Tardiness counts only late hours, so it is 0.', true],
        ['Lateness 3, tardiness 3', 'That treats an early order as a late one. Subtract the due date from the completion time.'],
        ['Lateness 0, tardiness 0', 'It is not tardy, but its lateness is −3. The sign tells you it finished early.']] }
    ] },
    w08: { recap: 'w08', points: [
      { point: 'Match the chain to the uncertainty.', q: 'Cowford Fitness launches a clothing line. Nobody knows which designs will sell, but several reliable local printers can make them. Which design fits?', options: [
        ['Efficient', 'Efficient chains fit steady, predictable demand. Here demand is the unknown.'],
        ['Risk-hedging', 'Risk-hedging protects against unstable supply. These printers are reliable.'],
        ['Responsive', 'Demand is hard to predict and supply is stable, so speed and flexibility matter most.', true]] },
      { point: 'Integration has a direction.', q: 'Cowford Bakery buys the mill that supplies its flour. What kind of move is this?', options: [
        ['Forward vertical integration', 'Forward means moving toward customers, such as opening a shop.'],
        ['Backward vertical integration', 'The mill is upstream, a supplier. Owning more of the chain in that direction is backward integration.', true],
        ['Outsourcing', 'Outsourcing hands a step to an outside company. The Bakery just brought one inside.']] },
      { point: 'Goods in transit are inventory too.', q: 'Cowford Coffee uses 300 cups a day and owns each shipment from the moment it leaves the supplier. Lead time is 20 days. How many cups are in the pipeline on average?', options: [
        ['6,000', 'Daily demand × lead time = 300 × 20 = 6,000 cups you own but cannot use yet.', true],
        ['3,000', 'Dividing by two is for cycle inventory (Q ÷ 2). Pipeline inventory is not halved.'],
        ['0, because they have not arrived', 'You own them in transit, so you pay to carry them.']] },
      { point: 'Cheap design, short customers?', q: 'Hospitals ordered 5,000 kits last month. Cowford Medical Supply delivered 4,600. What was its service level, in this week\'s sense?', options: [
        ['8%', 'That is the share it failed to deliver. Service level counts what customers received.'],
        ['92%', '4,600 ÷ 5,000 = 92% of demand filled. Set it beside cost, since the cheapest design can leave customers short.', true],
        ['95%, the usual target', 'A target is what you aim for. Service level here is what was actually filled.']] }
    ] },
    w09: { recap: 'w09', points: [
      { point: 'At the EOQ, the two costs balance.', q: 'At its EOQ, Cowford Coffee spends $600 a year ordering lids. About what does it spend holding them?', options: [
        ['$300', 'That would mean the order is too small. At the EOQ neither cost is half the other.'],
        ['$1,200', 'That is about the total of the two costs, not the holding cost alone.'],
        ['$600', 'Ordering cost equals holding cost at the EOQ. If yours do not match, check the arithmetic.', true]] },
      { point: 'Service level moves safety stock, not order size.', q: 'Cowford Logistics raises its service target from 90% to 95% on a filter. Demand and costs stay the same. What changes?', options: [
        ['Safety stock and the reorder point go up', 'z rises from 1.28 to 1.65, so safety stock and the reorder point rise. The EOQ formula has no z in it.', true],
        ['The EOQ goes up', 'EOQ depends on demand, order cost, and holding cost. None of those changed.'],
        ['Everything goes up together', 'Only the "when to order" side moves. How much to order stays the same.']] },
      { point: 'Count what is already on the way.', q: 'The reorder point is 240 parts. There are 150 on hand and 120 on order, with none backordered. Should you order now?', options: [
        ['Yes, 150 is below 240', 'On hand is only part of it. The 120 already on order count too.'],
        ['No, the inventory position is 270', 'Position = on hand + on order − backorders = 150 + 120 = 270, still above 240.', true],
        ['Yes, order the 90 that are missing', 'A Q system orders the fixed quantity, and only when the position reaches the reorder point.']] },
      { point: 'Dollars rank items. Consequences set the care.', q: 'A $3 valve seal is a C item, but a truck cannot leave without one. How should Cowford Logistics manage it?', options: [
        ['Loosely, because it is a C item', 'ABC ranks by annual dollars. It says nothing about what happens when you run out.'],
        ['Move it to A, because it is important', 'Its dollar class has not changed. Criticality is a separate question with its own answer.'],
        ['Keep it a C item, but hold extra safety stock', 'It is cheap to hold and costly to miss. Handle criticality separately from the dollar ranking.', true]] }
    ] },
    w10: { recap: 'w10', points: [
      { point: 'Name the waste before you fix it.', q: 'Cowford Green Build prints every permit packet in triplicate. The city uses one copy. Which waste is this?', options: [
        ['Motion', 'Motion is people moving more than they need to. Here people are doing work nobody uses.'],
        ['Extra processing', 'It is work beyond what the customer needs or will pay for.', true],
        ['Transportation', 'Transportation is moving materials around. The problem here is making the copies at all.']] },
      { point: 'Mistake-proofing makes the error hard to make.', q: 'Cowford Medical Supply keeps loading the wrong label roll. Which fix is poka-yoke?', options: [
        ['A holder that only fits the correct roll', 'The wrong roll will not go in, so the mistake cannot happen.', true],
        ['A sign that says "Check the label roll"', 'A reminder still depends on someone reading it every time.'],
        ['An inspector who checks finished boxes', 'That finds the error after it is made. Poka-yoke stops it from happening.']] },
      { point: 'Fewer containers, leaner system.', q: 'A supplier cuts the time a kanban container waits to be refilled in half. Demand is the same. What can Cowford Coffee do?', options: [
        ['Add containers to be safe', 'More containers mean more inventory. The faster refill just made some of them unnecessary.'],
        ['Nothing, because demand did not change', 'Demand is only one part of the formula. Waiting time is another.'],
        ['Run with fewer containers', 'In k = d(v + r)(1 + a) ÷ c, a smaller v means a smaller k and less inventory in the system.', true]] },
      { point: 'Know who does the restocking.', q: 'A towel supplier tracks Cowford Fitness\'s stock from its own office and decides when to refill it. What is this arrangement?', options: [
        ['Vendor-managed inventory (VMI)', 'The supplier manages the replenishment. Under JIT II, its planner would work on site at Fitness.', true],
        ['JIT II', 'JIT II places the supplier\'s planner inside the customer\'s site. This one works from its own office.'],
        ['Heijunka', 'Heijunka is leveling the volume and mix of production. This is about who manages the stock.']] }
    ] },
    w11: { recap: 'w11', points: [
      { point: 'Where you catch it sets the category.', q: 'A Cowford Logistics packer spots a crushed box on the dock and repacks it before the truck leaves. Which cost of quality is the repacking?', options: [
        ['External failure', 'External failure is a defect the customer finds. This one never left the building.'],
        ['Internal failure', 'The defect was made, then caught and fixed before delivery.', true],
        ['Appraisal', 'Looking for defects is appraisal. Fixing one you found is failure cost.']] },
      { point: 'Conformance means meeting your own spec.', q: 'Cowford Brewery\'s basic lager hits its carbonation specification in every batch. A rival uses costlier hops but misses its own specification often. Who has better conformance quality?', options: [
        ['The rival, because its ingredients are better', 'Better ingredients speak to performance quality. Conformance asks whether each batch meets the specification.'],
        ['Neither, since customers decide', 'Customers judge perceived quality. Conformance is measured against the specification.'],
        ['Cowford Brewery', 'It meets its specification every time. That is the kind of quality operations controls most directly.', true]] },
      { point: 'DMAIC runs in order.', q: 'A Medical Supply team runs tests and shows that smeared labels come from a cold printer. Which DMAIC phase is this?', options: [
        ['Analyze', 'Analyze finds and proves the root cause. Improve comes next, when they fix the printer.', true],
        ['Measure', 'Measure sets the baseline: how many labels smear today. This team has moved on to why.'],
        ['Control', 'Control holds the gain after the fix is in place.']] },
      { point: 'Service quality is a gap.', q: 'Clients say Cowford Tech Services technicians are polite and quick, but seem unsure of their answers. Which SERVQUAL dimension has the gap?', options: [
        ['Responsiveness', 'Responsiveness is willingness to help promptly. These technicians are quick.'],
        ['Assurance', 'Assurance is knowledge and courtesy that inspire trust. The courtesy is there; the confidence is not.', true],
        ['Tangibles', 'Tangibles are what customers can see, such as equipment and appearance.']] }
    ] },
    w12: { recap: 'w12', points: [
      { point: 'Read the R chart first.', q: 'On Cowford Bakery\'s charts, one range is above its upper limit. Every mean is inside the X-bar limits. What should the supervisor do?', options: [
        ['Relax, because the averages are fine', 'The X-bar limits are built from the average range. If the spread is unstable, those limits cannot be trusted.'],
        ['Recenter the process', 'The center is not what signaled. The spread is.'],
        ['Investigate that subgroup\'s spread first', 'The R chart has signaled a possible special cause. Find it before you rely on the X-bar chart.', true]] },
      { point: 'A pattern inside the limits can be a signal.', q: 'The last eight subgroup means are all slightly above the center line. None is outside the limits. What does that suggest?', options: [
        ['The mean has probably shifted; investigate', 'Eight in a row on one side is a course signal rule. A stable process rarely does that by chance.', true],
        ['Nothing, since no point is outside', 'One point outside is only the first of the four course rules. Runs and trends count too.'],
        ['The control limits should be widened', 'Limits come from the process\'s own data. Widening them just hides the signal.']] },
      { point: 'Stable is not the same as capable.', q: 'A loaf line has shown no signals for months, but 6% of loaves are under the label weight. What does it need?', options: [
        ['An adjustment after each light loaf', 'That is tampering. Adjusting a stable process for every miss adds variation.'],
        ['A change to the process itself', 'It is in control but does not meet the specification. Management has to change the center or the spread.', true],
        ['Nothing, because it is in control', 'In control means predictable. It is predictably making light loaves.']] },
      { point: 'Match the chart to the data.', q: 'Cowford Brewery counts the dents on each keg. A keg can have several. Which chart fits?', options: [
        ['p-chart', 'A p-chart tracks the share of items that fail. Here each keg has a count, not a pass or fail.'],
        ['X-bar and R charts', 'Those are for measurements, such as weight or temperature. Dents are counted.'],
        ['c-chart', 'It tracks the number of defects per unit.', true]] }
    ] },
    w13: { recap: 'w13', points: [
      { point: 'Some choices serve two bottom lines at once.', q: 'Cowford Brewery gives its spent grain to local farms. It cuts hauling costs and sends less to the landfill. Which dimensions improve?', options: [
        ['Planet only', 'The landfill gets less, but lower hauling costs count too.'],
        ['Planet and Profit', 'Less waste and lower cost in one move. The hard decisions are the ones where the dimensions pull apart.', true],
        ['People only', 'Farms benefit, but the results described are waste and cost.']] },
      { point: 'Name the move.', q: 'Cowford Fitness moves its equipment supplier from Vietnam to Mexico to shorten lead times. What is this?', options: [
        ['Reshoring', 'Reshoring brings the work back to the home country. Mexico is close, but it is not home.'],
        ['Offshoring', 'Offshoring moves work to a distant country. This moves it closer.'],
        ['Nearshoring', 'The work moves to a nearby country, usually trading some unit cost for speed and control.', true]] },
      { point: 'Know what a certificate certifies.', q: 'A client wants proof that the finished clinic Cowford Green Build delivers meets a green standard. Which one fits?', options: [
        ['LEED', 'LEED certifies a building. ISO 14001 certifies an organization\'s environmental management system.', true],
        ['ISO 14001', 'That certifies how an organization manages its environmental impact, not a particular building.'],
        ['ISO 9001', 'That covers quality management systems, not environmental performance.']] },
      { point: 'A commitment needs an owner and an end.', q: 'Cowford Brewery commits to ethical malt. Which item belongs in its WBS as a work package?', options: [
        ['Be a more ethical company', 'Nobody could be assigned this or check it off.'],
        ['Review the malt supplier\'s outside audit report, owned by purchasing', 'It can be assigned, scheduled, and finished. That is what makes it a work package.', true],
        ['Redesign the taproom menu', 'It might be a good idea, but it is not part of this project. Adding it is scope creep.']] }
    ] },
    w14: { recap: 'w14', points: [
      { point: 'The latest predecessor decides the start.', q: 'Inspection needs both wiring, which finishes on day 8, and insulation, which finishes on day 11. When is the earliest it can start?', options: [
        ['Day 8', 'Insulation is not done yet. Every predecessor has to finish first.'],
        ['Day 19', 'Wiring and insulation run at the same time, so you do not add them.'],
        ['Day 11', 'Take the largest early finish on the forward pass. On the backward pass, take the smallest late start.', true]] },
      { point: 'Slack absorbs delay, up to a point.', q: 'Landscaping has 4 days of slack and runs 3 days late. Nothing else changes. What happens to the finish date?', options: [
        ['It does not move', 'The delay fits inside the slack, with 1 day left. On a critical activity, all 3 days would show up.', true],
        ['It moves by 3 days', 'That would be true of a critical activity, which has no slack.'],
        ['It moves by 1 day', 'One day is the slack left over, not a delay to the project.']] },
      { point: 'Add variances, not standard deviations.', q: 'A critical path has two uncertain activities with variances of 4 and 5. What is the project\'s standard deviation?', options: [
        ['4.2 days', 'That adds the standard deviations, 2 and 2.24. Add the variances first.'],
        ['3 days', '4 + 5 = 9, and √9 = 3.', true],
        ['9 days', 'That is the project variance. Take its square root.']] },
      { point: 'Crash the cheapest critical activity.', q: 'Overhead is $1,200 a day. Roofing is critical and costs $900 a day to crash. Painting is not critical and costs $300. Which day should Green Build buy?', options: [
        ['A day of painting, because it is cheaper', 'Painting has slack. Speeding it up spends $300 and does not move the finish date.'],
        ['Neither, because both cost money', 'Roofing costs $900 and saves $1,200 in overhead, so it pays.'],
        ['A day of roofing', 'It is critical, and $900 is less than the $1,200 it saves. Then check whether a second path has become critical.', true]] }
    ] },
    w14perf: { recap: 'w14', points: [
      { point: 'Leading measures move first.', q: 'Which of these would warn Cowford Tech Services earliest that renewals are about to fall?', options: [
        ['Last quarter\'s operating margin', 'Margin is a lagging result. It can look healthy while customers are getting ready to leave.'],
        ['Training hours per technician', 'Capability drives service, and service drives renewals. A drop here shows up in renewals later.', true],
        ['This quarter\'s renewal rate', 'By the time renewals fall, the customers have already decided.']] },
      { point: 'Choose whom to compare against.', q: 'Tech Services studies how a hotel chain checks guests in, to improve its own client onboarding. Which type of benchmarking is this?', options: [
        ['Functional', 'It compares the same function across different industries, which is often where fresh ideas come from.', true],
        ['Competitive', 'A hotel chain is not a rival. Competitive benchmarking looks at one.'],
        ['Internal', 'Internal benchmarking compares units inside Cowford Holdings.']] },
      { point: 'Check comes before Act.', q: 'A four-week training pilot has ended. The team compares first-contact resolution with the baseline and the target. Which PDCA phase is this?', options: [
        ['Do', 'Do was running the pilot.'],
        ['Act', 'Act is the decision to keep, adjust, or drop the change. It needs this comparison first.'],
        ['Check', 'They are comparing results with what they expected before deciding anything.', true]] },
      { point: 'SPC tells you whether the change is real.', q: 'After the pilot, average response time drops a little, but every point stays inside the old control limits with no pattern. What can the team say?', options: [
        ['The pilot worked', 'A small drop inside the limits may be ordinary noise.'],
        ['There is no evidence yet of a real change', 'The chart shows only common cause variation so far. Keep measuring or try a stronger change.', true],
        ['The pilot made things worse', 'Nothing in the chart shows that either.']] }
    ] }
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function render(box) {
    const set = POINTS[box.dataset.keypoints];
    if (!set || box.dataset.ready) return;
    box.dataset.ready = 'true';
    box.classList.add('kp');
    const right = new Set();
    box.innerHTML = `<h2>Lock in the week</h2>
      <p>The ideas to leave with, and one quick question on each. Pick an answer to see why it is right or wrong. Nothing is saved or graded.</p>
      <ol class="kp-list">${set.points.map((p, i) => `<li class="kp-item">
        <h3>${esc(p.point)}</h3>
        <p id="kp-q${i}">${esc(p.q)}</p>
        <div class="kp-choices" role="group" aria-labelledby="kp-q${i}">${p.options.map((o, j) =>
          `<button type="button" data-p="${i}" data-o="${j}" aria-pressed="false">${esc(o[0])}</button>`).join('')}</div>
        <p class="kp-feedback" hidden aria-live="polite"></p></li>`).join('')}</ol>
      <p class="kp-score" aria-live="polite">0 of ${set.points.length} locked in</p>
      <p><a href="../../weeks/${set.recap}/recap/">Week ${+set.recap.slice(1)} Recap: all the formulas and common mistakes</a></p>`;
    box.addEventListener('click', e => {
      const b = e.target.closest('button[data-p]');
      if (!b) return;
      const [, feedback, ok] = set.points[+b.dataset.p].options[+b.dataset.o];
      b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const out = b.parentElement.nextElementSibling;
      out.hidden = false;
      out.className = `kp-feedback ${ok ? 'is-right' : 'is-wrong'}`;
      out.innerHTML = `<strong>${ok ? 'Right.' : 'Not quite.'}</strong> ${esc(feedback)}`;
      if (ok) right.add(b.dataset.p); else right.delete(b.dataset.p);
      const all = right.size === set.points.length;
      box.querySelector('.kp-score').textContent = `${right.size} of ${set.points.length} locked in${all ? '. You have the week\'s main ideas.' : ''}`;
    });
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { POINTS }; return; }
  const all = () => document.querySelectorAll('[data-keypoints]').forEach(render);
  root.renderKeyPoints = all;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})(typeof window === 'undefined' ? this : window);
