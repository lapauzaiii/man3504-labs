/* Lab framing for the classroom labs: the business question, the paired
   real-world case, a "predict first" check whose wrong answers explain the
   mistake, and a worked example on the class deck's numbers (never this
   lab's own answers). Rendered by classroom.js; behaviour in labframe.js. */
window.CLASSROOM_FRAMES = {
  'w4-forecasting': {
    question: 'Cowford Coffee orders beans a month ahead. Which forecasting method should it trust to set next month\'s order?',
    real: 'Real world first: before Hurricane Frances in 2004, Walmart forecast storm demand from its sales during Hurricane Charley weeks earlier. You are doing the same thing with Cowford Coffee\'s bean history.',
    predict: { q: 'Bean demand has been climbing for eight weeks. Which forecast will lag furthest behind the trend?', options: [
      ['A three-week simple moving average', 'A simple average weights old weeks as heavily as new ones, so on a rising trend it trails behind.', true],
      ['A weighted moving average with the most weight on the latest week', 'Putting the most weight on the newest week makes it react faster, so it lags less than a simple average.'],
      ['Exponential smoothing with a high alpha', 'A high alpha leans hard on the latest actual, so it tracks a trend closely. A low alpha would lag more.']] },
    example: ['Class example, Cowford Coffee cold brew, weeks 1 to 6: 400, 420, 410, 440, 460, 450.',
      'Three-week moving average for week 7 = (440 + 460 + 450) ÷ 3 = 450.',
      'Weighted, 0.5, 0.3, 0.2 from newest: 0.5 × 450 + 0.3 × 460 + 0.2 × 440 = 225 + 138 + 88 = 451.',
      'Then score each method on the same past weeks with MAD before you pick one.']
  },
  'w9-inventory': {
    question: 'Cowford Logistics\' brake-pad supplier is getting slower. Should it order more each time, or order sooner?',
    real: 'Real world first: in early 2022 Target\'s inventory rose about 43%, to $15.1 billion, and markdowns cut its margin. Too much stock costs money too. Your job is to size and time the brake-pad orders.',
    predict: { q: 'The supplier\'s lead time stretches from 5 to 8 days. Demand and costs stay the same. What should change?', options: [
      ['When you order: the reorder point rises', 'A longer lead time means more demand to cover while you wait, so the reorder point and safety stock rise. EOQ has no lead time in it.', true],
      ['How much you order: EOQ rises', 'EOQ depends on annual demand, order cost, and holding cost. Lead time is not in the formula, so EOQ stays the same.'],
      ['Nothing, because demand did not change', 'Demand per day is the same, but you now wait three more days for each order. You must reorder earlier to avoid running out.']] },
    example: ['Class example, Cowford Coffee cup sleeves: D = 12,500 a year, S = $40, H = $4.',
      'EOQ = √(2 × 12,500 × 40 ÷ 4) = √250,000 = 500 sleeves, or 25 orders a year.',
      'Daily demand 50, σ = 10, lead time 4 days, z = 1.65: safety stock = 1.65 × 10 × √4 = 33 sleeves.',
      'Reorder point = 50 × 4 + 33 = 233 sleeves.']
  },
  'w10-lean': {
    question: 'Cowford Coffee\'s morning line keeps growing. Which waste should it remove first, without just moving the queue somewhere else?',
    real: 'Real world first: Toyota makes only what is needed and stops the line to fix a problem at its source. You are looking for the biggest waste in Cowford Coffee\'s morning flow.',
    predict: { q: 'Demand sets a takt time of 24 seconds per drink, and the espresso station needs 30 seconds. What happens?', options: [
      ['The queue at espresso grows all morning', 'A station slower than takt falls further behind with every order. Fix that station or split its work.', true],
      ['Nothing, as long as the other stations are fast', 'Fast stations elsewhere just feed espresso faster. The slow station still falls behind.'],
      ['Takt time rises to 30 seconds', 'Takt time comes from demand and available time, not from how fast a station works. Demand did not change.']] },
    example: ['Class example, Cowford Coffee: a 120-minute rush with 300 drink orders.',
      'Takt time = 120 ÷ 300 = 0.4 minutes = 24 seconds per drink.',
      'Espresso at 30 seconds is slower than takt, so the line grows.',
      'Options: a second machine, moving milk steaming to another person, or leveling simple and complex orders.']
  },
  'w11-quality': {
    question: 'Cowford Medical Supply has one quality budget. Should it spend on prevention or on more inspection?',
    real: 'Real world first: after a door plug blew off a Boeing 737 MAX 9 in 2024, an FAA audit failed Boeing on 33 of 89 product audits. A failure the customer finds is the most expensive kind. Your job is to find where Medical Supply\'s money is going.',
    predict: { q: 'A hospital finds a mislabeled sterile kit and sends it back. Which cost-of-quality category is that?', options: [
      ['Prevention', 'Prevention stops defects before they happen, such as training or error-proofing. This defect already reached the customer.'],
      ['Appraisal', 'Appraisal is inspection to find defects before delivery. This one was found after delivery.'],
      ['Internal failure', 'Internal failure is a defect caught before it leaves, such as scrap or rework. The hospital found this one.'],
      ['External failure', 'A defect the customer finds is an external failure, the costliest category.', true]] },
    example: ['Class example, Cowford Bakery: sesame cross-contacts a batch of plain rolls shipped to grocers.',
      'Recall about $46,000 plus lost orders about $71,000 = about $117,000, all external failure.',
      'A changeover checklist with line-clearance sign-off costs about $12,000 a year. That is prevention.',
      'Compare a small, certain prevention cost with a large, probable failure cost.']
  },
  'w12-spc': {
    question: 'Is Cowford Bakery\'s loaf process in control, and what, if anything, should the supervisor investigate before touching it?',
    real: 'Real world first: Walter Shewhart drew the first control chart in 1924 so inspectors could tell routine noise from a real problem. You are doing the same with Cowford Bakery\'s loaves.',
    predict: { q: 'One subgroup mean falls above the upper control limit. What does that signal?', options: [
      ['Common cause variation: leave the process alone', 'Common cause variation stays inside the limits. A point outside them is the signal the chart is built to catch.'],
      ['A special cause worth investigating', 'A point outside the limits points to an identifiable event. Find it before adjusting anything.', true],
      ['The loaves are out of specification', 'Control limits describe the process, not the customer\'s specification. A loaf can be in spec and still signal.']] },
    example: ['Class example, Cowford Coffee cold brew fill: five hourly means 12.02, 11.98, 12.00, 12.06, 11.99; ranges average 0.10.',
      'Grand mean = 60.05 ÷ 5 = 12.01 oz. R̄ = 0.10.',
      'X-bar limits = 12.01 ± 0.729 × 0.10 = 11.937 to 12.083. R chart upper limit = 2.282 × 0.10 = 0.228.',
      'Every point is inside, so the 12.06 hour is noise. Leave the filler alone.']
  },
  'w13-sourcing': {
    question: 'Cowford Brewery has a cheaper malt supplier that has not been independently audited. Buy now, buy with conditions, or wait?',
    real: 'Real world first: in 2013 the Rana Plaza building in Bangladesh, home to garment factories supplying global brands, collapsed and killed 1,134 people. Low prices had hidden costs nobody measured. Your job is to count what the price leaves out.',
    predict: { q: 'One supplier\'s price per pound is lower. Before you calculate, what can you say about its total cost?', options: [
      ['It is cheaper in total', 'You cannot tell yet. Freight, quality losses, and other costs can reverse a price advantage.'],
      ['Nothing until freight, quality losses, and risk are added', 'Total cost of ownership adds every cost of buying and using the input, not just the price.', true],
      ['It is more expensive in total', 'It might be, but you cannot know until you add the other costs.']] },
    example: ['Class example, Cowford Fitness resistance bands, 5,000 a year.',
      'Domestic: $30,000 + $2,000 freight + $300 defects = $32,300.',
      'Overseas: $24,000 + $2,400 tariff + $6,500 freight + $960 defects + $1,200 carrying = $35,060.',
      '20% cheaper on the invoice, $2,760 more in total, before any labor or disruption risk.']
  },
  'w14-performance': {
    question: 'Cowford Tech Services\' margin rose while renewals fell. What is driving it, and how would you test a fix?',
    real: 'Real world first: Berlin\'s new airport opened nine years late at about three times its planned cost. Projects and operations both need measures that warn early. Your job is to connect Tech Services\' measures before acting on them.',
    predict: { q: 'Margin went up and renewals went down in the same quarter. What can you conclude so far?', options: [
      ['The margin gain caused the renewal drop', 'The two moved together, but the data show a pattern, not a cause. Something else may explain both.'],
      ['The data show a pattern; you need a hypothesis and a test', 'Form a cause-and-effect hypothesis, then test it with a small PDCA pilot.', true],
      ['Nothing; margin is the only measure that matters', 'A Balanced Scorecard looks at customers, processes, and learning too, because they drive future margin.']] },
    example: ['Class example, PDCA from the deck.',
      'Plan: state the problem, the baseline, the change, and the target.',
      'Do: run the change small, as a pilot. Check: compare with the baseline; a control chart says whether the change is real.',
      'Act: keep it, adjust it, or drop it, then start again.']
  }
};
