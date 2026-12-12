import type {VideoScript} from '../../engine/types';

export const script: VideoScript = {
  id: 'v10',
  number: 10,
  slug: 'emergency-fund',
  title: 'The Emergency Fund',
  concept:
    'Weather as money: a calm sky, then a storm cloud labelled with a surprise bill rolls in. Priya with no umbrella gets soaked by red rain (debt drops); Priya with an emergency fund opens a gold umbrella. The umbrella becomes the recurring brand image of the lesson.',
  mood: 'warm',
  outro: 1.6,
  speed: 1.03,
  maxGap: 0.28,
  beats: [
    {id: 'hook', say: "Storms don't send calendar invites. Neither does a broken boiler.", show: "Storms don't send / calendar invites. / Neither does a ~broken boiler.~", pause: 0.2},
    {id: 'meet', say: "Meet Priya. Twenty-three. It's January, and her boiler breaks. The repair: six hundred pounds.", show: "Meet Priya. 23. / It's January, and her boiler breaks. / The repair: ~£600.~"},
    {id: 'without', say: 'With no savings, it goes on a credit card. Then she could be paying interest for months.', show: 'With no savings, / it goes on a ~credit card.~ / Then she could be paying / ~interest~ for months.'},
    {id: 'with', say: 'With an emergency fund, she pays it, and the storm passes.', show: 'With an *emergency fund,* / she pays it, / and the storm passes.', pause: 0.25},
    {id: 'what', say: 'An emergency fund is money kept only for real surprises. Repairs, losing a job, sudden bills.', show: 'An emergency fund is money / kept only for *real surprises:* / repairs, losing a job, / sudden bills.'},
    {id: 'where', say: "Keep it somewhere easy to reach, but separate from your spending money. Savings, not investments that might be down when you need them.", show: 'Easy to reach, / but separate from spending money. / *Savings,* not investments / that might be ~down~ when you need them.'},
    {id: 'howmuch', say: 'How much? A common guide is three to six months of essential costs.', show: 'How much? A common guide: / *3 to 6 months* / of essential costs.'},
    {id: 'start', say: 'If that sounds huge, start smaller. Even a first five hundred pounds covers a lot of common surprises.', show: 'Sounds huge? Start smaller. / Even a first *£500* / covers a lot of common surprises.'},
    {id: 'refill', say: "Use it when you need it, then refill it. It's an umbrella, not a trophy.", show: "Use it, then +refill+ it. / It's an *umbrella,* / not a trophy.", pause: 0.2},
    {id: 'end', say: "You can't stop the rain. But you can carry an umbrella.", show: "You can't stop the rain. / But you can carry / an *umbrella.*"},
  ],
  scenes: [
    {id: 'hook', from: 'hook', board: 'Clear sky, a calendar with "no events". Suddenly a storm cloud rolls in with a crack of thunder; a boiler outline below sputters and a red ✕ appears.'},
    {id: 'meet', from: 'meet', transition: 'cut', board: 'Priya stands in a small flat outline, snowflakes outside the window (January). The boiler coughs; a red £600 envelope drops into frame.'},
    {id: 'without', from: 'without', transition: 'slide-left', board: 'Top half: Priya without an umbrella under red rain; a credit card swipes; a red interest counter ticks up month by month.'},
    {id: 'with', from: 'with', transition: 'cut', board: 'Priya opens a gold umbrella labelled FUND; red rain bounces off; the cloud drifts away and light returns.'},
    {id: 'what', from: 'what', transition: 'zoom-in', board: 'Close on the umbrella canopy: three panels light up with icons — wrench (repairs), briefcase (job loss), envelope (bills).'},
    {id: 'where', from: 'where', transition: 'cut', board: 'Two containers: an easy-access SAVINGS box with an open padlock (white), and an INVESTMENTS chart that dips red at the exact moment of need.'},
    {id: 'howmuch', from: 'howmuch', transition: 'wipe', board: 'Monthly essentials (rent house, bulb, basket, bus) stack into one month block; it duplicates into 3, then 6 blocks.'},
    {id: 'start', from: 'start', transition: 'cut', board: 'A small gold £500 umbrella opens over just Priya — not the whole street — but it\'s enough for her.'},
    {id: 'refill', from: 'refill', transition: 'slide-up', board: 'The umbrella closes, fund meter drops, then coins drip back in month by month until full. A trophy shelf behind is crossed out.'},
    {id: 'end', from: 'end', transition: 'iris', board: 'Rain continues across the street; Priya walks calmly under her umbrella. Closing headline.'},
  ],
  hooks: [
    {id: 'a', say: "Storms don't send calendar invites. Neither does a broken boiler.", show: "Storms don't send calendar invites. Neither does a broken boiler.", why: 'A memorable metaphor with a twist into a very real UK problem; it is short, rhythmic and sets up the umbrella visual system.'},
    {id: 'b', say: 'Your boiler breaks in January. Six hundred pounds. Now what?', show: 'Your boiler breaks in January. £600. Now what?', why: 'Concrete and second-person, but it repeats the story\'s first beat (Priya\'s boiler breaks in January, £600), so the opening would say the same thing twice.'},
    {id: 'c', say: 'The most boring account you own might be the one that saves you.', show: 'The most boring account you own might be the one that saves you.', why: 'Reframes the dullest account as the hero: a curiosity gap that the story answers. More abstract, so its opening shows it (flashy spending apps vs a plain savings tile).'},
  ],
  hookPick: 'Hook A — the metaphor gives the video its visual identity (weather) and is quotable; the boiler grounds it immediately.',
  variants: [{id: 'B', label: 'Hook C ("boring account" contrast) + app-tiles opening vs. Hook A (metaphor)', hook: 'c', opening: 'boringAccount'}],
  publish: {
    titles: ['Storms don’t send calendar invites', 'Your money umbrella: the emergency fund', 'What to do before the boiler breaks'],
    caption:
      'Priya’s boiler breaks in January: £600. On a credit card she could be paying interest for months. With an emergency fund, the storm passes.\n\nKeep it easy to reach and separate from spending money. A common UK guide is 3–6 months of essential costs (e.g. MoneyHelper) — but start with a first £500.\n\nEducational, not financial advice.',
    hashtags: ['#FinQuest', '#EmergencyFund', '#SavingMoney', '#PersonalFinance', '#MoneyTips', '#RainyDayFund', '#UKFinance', '#LearnOnTikTok'],
    cover: {lines: ['Storms don’t', 'send calendar', '*invites.*'], scene: 'with', at: 1.6},
  },
  facts: [
    {claim: '£600 boiler repair', check: 'Illustrative figure; not presented as an average.'},
    {claim: 'Credit card → interest for months', check: 'General: unpaid credit card balances accrue interest. No rate stated.'},
    {claim: '3 to 6 months of essential costs', check: 'Common UK guidance (e.g. MoneyHelper, NS&I describe 3–6 months of essential outgoings). Presented as "a common guide".'},
    {claim: 'Investments might be down when you need them', check: 'Accurate general risk statement.'},
    {claim: 'Start with £500', check: 'Presented as a first milestone, not a rule.'},
  ],
};
