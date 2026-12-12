import type {VideoScript} from '../../engine/types';

export const script: VideoScript = {
  id: 'v05',
  number: 5,
  slug: 'pay-yourself-first',
  title: 'Pay Yourself First',
  concept:
    'A stacked split-screen: Alex lives on the top track, Jordan on the bottom track. Same £400 river of money flows through each month — but on Jordan\'s track a valve diverts £60 the moment the money arrives. Twelve months play side by side.',
  mood: 'warm',
  outro: 1.4,
  speed: 1.03,
  maxGap: 0.28,
  beats: [
    {id: 'hook', say: 'Same wage. Same bills. One of them saves more than three times as much. Here\'s the only difference.', show: 'Same wage. Same bills. / One saves more than / *3×* as much. / Here’s the only difference.', pause: 0.15},
    {id: 'meet', say: 'Alex and Jordan both have four hundred pounds a month left after bills.', show: 'Alex and Jordan both have / *£400* a month / left after bills.'},
    {id: 'alex', say: "Alex saves whatever's left at the end of the month.", show: "Alex saves whatever's left / at the ~end~ of the month."},
    {id: 'alexyear', say: 'Some months that\'s forty pounds. Most months, nothing. Over a year: two hundred and twenty-five pounds.', show: 'Some months: *£40.* / Most months: ~nothing.~ / Over a year: *£225.*', pause: 0.15},
    {id: 'jordan', say: 'Jordan does it backwards. On payday, sixty pounds moves automatically into savings. Then Jordan spends the rest.', show: 'Jordan does it backwards. / On payday, *£60* moves / +automatically+ into savings. / Then Jordan spends the rest.'},
    {id: 'jordanyear', say: 'Every single month. Over a year: seven hundred and twenty pounds.', show: 'Every single month. / Over a year: +£720.+', pause: 0.25},
    {id: 'why', say: 'Spending tends to grow to fill whatever\'s in your account. So Jordan shrinks what\'s in the account first.', show: 'Spending tends to grow / to fill your account. / So Jordan shrinks the account / +first.+'},
    {id: 'name', say: "That's called paying yourself first. You treat saving like a bill you owe your future self.", show: "That's *paying yourself first.* / Saving is a bill / you owe your future self."},
    {id: 'how', say: 'Set up a standing order for payday. Start with an amount you won\'t miss, even ten pounds.', show: 'Set up a standing order / for payday. / Start with an amount / you won’t miss, even *£10.*'},
    {id: 'end', say: "Don't save what's left after spending. Spend what's left after saving.", show: "Don't save what's left / after spending. / Spend what's left / after *saving.*"},
  ],
  scenes: [
    {id: 'hook', from: 'hook', board: 'Two identical figures stand back to back in the centre. Two jars rise beside them; one fills to 3× the other. "Only one difference" pill.'},
    {id: 'meet', from: 'meet', transition: 'slide-up', board: 'The frame splits into two horizontal tracks (top: ALEX, bottom: JORDAN). Each gets a £400 note sliding in from the left.'},
    {id: 'alex', from: 'alex', transition: 'cut', board: 'Top track lights: Alex\'s money flows left→right through shop icons; at the far end a small funnel catches leftovers into a jar.'},
    {id: 'alexyear', from: 'alexyear', transition: 'cut', board: 'Twelve month tiles flip across the top track: £40, £0, £25, £0, £0, £35, £0, £20, £0, £60, £0, £45 — mostly red zeros. Jar counter £225.'},
    {id: 'jordan', from: 'jordan', transition: 'cut', board: 'Bottom track lights: on the payday calendar tick, a valve at the START of the pipe diverts £60 into the jar before the shops.'},
    {id: 'jordanyear', from: 'jordanyear', transition: 'cut', board: 'Twelve green £60 tiles land steadily, a metronome tick each; jar counter to £720. Jars compared: 3.2×.'},
    {id: 'why', from: 'why', transition: 'zoom-in', board: 'Close on a balance bubble that expands like gas to fill a container; Jordan shrinks the container first and the bubble fits.'},
    {id: 'name', from: 'name', transition: 'wipe', board: 'An envelope labelled "FUTURE ME" sits at the top of a bill pile — paid first with a gold tick.'},
    {id: 'how', from: 'how', transition: 'cut', board: 'Phone UI: a standing-order card being set up: "Every payday · £10 → Savings" with a toggle flicking on.'},
    {id: 'end', from: 'end', transition: 'iris', board: 'The two order arrows: SPEND → SAVE crossed out, SAVE → SPEND highlighted in gold.'},
  ],
  hooks: [
    {id: 'a', say: 'Same wage. Same bills. One of them saves more than three times as much. Here\'s the only difference.', show: 'Same wage. Same bills. One saves more than 3× as much. Here’s the only difference.', why: 'Controlled comparison + a "single variable" promise is irresistible: the viewer wants to find the one difference.'},
    {id: 'b', say: "Nothing left to save at the end of the month? Try doing it the other way round.", show: "Nothing left to save at the end of the month? Try doing it the other way round.", why: 'Relatable and hints at the fix, but there is no comparison to watch, so it lands slower than A.'},
    {id: 'c', say: 'The order you do two things on payday decides how much you save.', show: 'The order you do two things on payday decides how much you save.', why: 'Clever and accurate, but abstract — the viewer has to imagine it.'},
  ],
  hookPick: 'Hook A — a fair test with one variable, readable instantly via two identical characters.',
  variants: [{id: 'B', label: 'Hook C (order on payday) + order-swap opening vs. Hook A (comparison)', hook: 'c', opening: 'orderFirst'}],
  publish: {
    titles: ['Same wage. 3× the savings.', 'The payday trick: pay yourself first', 'Save first, spend second'],
    caption:
      'Alex saves what’s left at the end of the month: £225 in a year. Jordan moves £60 to savings automatically on payday: £720 a year. Same money, different order.\n\nStart with an amount you won’t miss — even £10.\n\nHypothetical example. Educational, not financial advice.',
    hashtags: ['#FinQuest', '#PayYourselfFirst', '#SavingMoney', '#Budgeting', '#MoneyTips', '#PersonalFinance', '#UKFinance', '#LearnOnTikTok'],
    cover: {lines: ['Same wage.', '*3×* the', 'savings.'], scene: 'jordanyear', at: 2.4},
  },
  facts: [
    {claim: 'Alex: £40, £0, £25, £0, £0, £35, £0, £20, £0, £60, £0, £45 = £225', check: '40+25+35+20+60+45 = 225 ✓'},
    {claim: 'Jordan: £60 × 12 = £720', check: '✓'},
    {claim: 'More than three times as much', check: '720 ÷ 225 = 3.2 ✓'},
    {claim: 'Spending tends to grow to fill your account', check: 'Phrased as a tendency (behavioural observation), not a statistic.'},
    {claim: 'Standing order on payday', check: 'Standard UK bank feature; general guidance, not personalised advice.'},
  ],
};
