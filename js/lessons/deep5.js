// Branch 5 deep dives: worked examples and the details that matter.
import { deep } from './kit.js';

deep({
  '5.1.1': [{
    title: 'What you actually get',
    body: [
      'Prairie Pizza Co. (made up) has 1,000,000 shares. You buy 100 of them, so you own 0.01% of the company.',
      { title: 'Owning: the stock', ex: [['Company profit this year', '$2,000,000'], ['Your share of profit (0.01%)', '$200'], ['Paid to you as a dividend', '$80'], ['Kept and reinvested by the company', '$120'], ['If profits double in 10 years', 'your slice is worth about double', 'good']] },
      { title: 'Lending: the bond', ex: [['Lend $1,000 to the Government of Canada', 'for 5 years'], ['Interest (say 3%)', '$30 a year'], ['At the end', 'your $1,000 back'], ['Upside if the economy booms', 'none, still $30']] },
      'A stock has no ceiling and no promise. A bond has a ceiling and a promise. That’s why stocks have grown more over long periods, and why bonds drop less in a crash.',
      { tip: 'Bond prices move opposite to interest rates. A bond fund with a duration of 7 loses about 7% if rates rise 1%. That’s what happened to bond funds in 2022.' },
    ],
  }],
  '5.1.2': [{
    title: 'Where to park $10,000 for a year',
    body: [
      { title: 'Options compared (rates are examples)', ex: [['High-interest savings account', '≈ 2.5%, withdraw any time'], ['1-year GIC', '≈ 3%, locked for the year'], ['HISA ETF (e.g. CASH, PSA)', '≈ the Bank of Canada rate minus a small fee'], ['Money market fund', 'similar, moves with rates']] },
      'On $10,000, a 3.5% GIC pays $350 for the year. Outside a TFSA, at a 30.5% tax rate, you keep about $243. Inside a TFSA you keep all $350.',
      'Rates on these follow the Bank of Canada. At a 2.75% policy rate, anything far above 3% is a short-term promo or comes with a catch.',
      'Bank deposits and GICs are covered by CDIC insurance up to $100,000 per category at each member bank. HISA ETFs and money market funds aren’t CDIC-insured, though they hold very safe things.',
      { tip: 'A GIC ladder splits money into 1-, 2-, 3-, 4- and 5-year GICs. One matures every year, so some cash is always coming free.' },
    ],
  }],
  '5.1.3': [{
    title: 'The same index, two price tags',
    body: [
      'Two friends each invest $50,000 in Canadian stocks. One buys a bank mutual fund. The other buys an index ETF that tracks the same market.',
      { title: 'Cost per year', ex: [['Bank mutual fund (≈ 2.0% MER)', '$1,000 a year', 'bad'], ['Index ETF (≈ 0.2% MER)', '$100 a year', 'good']] },
      'Both hold mostly the same big Canadian companies. The mutual fund’s extra $900 pays for a manager trying to beat the market, plus a cut to whoever sold it to you (a “trailing commission”). Most active funds trail their index over 10 years once fees are taken out.',
      'Mutual funds aren’t all bad. Some index mutual funds (like TD’s e-Series) are cheap. And ETFs aren’t all good. Some track narrow themes or use leverage. The thing to check is the MER and what’s inside.',
      { tip: 'Find the MER on the fund’s “Fund Facts” page. It’s a legal requirement in Canada, and it’s usually two pages long.' },
    ],
  }],
  '5.1.4': [{
    title: 'A distribution, start to finish',
    body: [
      'Alex owns 200 units of an all-in-one ETF at $35 each ($7,000). The companies inside pay dividends, and the ETF passes them on as a distribution. Many all-in-one ETFs pay once a year.',
      { title: 'This year’s distribution', ex: [['Distribution: $0.60 per unit × 200', '$120'], ['With DRIP on, units bought at $35', '3 units ($105)'], ['Left over as cash', '$15'], ['Units now', '203', 'good']] },
      'On the payout date the ETF’s price drops by about the amount paid out. You didn’t gain $120 out of nowhere. Value moved from inside the fund to your account.',
      'In a TFSA or RRSP, distributions aren’t taxed. In a regular account they are, even if a DRIP reinvests them, and your T3 slip will show them.',
      { tip: 'Turn on DRIP in your Wealthsimple or broker settings so small distributions don’t sit as uninvested cash.' },
    ],
  }],
  '5.2.1': [{
    title: 'What a 2% fee costs over a career',
    body: [
      'Jess invests $500 a month for 35 years. The market returns 7% a year before fees. The only difference is the fee:',
      { title: 'After 35 years ($210,000 put in)', ex: [['0.2% MER (index ETF)', '$858,755', 'good'], ['2.0% MER (typical bank fund)', '$568,046', 'bad'], ['Lost to the higher fee', '$290,709', 'bad']] },
      'A 2% fee doesn’t take 2% of your money. It takes 2% every year, and that money never gets to compound. Over 35 years it eats about a third of the final balance.',
      'You never see a bill. The fee is taken from inside the fund every day, so your statement just shows a slightly lower return.',
      { tip: 'Check every fund you own: search its ticker plus “MER”. Anything above 1% for a plain stock or bond fund is worth replacing.' },
    ],
  }],
  '5.2.2': [{
    title: 'Three ways to invest $20,000',
    body: [
      { title: 'Rough yearly cost', ex: [['Do it yourself: one all-in-one ETF', '≈ 0.2% = $40', 'good'], ['Robo-advisor (Wealthsimple managed: 0.5% + fund fees)', '≈ 0.65% = $130'], ['Bank advisor, mutual funds', '≈ 2% = $400', 'bad']] },
      'DIY is cheapest but you have to stay calm and not tinker. A robo-advisor picks, buys and rebalances for you, and the extra $90 a year buys you some protection from yourself. Wealthsimple’s managed fee drops to 0.4% above $100,000.',
      'Other costs to check: trading commissions (zero on Canadian ETFs at most online brokers now), currency conversion (often 1.5% each way unless you hold US dollars), and account fees on small balances.',
      { tip: 'Moving an account from a bank to a new broker? Ask the new broker to cover the transfer-out fee. Most will, above a minimum balance.' },
    ],
  }],
  '5.3.1': [{
    title: 'What the drops looked like',
    body: [
      { title: 'Big US stock market drops', ex: [['2008–09 financial crisis', 'about −55%, back to the old high in about 5 years'], ['Covid, Feb–Mar 2020', 'about −34% in a month, back in about 5 months'], ['2022 rate hikes', 'about −25%, back in about 2 years']] },
      'Now picture your own money. If stocks fall 40% and bonds rise 5%, a $10,000 portfolio looks like this:',
      { title: 'A 40% stock crash on $10,000', ex: [['100% stocks', '$6,000 (−40%)', 'bad'], ['80% stocks / 20% bonds', '$6,900 (−31%)'], ['60% stocks / 40% bonds', '$7,800 (−22%)', 'good']] },
      'Bonds don’t always rise in a crash. In 2022 both fell together because interest rates jumped. They still usually fall less than stocks.',
      { tip: 'Before choosing a mix, write down the dollar amount, not the percent. “My $40,000 could become $24,000 for a couple of years” is the real test.' },
    ],
  }],
  '5.3.2': [{
    title: 'The Nortel lesson',
    body: [
      'In 2000, a single company, Nortel Networks, made up about a third of the whole TSX. Canadians who “just bought Canada” had a huge bet on one telecom company. Its stock fell more than 99% and it went bankrupt in 2009.',
      'Spread across thousands of companies, any one failure barely shows. That’s what an index fund does for you.',
      { title: 'How the world splits up (roughly)', ex: [['US', 'about 60–65%'], ['International developed (Europe, Japan…)', 'about 25%'], ['Emerging markets (China, India…)', 'about 10%'], ['Canada', 'about 3%']] },
      'Canada’s market is also lopsided: banks and energy make up about half the TSX, with very little tech or health care. Most Canadian all-in-one ETFs hold about 25–30% Canada. That’s more than 3%, for lower fees, no currency risk and tax credits on dividends, but nowhere near 100%.',
    ],
  }],
  '5.3.3': [{
    title: 'Same stomach, different situations',
    body: [
      'Two 23-year-olds both say they can handle a 30% drop. Their situations are very different:',
      { title: 'Maya: retirement savings', ex: [['Goal', 'retirement, 40 years away'], ['Steady job, emergency fund', 'yes'], ['A 30% drop means', 'waiting it out', 'good'], ['Capacity for risk', 'high', 'good']] },
      { title: 'Jon: condo down payment', ex: [['Goal', '$30,000 in 18 months'], ['A 30% drop means', '$21,000, purchase delayed', 'bad'], ['Capacity for risk', 'low', 'bad']] },
      'Jon’s tolerance doesn’t matter here. Money needed within about three years belongs in cash, GICs or an HISA ETF, whatever his gut says.',
      'Tolerance also gets tested for real only in a crash. Many people who said “I’d buy more” sold in March 2020. If you’ve never been through one, lean slightly safer than your gut says.',
    ],
  }],
  '5.4.1': [{
    title: 'The all-in-one family',
    body: [
      'Canadian fund companies sell “one-ticket” ETFs at every mix. Pick the one that matches your mix and you’re done:',
      { title: 'iShares and Vanguard versions', ex: [['100% stocks', 'XEQT / VEQT'], ['80% stocks, 20% bonds', 'XGRO / VGRO'], ['60% stocks, 40% bonds', 'XBAL / VBAL'], ['40% stocks, 60% bonds', 'XCNS / VCNS']] },
      'XEQT, for example, holds around 9,000 companies: roughly 45% US, 25% Canada, 25% other developed countries and 5% emerging markets. When one part grows faster, the fund sells a little of it and buys the rest to stay on target. You never do that yourself.',
      'Costs are about 0.2% a year. On $10,000 that’s $20.',
      { tip: 'A common starting point: subtract a few years from 100 for your stock percent, then adjust for how you’d feel in a crash. Many people in their 20s with a long timeline choose 80% to 100% stocks.' },
    ],
  }],
  '5.4.2': [{
    title: 'Keeping three funds on target',
    body: [
      'Alex builds an 80/20 portfolio with three ETFs: 25% Canada (VCN), 55% rest of the world (XAW), 20% bonds (ZAG). After a year, stocks did well:',
      { title: 'Start vs one year later', ex: [['VCN: $2,500 →', '$2,700'], ['XAW: $5,500 →', '$6,300'], ['ZAG: $2,000 →', '$1,950'], ['Total', '$10,950'], ['Bonds are now', '17.8% (target 20%)', 'bad']] },
      'Fix: send the next $240 of new money into ZAG. That brings bonds back to about 20% without selling anything.',
      'This is the main difference from an all-in-one ETF. You get slightly lower fees (around 0.1% instead of 0.2%), but you have to do the math and the buying yourself, a few times a year.',
      { tip: 'On $10,000, the fee difference is about $10 a year. For most people under $100,000, an all-in-one ETF is the better deal.' },
    ],
  }],
  '5.4.3': [{
    title: 'Buying $1,000 of an ETF',
    body: [
      'Alex logs into Wealthsimple at 10 a.m. Mountain time and looks up the ETF:',
      { title: 'The quote', ex: [['Bid (what buyers offer)', '$35.10'], ['Ask (what sellers want)', '$35.12'], ['Spread', '$0.02']] },
      { title: 'The order', ex: [['Type', 'Limit, at $35.15'], ['Units', '28'], ['Filled at', '$35.12 each'], ['Cost', '$983.36'], ['Cash left', '$16.64']] },
      'A limit order means “never pay more than $35.15”. It filled at the lower ask price, because a limit is a maximum, not a target.',
      'The TSX opens at 7:30 a.m. Mountain time. Spreads are often wider in the first few minutes, so trading after 8 a.m. is a small, free improvement. The trade settles one business day later (T+1).',
      { tip: 'Double-check the ticker before you hit buy. Some US funds have similar names and trade in US dollars.' },
    ],
  }],
  '5.5.1': [{
    title: 'Missing 10 days out of 20 years',
    body: [
      'J.P. Morgan looked at $10,000 in the S&P 500 from 2003 to 2022 (about 5,000 trading days).',
      { title: '$10,000 after 20 years', ex: [['Stayed invested every day', '≈ $64,800', 'good'], ['Missed the 10 best days', '≈ $29,700', 'bad'], ['Missed the 20 best days', '≈ $17,900', 'bad']] },
      'Missing 10 days out of 5,000 cut the result by more than half. And 7 of the 10 best days came within two weeks of the 10 worst days. Most people who sold in a panic were out of the market when those days hit.',
      'Nobody can predict which days those will be. Staying invested is the only way to be sure you catch them.',
    ],
  }],
  '5.5.2': [{
    title: 'Why DCA lowers your average cost',
    body: [
      'Kai invests $500 every month. The price bounces around:',
      { title: 'Three months of buying', ex: [['Month 1: price $50', '10 units'], ['Month 2: price $40', '12.5 units'], ['Month 3: price $50', '10 units'], ['$1,500 bought', '32.5 units'], ['Average cost per unit', '$46.15', 'good'], ['Average price over the months', '$46.67']] },
      'Because the same $500 buys more units when prices are low, your average cost ends up below the average price.',
      'But with a lump sum already in hand, investing it all at once has done better about two-thirds of the time in Vanguard’s studies, simply because markets rise more often than they fall. DCA mainly protects you from the regret of investing right before a drop.',
      { tip: 'A middle path many people use: invest half now and the rest over 3 to 6 months. Pick the schedule in advance and automate it.' },
    ],
  }],
  '5.5.3': [{
    title: 'Rebalancing after a crash',
    body: [
      'Maya holds $10,000 at 80% stocks, 20% bonds. Stocks fall 30%; bonds stay flat.',
      { title: 'After the crash', ex: [['Stocks', '$5,600'], ['Bonds', '$2,000'], ['Total', '$7,600'], ['Stocks are now', '73.7% (target 80%)', 'bad']] },
      { title: 'Rebalance', ex: [['Target stocks: 80% of $7,600', '$6,080'], ['Sell bonds, buy stocks', '$480'], ['Result', 'back to 80/20', 'good']] },
      'Rebalancing makes you buy what fell and sell what rose. That’s “buy low, sell high” on autopilot, and it feels terrible every time you do it.',
      'A simple rule: check once or twice a year, and only rebalance if any part is more than 5 points off target. In a TFSA or RRSP it costs nothing in tax. In a regular account, use new contributions instead of selling, to avoid capital gains.',
    ],
  }],
  '5.5.4': [{
    title: 'Two investors in 2020',
    body: [
      'Two people each had $20,000 in the S&P 500 in February 2020.',
      { title: 'Seller vs holder', ex: [['Late March (−34%)', 'both at about $13,200'], ['Seller: cashes out to “wait for things to calm down”', '$13,200 in cash', 'bad'], ['Holder: does nothing', 'back to $20,000 by August'], ['End of 2020, holder', 'about $23,700 (+18% for the year)', 'good']] },
      'The seller felt safe but missed the fastest recovery in history. By the time things felt calm, prices were already higher than before the crash.',
      'Studies by Morningstar find that the average fund investor earns about 1% a year less than the funds they own, because they buy after gains and sell after drops. Over 30 years, that gap is huge.',
      { tip: 'If a crash makes you want to act, open your investment policy statement (5.6.3) instead of your trading app.' },
    ],
  }],
  '5.6.1': [{
    title: 'Pricing a laundromat',
    body: [
      'A laundromat makes $50,000 of cash a year after all costs. What’s it worth? It depends on what return you need and whether the cash grows:',
      { title: 'Value = cash ÷ (required return − growth)', ex: [['8% return, no growth: 50,000 ÷ 0.08', '$625,000'], ['8% return, 3% growth: 50,000 ÷ 0.05', '$1,000,000', 'good'], ['10% return, 3% growth: 50,000 ÷ 0.07', '$714,286', 'bad']] },
      'Change the growth guess by 3 points and the value jumps 60%. That’s why two smart analysts can look at the same company and get very different prices.',
      'The P/E ratio is a shortcut for the same idea. At $625,000, the laundromat trades at 12.5 times its yearly cash. A higher P/E means buyers expect more growth.',
      { tip: 'Buying an index fund means you don’t have to win this guessing game. You own all the companies at whatever price the market sets.' },
    ],
  }],
  '5.6.2': [{
    title: 'What the extras have done',
    body: [
      { title: 'The pitch vs the history', ex: [['Value stocks', 'trailed growth stocks for most of 2010–2020'], ['REITs', 'pay steady income, but fell harder than stocks in 2008 and 2020'], ['Gold', 'took about 28 years to beat its 1980 high'], ['Bitcoin', 'fell about 77% from Nov 2021 to Nov 2022', 'bad']] },
      'None of these produce reliable cash flow the way a business does, except REITs, which collect rent. Their prices move on mood and supply, which makes them hard to value and hard to hold through a drop.',
      'A broad index fund already owns REITs and value stocks. Adding more is a bet, not diversification.',
      { tip: 'If you want a slice of something speculative, cap it at around 5% of your portfolio and treat it as money you could lose.' },
    ],
  }],
  '5.6.3': [{
    title: 'Alex’s one-page policy',
    body: [
      { title: 'Investment policy statement', ex: [['Goal', 'Retire around 55; first condo in 5 years'], ['Mix (retirement money)', '90% stocks, 10% bonds, one all-in-one ETF'], ['Mix (condo money)', 'FHSA, in an HISA ETF and GICs'], ['Accounts, in order', 'FHSA → TFSA → RRSP'], ['Contributions', '$600 every payday, automatic'], ['Rebalancing', 'none needed (all-in-one)'], ['In a 30% drop', 'keep buying, don’t sell, re-read this page']] },
      'The last line matters most. Most investing mistakes happen in a few panicked hours, and this page is what you look at during them.',
      'Review it once a year, or after a big life change like a new job, a move or a partner. Don’t change it because the market moved.',
    ],
  }],
});
