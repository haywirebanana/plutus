// Branch 4 deep dives: worked examples with 2026 numbers (federal + Alberta).
import { deep } from './kit.js';

deep({
  '4.1.1': [{
    title: 'Where $60,000 actually goes',
    body: [
      'Nadia earns $60,000 at a job in Calgary. Each layer of tax is worked out on its own, then reduced by credits everyone gets.',
      { title: 'Federal layer', ex: [['First $58,523 at 14%', '$8,193'], ['Next $1,477 at 20.5%', '$303'], ['Minus basic credits (personal amount, CPP, EI, employment)', '−$3,121', 'good'], ['Federal tax', '$5,375', 'total']] },
      { title: 'Alberta layer', ex: [['All $60,000 at 8%', '$4,800'], ['Minus Alberta credits', '−$2,711', 'good'], ['Alberta tax', '$2,089', 'total']] },
      'Add CPP ($3,362) and EI ($978) and Nadia takes home about $48,196, or $1,854 every two weeks.',
      'Her income tax is $7,464 in total, which is 12.4% of her salary. Most people guess much higher because they picture their top rate applying to everything.',
      { tip: 'The tax your employer withholds is an estimate. Your return in the spring works out the exact number above and settles the difference.' },
    ],
  }],
  '4.1.2': [{
    title: 'The $4,000 raise, traced',
    body: [
      'Omar earns $58,000 and gets a raise to $62,000. The raise crosses the federal line at $58,523 and the Alberta line at $61,200. Here’s what happens to the extra $4,000:',
      { title: 'Before and after', ex: [['Income tax at $58,000', '$6,965'], ['Income tax at $62,000', '$8,014'], ['Extra income tax', '$1,049', 'bad'], ['Extra CPP and EI', '$304', 'bad'], ['Extra take-home', '$2,648', 'good']] },
      'Omar keeps $2,648 of the $4,000 raise, about 66 cents of every new dollar. His first $58,000 is taxed exactly the same as before.',
      'There is no income level in Canada where a raise lowers your take-home pay through income tax. The only exceptions come from benefits that shrink as income rises, and those take away a small slice of each extra dollar, not all of it.',
    ],
  }],
  '4.1.3': [{
    title: 'Three tax breaks, three different values',
    body: [
      'Say Lin earns $62,000, so her marginal rate is 30.5% (20.5% federal + 10% Alberta).',
      { title: 'What each break is worth', ex: [['$2,000 RRSP deduction', 'saves 30.5% = $610', 'good'], ['$5,000 of tuition (federal credit at 14%)', 'saves $700', 'good'], ['A refundable benefit of $500', '$500, even if she owes $0', 'good']] },
      'A deduction is worth more the higher your income, because it saves your top rate. A non-refundable credit is worth the same to everyone (14% federally), but only if you owe enough tax to use it.',
      'That’s why students often carry tuition forward. If Lin had no income in school, her tuition credits waited for a year when she had tax to cancel. Unused tuition carries forward with no time limit.',
      { tip: 'If you won’t owe tax this year, you can make an RRSP contribution now and save the deduction for a higher-income year. Your RRSP room isn’t lost.' },
    ],
  }],
  '4.1.4': [{
    title: 'Why December paycheques get bigger',
    body: [
      'Dev earns $100,000, paid every two weeks ($3,846 a cheque). Early in the year, about $221 of each cheque goes to CPP and $63 to EI.',
      { title: 'Dev’s 2026 maximums', ex: [['EI: 1.63% of the first $68,900', '$1,123, hit around paycheque 18'], ['CPP: 5.95% between $3,500 and $74,600', '$4,230, hit around paycheque 20'], ['CPP2: 4% between $74,600 and $85,000', '$416, hit around paycheque 23'], ['Each cheque after that', 'about $280 bigger', 'good']] },
      'If you earn under $68,900, you never hit the max, so your cheques stay the same all year.',
      'CPP isn’t lost money. It funds a pension that starts as early as 60, grows with inflation, and lasts for life. The more years you contribute, the bigger it gets. EI pays up to 55% of your earnings (to a cap) if you lose your job or go on parental leave.',
      { tip: 'Two jobs in one year? Each employer takes CPP and EI separately, so you can overpay. The extra comes back automatically on your return.' },
    ],
  }],
  '4.1.5': [{
    title: '$10,000 four ways',
    body: [
      'Kai earns $62,000 at work. He also gets $10,000 from investments. How much extra tax he pays depends only on what kind of income it is:',
      { title: 'Extra tax on $10,000 (marginal rate 30.5%)', ex: [['Interest from a savings account or GIC', '$3,050', 'bad'], ['Capital gain (half is taxed)', '$1,525'], ['Eligible Canadian dividends', 'roughly $1,000', 'good'], ['Any of the above inside a TFSA', '$0', 'good']] },
      'Dividends are taxed lightly because the company already paid corporate tax on that profit. The gross-up and credit are there so the same profit isn’t taxed twice in full.',
      'This is why where you hold things matters. Interest is the most heavily taxed kind of income, so it’s the first thing to keep inside a TFSA or RRSP.',
    ],
  }],
  '4.1.6': [{
    title: 'From salary to paycheque',
    body: [
      { title: '$75,000 salary in Alberta, 2026', ex: [['Gross pay', '$75,000'], ['CPP and CPP2', '−$4,246', 'bad'], ['EI', '−$1,123', 'bad'], ['Federal tax', '−$8,306', 'bad'], ['Alberta tax', '−$3,462', 'bad'], ['Take-home', '$57,862', 'total'], ['Every two weeks', '≈ $2,225']] },
      'Now add a $5,000 RRSP contribution. Taxable income drops to $70,000, and income tax falls from $11,768 to $10,243. That’s $1,525 back, exactly 30.5% of $5,000.',
      'The calculator below uses the same steps. Real paycheques can differ a bit because of benefits, pension plans, or how your employer rounds each cheque.',
      { tip: 'Your first paystub of the year is a good check. Multiply the take-home by 26 (or 24 if paid twice a month) and compare it to this calculator.' },
    ],
  }],
  '4.2.1': [{
    title: 'The 2026 tax year, month by month',
    body: [
      { title: 'Dates to know', ex: [['Jan 1, 2027', 'New TFSA room ($7,000 + anything you withdrew in 2026)'], ['End of Feb 2027', 'T4 and T5 slips arrive'], ['Mar 1, 2027', 'Last day for RRSP contributions that count for 2026'], ['Mar 31, 2027', 'T3 slips from ETFs and funds'], ['Apr 30, 2027', 'File and pay'], ['Jun 15, 2027', 'Self-employed filing deadline']] },
      'Interest on anything you owe starts May 1, even for the self-employed who can file later.',
      { title: 'Late penalty: owe $2,000, file 3 months late', ex: [['5% of what you owe', '$100'], ['1% for each full month late (3)', '$60'], ['Penalty', '$160 + interest', 'bad']] },
      'If you’re getting a refund, there’s no penalty for filing late. But some benefits pause until you file, so file on time anyway.',
      { tip: 'Waiting on a T3 that comes late? File with what you have by April 30, then change your return online through My Account when it arrives.' },
    ],
  }],
  '4.2.2': [{
    title: 'Alex’s slip pile',
    body: [
      'Alex has a job, a Wealthsimple TFSA, an RRSP, a non-registered account and a high-interest savings account. Here’s what shows up in the spring:',
      { title: 'Slips for 2026', ex: [['T4 from work', 'Salary, tax, CPP and EI withheld'], ['T5 from the savings account', '$180 of interest'], ['T3 from an ETF in the non-registered account', '$95 of distributions'], ['T5008 from the non-registered account', 'Shares sold, for capital gains'], ['RRSP contribution receipts', 'Two: one for Mar–Dec, one for Jan–Feb'], ['TFSA', 'No slip. Nothing to report.', 'good']] },
      'A T5008 shows what you sold for, but the cost it shows can be wrong or blank, especially if you moved shares between brokers. You need your own ACB records (more in 4.4.1).',
      'Wealthsimple and most banks post slips in their app under Documents or Tax. Most also go straight to the CRA, so Auto-fill can pull them in.',
      { tip: 'No slip is issued for interest under $50, but that interest is still taxable. Check your account statements for small amounts.' },
    ],
  }],
  '4.2.3': [{
    title: 'What to check on your Notice of Assessment',
    body: [
      'Online filers usually get their Notice of Assessment (NOA) within two weeks. It’s the CRA saying “here’s what we agreed with”. Check three things:',
      { list: ['The refund or balance owing matches what your software said. If not, the NOA explains what changed.', 'Your RRSP deduction limit for next year. That’s how much you can contribute.', 'Any unused tuition or RRSP contributions carried forward.'] },
      'The CRA can still review a return for three years after the NOA date. Keep slips and receipts for at least six years.',
      'Set up direct deposit in My Account. Refunds and benefit payments land faster, and you won’t miss a cheque if you move.',
      { tip: 'Made a mistake after filing? Use “Change my return” in My Account. Don’t file a second return.' },
    ],
  }],
  '4.2.4': [{
    title: 'The refund that wasn’t a bonus',
    body: [
      'Sam gets a $2,400 refund every spring and treats it like a bonus. That’s $200 a month of his own pay the CRA held for a year without paying any interest.',
      'Why does this happen? Sam contributes $650 a month to his RRSP. His employer withholds tax as if he didn’t, so he overpays all year and gets it back in April.',
      { title: 'Two ways to get the same $2,400', ex: [['Do nothing', '$2,400 refund next April'], ['File form T1213 with the CRA', 'Employer withholds about $200 less each month', 'good']] },
      'With T1213, the money is in Sam’s account all year, where it can pay down debt or go straight into his TFSA.',
      'File every year, even with low income. Benefits like the Canada Groceries and Essentials Benefit only arrive if you file, and your RRSP room only builds if your income is on record.',
    ],
  }],
  '4.3.1': [{
    title: 'Same TFSA, different contents',
    body: [
      'Two friends each put $7,000 in a TFSA at 23 and never add to it. They hold different things inside:',
      { title: 'After 40 years', ex: [['Cash in a savings account (≈ 3% a year)', '$22,834'], ['Diversified stock ETF (≈ 7% a year, not guaranteed)', '$104,821', 'good']] },
      'Both are 100% tax-free. The wrapper is the same. What made the $82,000 difference was what they chose to hold inside it.',
      'At Wealthsimple, you can open a TFSA as a “managed” account (they pick a portfolio for you), a self-directed one (you buy ETFs or stocks yourself), or a cash-style TFSA. Each is still just a TFSA.',
      { tip: 'Log into your TFSA and look for a cash balance that isn’t invested. Uninvested cash is the most common TFSA mistake.' },
    ],
  }],
  '4.3.2': [{
    title: 'Counting your own room',
    body: [
      'TFSA room starts the year you turn 18 and you need to be a Canadian resident. Someone who turned 18 in 2021 has collected:',
      { title: 'Room since 2021', ex: [['2021', '$6,000'], ['2022', '$6,000'], ['2023', '$6,500'], ['2024', '$7,000'], ['2025', '$7,000'], ['2026', '$7,000'], ['Total room in 2026 (if never used)', '$39,500', 'total']] },
      'Contributions use room. Withdrawals give it back, but only on January 1 next year. Growth doesn’t use room. If $10,000 grows to $15,000, all $15,000 can come out tax-free.',
      { title: 'The over-contribution mistake', ex: [['Room left', '$0'], ['Withdraw $3,000 in May, put it back in July', '$3,000 over', 'bad'], ['Penalty: 1% a month until January 1', '$30 × 6 months = $180', 'bad']] },
      { tip: 'Moving a TFSA to another institution? Ask the new one for a direct transfer. If you withdraw and redeposit yourself, it counts as a new contribution.' },
    ],
  }],
  '4.3.3': [{
    title: 'Room, refunds and the FHSA rules',
    body: [
      'Alex earned $62,000 in 2025. Their 2026 RRSP room is 18% of that, which is $11,160, plus any unused room from before.',
      { title: 'Priya earns $90,000 and puts $8,000 in an FHSA', ex: [['Income tax without it', '$16,247'], ['Income tax with it', '$13,807'], ['Tax saved this year', '$2,440', 'good'], ['Tax when she takes it out to buy a home', '$0', 'good']] },
      'Do that for five years and she has $40,000 of contributions, about $12,200 of tax saved along the way, and all the growth tax-free.',
      { list: ['FHSA room only starts once you open the account, so open one early even with $0 in it.', 'You must be a first-time buyer: no home you lived in that you or your partner owned this year or in the four years before.', 'You have 15 years from opening (or until age 71) to use it. Unused money can move to your RRSP without using RRSP room.'] },
      { tip: 'An RRSP withdrawal outside the HBP or LLP is fully taxed, the bank holds back 10% to 30% right away, and the room is gone for good. Treat RRSP money as locked until retirement.' },
    ],
  }],
  '4.3.4': [{
    title: 'TFSA vs RRSP, side by side',
    body: [
      'Take $1,000 of salary. Assume it doubles over the years in either account.',
      { title: 'Same tax rate now and later (30%)', ex: [['TFSA: pay tax first, invest $700', 'grows to $1,400, no tax out'], ['RRSP: invest the full $1,000', 'grows to $2,000, 30% tax out'], ['TFSA ends with', '$1,400'], ['RRSP ends with', '$1,400', 'total']] },
      'Same result. The RRSP only wins when your tax rate is lower in retirement than now:',
      { title: '30% now, 20% in retirement', ex: [['TFSA', '$1,400'], ['RRSP: $2,000 minus 20% tax', '$1,600', 'good']] },
      'And the reverse is true. If you earn $40,000 now and expect to earn much more later, the TFSA wins, and your RRSP room keeps piling up for your higher-income years.',
      { tip: 'The RRSP math only works if you invest the refund. Spend it, and the TFSA usually comes out ahead.' },
    ],
  }],
  '4.3.5': [{
    title: 'The numbers behind each tool',
    body: [
      { title: 'Home Buyers’ Plan', ex: [['Take out of your RRSP for a first home', 'up to $60,000 each'], ['Withdraw $30,000', 'no tax if repaid'], ['Repay over 15 years', '$2,000 a year'], ['Skip a $2,000 repayment', 'that $2,000 is added to your income', 'bad']] },
      'You and a partner can each use the HBP, so a couple can pull up to $120,000. You can use the HBP and FHSA for the same home.',
      { title: 'Lifelong Learning Plan', ex: [['Per year', 'up to $10,000'], ['Total', 'up to $20,000'], ['Repay', 'over 10 years']] },
      { title: 'RESP grant', ex: [['Parent puts in $2,500 a year', ''], ['Government adds 20%', '+$500 a year', 'good'], ['Lifetime grant per child', 'up to $7,200', 'good']] },
      'A spousal RRSP lets the higher earner contribute and deduct, while the lower earner owns it and withdraws in retirement at a lower rate. Money taken out within three years of a contribution is taxed back to the contributor.',
    ],
  }],
  '4.4.1': [{
    title: 'Tracking ACB over three trades',
    body: [
      'Jordan buys an ETF in a non-registered account:',
      { title: 'Jordan’s trades', ex: [['Buy 10 shares at $50', 'ACB $500'], ['Buy 10 more at $70', 'ACB $1,200 for 20 shares'], ['ACB per share', '$60'], ['Sell 5 at $80 ($400)', 'cost of those 5: $300'], ['Capital gain', '$100'], ['Taxable half', '$50'], ['Tax at 30.5%', '≈ $15', 'bad'], ['ACB left', '15 shares × $60 = $900', 'total']] },
      'Selling doesn’t change the per-share ACB. Only buying does. Commissions add to the ACB when you buy and come off the proceeds when you sell.',
      'Buying in US dollars? Convert each buy and each sale to Canadian dollars using the exchange rate on that day. A currency move alone can create a gain or loss.',
      { tip: 'Keep a simple spreadsheet, or use a free site like adjustedcostbase.ca. Your broker’s numbers can be wrong, and the CRA expects you to have the right ones.' },
    ],
  }],
  '4.4.2': [{
    title: 'Harvesting a loss the right way',
    body: [
      'In June, Mia sold an ETF for a $4,000 gain. By November a different ETF she holds is down $2,000.',
      { title: 'If she sells the loser', ex: [['Capital gain from June', '$4,000'], ['Capital loss in November', '−$2,000', 'good'], ['Net gain', '$2,000'], ['Taxable half', '$1,000'], ['Tax saved at 30.5%', '≈ $305', 'good']] },
      'The catch: she still wants to be invested. If she buys the same ETF back within 30 days, before or after the sale, the loss is denied. That includes buying it in her TFSA or RRSP, or her partner buying it.',
      'The usual fix is to buy a similar but not identical fund. For example, swap one S&P 500 ETF for a total US market ETF from a different provider. She stays invested and the loss counts.',
      'Losses you can’t use this year aren’t wasted. They can go back three years to offset old gains, or forward with no time limit.',
      { tip: 'Losses inside a TFSA or RRSP can’t be claimed at all. Tax-loss harvesting only works in a regular taxable account.' },
    ],
  }],
  '4.4.3': [{
    title: 'How much the 15% really costs',
    body: [
      'Say you hold $10,000 of a US stock ETF that pays a 1.3% dividend: $130 a year.',
      { title: 'US withholding on $130 of dividends', ex: [['In an RRSP, US-listed ETF', '$0 lost', 'good'], ['In a TFSA', '$19.50 lost', 'bad'], ['In a taxable account', '$19.50 withheld, but you claim it back as a credit']] },
      '$19.50 on $10,000 is about 0.2% a year. That adds up over decades, but it’s small next to choosing a low-fee fund and investing consistently.',
      'The RRSP exemption only works for US-listed funds (bought in US dollars). A Canadian ETF that holds US stocks still loses 15% inside the fund, even in an RRSP. Buying US-listed funds means converting to USD, and conversion fees can eat the savings on small accounts.',
      { tip: 'With under about $50,000 in an RRSP, keeping a Canadian-listed all-in-one ETF is usually simpler and not much more expensive.' },
    ],
  }],
  '4.5.1': [{
    title: 'Freelancing on top of a full-time job',
    body: [
      'Ravi earns $62,000 at his job. He also freelances as a developer and makes $20,000, with $2,000 of business costs.',
      { title: 'The extra $18,000 of profit', ex: [['CPP on $12,600 (up to $74,600) at 11.9%', '$1,499', 'bad'], ['CPP2 on the next $5,400 at 8%', '$432', 'bad'], ['Federal tax on $18,000 at 20.5%', '$3,690', 'bad'], ['Alberta tax on $18,000 at 10%', '$1,800', 'bad'], ['Roughly set aside', '≈ $7,400, about 41%', 'total']] },
      'Part of the self-employed CPP is deductible, which trims this a little, but 40% is a safe number to save at his income. At lower incomes it’s closer to 30%.',
      { list: ['Deductible: software, a share of your phone and internet, advertising, professional fees, and mileage driven for the business.', 'If a room at home is your main place of work for the business, you can claim that share of rent and utilities.', 'Equipment like a laptop is claimed over several years through capital cost allowance (CCA).'] },
      { tip: 'Open a separate savings account and move 30% to 40% of every client payment into it the day it arrives.' },
    ],
  }],
  '4.5.2': [{
    title: 'Crossing the $30,000 line',
    body: [
      'Ravi’s freelance revenue by quarter: $6,000, $9,000, $8,000, $9,000. After the fourth quarter his total over four quarters is $32,000, so he’s no longer a small supplier.',
      'He gets a short grace period (to the end of the following month), then must register, charge 5% GST on new invoices, and file GST returns.',
      { title: 'One quarter of GST', ex: [['Invoices: $9,000 + 5% GST', '$450 collected'], ['GST he paid on software and gear', '−$40', 'good'], ['GST to send the CRA', '$410', 'total']] },
      'The GST he collects isn’t his money. It belongs in the tax savings account, not the spending one.',
      { title: 'Instalment dates (if you owe over $3,000 two years running)', ex: [['March 15', ''], ['June 15', ''], ['September 15', ''], ['December 15', '']] },
      { tip: 'Registering before you hit $30,000 is allowed. It lets you claim back GST you paid on business costs, but then you must charge GST from day one.' },
    ],
  }],
});
