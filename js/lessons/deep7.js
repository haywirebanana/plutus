// Branch 7 deep dives: worked examples and the details that matter.
import { deep } from './kit.js';

deep({
  '7.1.1': [{
    title: 'Three goals, three plans',
    body: [
      'A goal becomes a plan once you divide the amount by the months you have, and pick a home for the money that fits the timeline.',
      { title: 'Alex’s goals', ex: [['Japan trip: $3,000 in 10 months', '$300/month in a savings account'], ['Condo down payment: $40,000 in 5 years', '$667/month in an FHSA (cash or GICs)'], ['Retire around 55: 32 years away', '$600 a payday into a stock-heavy ETF']] },
      'The trip money can’t risk a drop, so it sits in cash. The condo money is close enough that a crash would hurt, so it stays mostly safe. Only the retirement money has enough time to ride out crashes.',
      { tip: 'Give each goal its own account or sub-account with a name, like “Japan 2027”. Named money is much harder to spend by accident.' },
    ],
  }],
  '7.1.2': [{
    title: 'The order, with real numbers',
    body: [
      'Alex earns $62,000, has $400 in the bank, $2,500 on a credit card at 21%, and a job that matches 50% of RRSP contributions up to 4% of salary.',
      { title: 'Where each dollar goes', ex: [['1. Starter emergency fund', '$1,000'], ['2. Pay off the 21% card', 'a guaranteed 21% return', 'good'], ['3. Contribute 4% ($2,480) to get the match', '+$1,240 free from the employer', 'good'], ['4. Full emergency fund (3–6 months)', '$9,000–$18,000'], ['5. FHSA, TFSA, RRSP', 'based on goals (Branch 4)'], ['6. Regular taxable account', 'after the above are full']] },
      'Paying off a 21% card beats any investment you can buy. A 50% match is an instant 50% return. Nothing in the market reliably does either.',
      'Low-interest debt is different. The federal part of a Canada Student Loan charges no interest since 2023, so there’s no rush to pay it ahead of schedule.',
    ],
  }],
  '7.1.3': [{
    title: 'Why savings rate beats returns',
    body: [
      'Assume a 5% return after inflation, start from zero, and retire when your investments cover your spending at 4% a year:',
      { title: 'Savings rate → years of work', ex: [['10%', '≈ 51 years'], ['20%', '≈ 37 years'], ['30%', '≈ 28 years'], ['50%', '≈ 17 years', 'good'], ['70%', '≈ 8.5 years', 'good']] },
      'Saving more works twice. Every extra dollar saved is a dollar added to the pile and a dollar you’ve shown you don’t need to spend, so the pile you need gets smaller.',
      'Compare that to returns. Going from 5% to 6% a year is very hard to do reliably. Going from a 15% to 25% savings rate is a decision.',
    ],
  }],
  '7.1.4': [{
    title: 'Where a raise goes',
    body: [
      'Alex gets a raise from $62,000 to $70,000. That’s $8,000 more on paper, but after tax, CPP and EI it’s about $5,113 more a year, or $426 a month.',
      { title: 'Two ways to use $426 a month', ex: [['Upgrade the car and apartment', '$426/month gone, no change in savings', 'bad'], ['Save half, enjoy half', '$213/month more invested, $213/month to enjoy', 'good'], ['$213/month for 30 years at 5%', '≈ $178,000', 'good']] },
      'Raises are the easiest time to lift your savings rate, because you never got used to spending that money. Set the higher automatic contribution the day the first bigger paycheque lands.',
    ],
  }],
  '7.2.1': [{
    title: 'Putting a number on you',
    body: [
      'If Alex earns $62,000 and gets raises 2% above inflation, 40 years of pay adds up to about $3.7 million in today’s dollars. That’s their biggest asset by far.',
      'Look at a raise the same way. A $3,100 raise (5%) brings in as much each year as a $77,500 portfolio would give you at a 4% withdrawal rate.',
      { title: 'Ways to grow human capital', ex: [['Certification or skill that moves you up a pay band', 'often +10–20%'], ['Switching jobs every few years', 'often bigger jumps than internal raises'], ['Negotiating a starting salary', 'compounds for the whole career']] },
      { tip: 'Protect this asset too. Disability insurance (often through work) replaces income if you can’t work, which matters more at 23 than life insurance does.' },
    ],
  }],
  '7.2.2': [{
    title: 'Two tech offers, side by side',
    body: [
      { title: 'Offer A', ex: [['Salary', '$95,000'], ['RRSP match (5%)', '$4,750'], ['Total per year', '$99,750', 'total']] },
      { title: 'Offer B', ex: [['Salary', '$85,000'], ['Target bonus (10%)', '$8,500'], ['RSUs: $40,000 over 4 years', '$10,000'], ['ESPP: 15% discount on $8,500 of purchases', '$1,500'], ['Total per year', '$105,000', 'total']] },
      'B looks $10,000 worse by salary and is $5,250 better in total. But its extra pieces are less certain. Bonuses can be cut, and RSUs move with the stock price. If the stock falls 40%, those RSUs are worth $6,000 a year, not $10,000.',
      'Also compare benefits (health, dental, disability), vacation days, and whether RSUs have a one-year “cliff” before any vest.',
      { tip: 'When RSUs vest they’re taxed as salary, at your marginal rate. Many people sell them right away and invest in a broad index fund, to avoid having their job and savings tied to one company.' },
    ],
  }],
  '7.2.3': [{
    title: 'What one conversation is worth',
    body: [
      'Alex negotiates a starting salary $5,000 higher. Future raises are a percentage of salary, so that $5,000 keeps growing with them.',
      { title: '$5,000 more, with 3% raises for 35 years', ex: [['Extra pay over the career', '≈ $302,000', 'good'], ['Time spent negotiating', 'one or two conversations']] },
      'How to do it: find the pay range for the role (some job postings list one, and sites like Levels.fyi cover tech), wait for the written offer, then ask once with a specific number and a reason.',
      { list: ['“Thanks, I’m excited about this. Based on the range for this role and my experience with X, I was hoping for $68,000. Is there room to get there?”', 'If salary can’t move, ask about a signing bonus, extra vacation, or a review in six months.'] },
    ],
  }],
  '7.3.1': [{
    title: 'Three cars over 8 years',
    body: [
      'A rough comparison, with made-up but realistic numbers:',
      { title: 'Cost over 8 years (before gas and insurance)', ex: [['New $40,000 car, worth ≈ $14,000 after 8 years', '≈ $26,000 lost to depreciation', 'bad'], ['3-year-old version for $26,000, worth ≈ $9,000 after 8 years', '≈ $17,000', 'good'], ['Two 4-year leases at $500/month', '$48,000, and you own nothing', 'bad']] },
      'New cars lose value fastest in the first few years. Buying one that’s 2–4 years old lets the first owner absorb that drop.',
      'Interest changes the picture. A 7% loan on $26,000 over 5 years adds about $4,900. A 0% dealer loan on a new car can close part of the gap, so compare total cost, not just the monthly payment.',
      { tip: 'Get an insurance quote before you buy. In Alberta, insurance for a young driver can cost more each month than the car payment.' },
    ],
  }],
  '7.3.2': [{
    title: 'A $400,000 Edmonton condo',
    body: [
      { title: 'Cash needed to buy', ex: [['Minimum down payment (5%)', '$20,000'], ['Closing costs (legal, title, inspection)', '≈ $3,000–$5,000'], ['Moving and setting up', '≈ $2,000'], ['Cash to have on hand', '≈ $25,000–$27,000', 'total']] },
      'With under 20% down you also pay CMHC insurance: 4% of the $380,000 mortgage, $15,200, which gets added to the loan. Alberta has no land transfer tax, which saves thousands compared with BC or Ontario.',
      { title: 'Rent vs buy, the 5% rule', ex: [['Property tax ≈ 1%', ''], ['Maintenance ≈ 1%', ''], ['Cost of money tied up ≈ 3%', ''], ['Yearly cost you never get back: 5% × $400,000', '$20,000, or $1,667/month', 'total']] },
      'If you can rent a similar place for less than about $1,667 a month and invest the difference, renting is likely as good or better. Condo fees go on top of the owning side.',
    ],
  }],
  '7.3.3': [{
    title: 'Splitting by income',
    body: [
      'Sam takes home $4,000 a month. Jordan takes home $2,500. Shared costs (rent, groceries, utilities) are $3,000.',
      { title: 'Two ways to split $3,000', ex: [['50/50', 'Sam $1,500 (38% of pay) · Jordan $1,500 (60% of pay)', 'bad'], ['By income (62/38)', 'Sam $1,846 · Jordan $1,154', 'good'], ['Left for each after shared costs', 'Sam $2,154 · Jordan $1,346']] },
      'Splitting by income means you each give the same share of pay. Many couples keep a joint account for shared bills and each keep their own account for personal spending.',
      'In Alberta, living together for 3 years (or less with a child) can make you “adult interdependent partners”. That gives property and support rights much like marriage. It’s worth knowing before you move in together.',
    ],
  }],
  '7.4.1': [{
    title: 'Finding your number',
    body: [
      { title: 'Spending $40,000 a year', ex: [['At a 4% withdrawal rate (25×)', '$1,000,000'], ['At 3.5% (early retirement)', '$1,142,857'], ['If CPP and OAS cover $15,000 later', 'portfolio covers only $25,000 then', 'good']] },
      'The 4% rule comes from US data over 30-year retirements. Retiring at 40 means 50+ years, so many planners use 3.25%–3.5% instead.',
      'Two Canadian details: RRSP withdrawals are taxed, so you need to cover your spending plus the tax. And CPP and OAS arrive later, which means you only need the full amount from your portfolio until they start.',
      { tip: 'Your number is based on spending, not income. Lowering spending by $5,000 a year lowers your number by $125,000 at 4%.' },
    ],
  }],
  '7.4.2': [{
    title: 'How the layers stack',
    body: [
      { title: 'CPP: when you take it changes it for life', ex: [['Start at 60', '36% less', 'bad'], ['Start at 65', 'the standard amount'], ['Start at 70', '42% more', 'good']] },
      'The average new CPP pension at 65 is under $1,000 a month. The maximum is around $1,500, and you only get it after about 39 years of contributing at or above the maximum.',
      { title: 'OAS (2026, roughly)', ex: [['Monthly at 65–74', 'about $740'], ['Extra from age 75', '+10%'], ['Full amount needs', '40 years in Canada after 18'], ['Clawback', '15% of income above $95,323', 'bad']] },
      'OAS can also be delayed to 70 for 36% more. People with long life expectancy and other savings to live on often delay one or both.',
      { tip: 'Get your CPP statement in My Service Canada Account. It shows what you’ve earned so far and estimates at 60, 65 and 70.' },
    ],
  }],
  '7.4.3': [{
    title: 'Same returns, different order',
    body: [
      'Two retirees each start with $1,000,000 and take $40,000 a year. Both get the exact same 30 years of returns: three bad years (−30%, −15%, −10%) and 27 years of +6%. The only difference is when the bad years come.',
      { title: 'After 30 years', ex: [['Crash in years 1–3', 'runs out of money in year 21', 'bad'], ['Crash in years 28–30', '$1,047,894 left', 'good']] },
      'Early in retirement, you’re selling shares to live on while prices are down. Those shares are gone and can’t recover. Later on, the pile is bigger and a crash hurts less.',
      { list: ['Keep 1–2 years of spending in cash or short-term bonds at the start of retirement.', 'Be willing to cut spending 10% in a bad year.', 'Part-time work in the first few years helps a lot.'] },
    ],
  }],
  '7.4.4': [{
    title: 'An early retiree at 60',
    body: [
      'Pat retires at 60 with $400,000 in an RRSP, $150,000 in a TFSA and $100,000 in a taxable account. CPP and OAS will start at 65 or later.',
      { title: 'One common plan', ex: [['Ages 60–65', 'draw about $40,000 a year from the RRSP, in low tax brackets'], ['65 onward', 'CPP and OAS start; RRSP is smaller, so required withdrawals are smaller'], ['Taxable account', 'used along the way; only half of gains taxed'], ['TFSA', 'last, or for big one-off costs. Withdrawals don’t count as income', 'good']] },
      'Why bother? If Pat left the RRSP untouched, it would have to become a RRIF by 71, with required withdrawals of about 5% a year and rising. On top of CPP and OAS, that could push income into higher brackets and toward the OAS clawback.',
      'At death, a whole RRSP or RRIF counts as income in that one year unless it goes to a spouse. Drawing it down earlier at low rates can save a lot of tax.',
    ],
  }],
  '7.5.1': [{
    title: 'How the common ones work',
    body: [
      { title: 'Real patterns reported in Canada', ex: [['“CRA” call: pay now in gift cards or Bitcoin or be arrested', 'The CRA never does this', 'bad'], ['New online friend shows you their crypto profits, invites you to a platform', 'The platform is fake; withdrawals never work', 'bad'], ['“Wealthsimple support” texts a link to fix your account', 'Phishing for your login', 'bad'], ['Guaranteed 2% a week', 'No real investment pays that', 'bad']] },
      'Canadians report hundreds of millions of dollars lost to fraud every year, and most cases are never reported. Young adults are targeted heavily through social media and job offers.',
      'Before investing with anyone, look them up at aretheyregistered.ca. If they’re not registered, don’t send money.',
      { tip: 'If you’re hit, call your bank first, then report it to the Canadian Anti-Fraud Centre. Speed matters for getting money frozen.' },
    ],
  }],
  '7.5.2': [{
    title: 'What advice actually costs',
    body: [
      { title: 'On a $200,000 portfolio', ex: [['Fee-only planner: one-time plan', '≈ $1,500–$4,000', 'good'], ['Advisor charging 1% of assets', '$2,000 every year'], ['Bank mutual funds at 2% MER', '$4,000 every year, built into the fund', 'bad']] },
      'The 1% and 2% options charge every year, and the bill grows as your money grows. A one-time plan from a fee-only planner, then a low-cost ETF, often costs less over a decade than one year of the others.',
      'In Alberta, almost anyone can call themselves a “financial advisor”. Look for real credentials like CFP or QAFP, and ask: “Are you required to put my interests first, and how exactly are you paid?”',
    ],
  }],
  '7.5.3': [{
    title: 'Alberta’s three documents',
    body: [
      { title: 'What each one covers', ex: [['Will', 'who gets your things, and who handles it (executor)'], ['Enduring power of attorney', 'who manages your money if you can’t'], ['Personal directive', 'who makes health decisions if you can’t']] },
      'Without a will, Alberta law decides who inherits. An unmarried partner may get less than you’d expect.',
      'Named beneficiaries on a TFSA, RRSP or work pension skip the will and pay out directly. Naming a spouse as TFSA successor holder lets the TFSA simply continue in their name.',
      'Alberta’s probate fee is capped at $525, among the lowest in Canada. The bigger cost is tax: an RRSP or RRIF that doesn’t go to a spouse is taxed as income in the year of death, which can take close to half of a large account.',
      { tip: 'Alberta’s government website has free templates for the power of attorney and personal directive. A simple will from a lawyer often costs a few hundred dollars.' },
    ],
  }],
  '7.6.1': [{
    title: 'Alex’s plan, filled in',
    body: [
      { title: 'One-page plan', ex: [['Goals', 'Japan trip 2027 · condo by 2031 · retire around 55'], ['Savings rate', '24% of take-home, aiming for 30%'], ['Account order', 'card paid · match · emergency fund · FHSA · TFSA · RRSP'], ['Investment mix', 'one all-in-one ETF, 90% stocks'], ['Protection', 'disability cover at work, will and power of attorney this year'], ['Next three moves', 'open FHSA · raise auto-deposit by $50 · book a will appointment']] },
      'The “next three moves” line is the useful part. Each one is small enough to finish in a week.',
      'Put the plan somewhere you’ll see it, and set a yearly reminder. Update the numbers, check the goals still fit, and pick three new moves.',
    ],
  }],
  '7.6.2': [{
    title: 'What the model is doing',
    body: [
      'The projection below pulls every branch together. If Alex invests $600 a payday ($15,600 a year) for 32 years and earns 5% after inflation:',
      { title: 'At age 55, in today’s dollars', ex: [['Total put in', '$499,200'], ['Growth', '≈ $675,000', 'good'], ['Portfolio', '≈ $1,175,000', 'total'], ['Sustainable spending at 3.5%', '≈ $41,000 a year', 'good']] },
      'More than half the final balance is growth, not contributions. That’s the payoff from starting at 23 instead of 33.',
      'Try changing one thing at a time: the savings rate, the fee, the return, the retirement age. You’ll see that savings rate and time move the result most, and fees are the drag you can fully control.',
    ],
  }],
});
