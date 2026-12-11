// Branch 2 deep dives: worked examples and the details that matter.
import { deep } from './kit.js';

deep({
  '2.1.1': [{
    title: 'One month, two cards',
    body: [
      'Maya keeps $1,400 in chequing. In March she spends $1,150: groceries, gas, a concert ticket. On debit, every tap pulls money out the same second, so the balance shows her exactly what’s left.',
      'Her friend Jon makes the same purchases on a credit card. His chequing still says $1,400 all month, which feels great and is a bit of a lie. The $1,150 is waiting on his statement.',
      { title: 'Jon’s month on credit', ex: [['Spent on the card in March', '$1,150'], ['Statement arrives April 2', '$1,150 owing'], ['Pays in full by April 23', '$0 interest'], ['Cash back at 1%', '+$11.50', 'good'], ['Credit history', '+1 on-time month', 'good']] },
      'If Jon only paid $400, the other $750 would start costing about $13 a month at 21%, and his 1% cash back would be gone after one month of interest.',
      { tip: 'Credit cards also protect you better. If a debit card number is stolen, the money is gone from your account while the bank investigates. With credit, it’s the bank’s money that’s missing, not yours.' },
    ],
  }],
  '2.1.2': [{
    title: 'Timing a big purchase',
    body: [
      'Say your statement date is the 5th of each month and your due date is the 26th (21 days later).',
      { title: 'Buy a $900 laptop on…', ex: [['April 4 (day before statement)', 'Due April 26: 22 days to pay'], ['April 6 (day after statement)', 'Due May 26: 50 days to pay', 'good']] },
      'Same laptop, same price, more than twice the time before the money leaves your account. This only works if you pay the full statement balance each time. The moment you carry a balance, there is no free float at all.',
      'Your statement date and due date are printed on every statement and in your card app. Many banks let you move the due date to a few days after payday, which makes autopay easy to afford.',
      { tip: 'Mailed payments and some bank transfers take 1–3 business days to land. Pay a few days before the due date, or set autopay, which counts on time.' },
    ],
  }],
  '2.1.3': [{
    title: 'What happens when you pay the minimum',
    body: [
      'Priya’s statement balance is $1,000. The minimum is $30. She pays $30 and thinks she’s fine. She isn’t, at most Canadian banks.',
      'When you don’t pay the statement balance in full, most big Canadian banks charge interest on every purchase from the day you made it, not just on what’s left after your payment. The grace period disappears for that statement.',
      { title: 'Priya’s next statement (20.99%)', ex: [['Unpaid balance', '$970'], ['Interest on purchases, back to their dates', '≈ $17', 'bad'], ['New purchases this cycle', 'also no grace period', 'bad'], ['Next minimum', '≈ $30 again']] },
      'The grace period comes back once you pay a statement in full again. So if you slip one month, the fastest fix is to pay the whole thing as soon as you can, not to keep making minimums.',
      { tip: 'Missing even the minimum adds a late fee, and two missed payments in a year can push your rate up to around 25% or more on many cards.' },
    ],
  }],
  '2.1.4': [{
    title: 'The math behind the trap',
    body: [
      'Card interest is quoted yearly but charged daily. 20.99% ÷ 365 = about 0.0575% per day. On a $3,000 balance that’s $1.73 a day, every day, including weekends.',
      { title: '$3,000 at 20.99%, first month', ex: [['Interest for the month', '$52.48', 'bad'], ['Minimum payment (3%)', '$90.00'], ['Actually paid off the balance', '$37.52'], ['Balance next month', '$2,962.48']] },
      'Out of a $90 payment, $52 went to the bank and $38 went to your debt. That ratio barely changes for years. Because the minimum shrinks as the balance shrinks, you never speed up.',
      'Fix it by choosing a fixed payment you can afford and never letting it shrink. At $150 a month the same $3,000 is gone in about 2 years with roughly $700 of interest. At the minimum it takes well over 15 years.',
      { tip: 'Already carrying a balance? Stop using that card for new purchases (use debit for a while), so every payment goes to the old balance instead of chasing new spending.' },
    ],
  }],
  '2.1.5': [{
    title: 'What a cash advance really costs',
    body: [
      'Kai takes $300 from an ATM with his credit card to pay a friend back. Here is what that costs if he pays it off with his next statement, about a month later.',
      { title: '$300 cash advance', ex: [['Cash advance fee (often $3.50–$5 or 1%)', '$5.00', 'bad'], ['Interest from day one at 22.99%, ~30 days', '$5.67', 'bad'], ['ATM fee', '$3.00', 'bad'], ['Total cost of borrowing $300 for a month', '$13.67', 'total']] },
      'That’s about 4.6% for one month. An e-transfer from chequing would have cost nothing.',
      'Balance transfers can be worth it, if you plan them. Moving $4,000 from a 21% card to a 0% promo for 12 months with a 3% fee costs $120. Left on the old card, the same $4,000 would build up to about $840 of interest in a year. But if you don’t pay it off before the promo ends, the rate jumps, often to 20%+.',
      { tip: 'Buying in USD? Some Canadian cards charge no foreign transaction fee. If you shop on US sites or travel a lot, one of those saves 2.5% on every purchase.' },
    ],
  }],
  '2.1.6': [{
    title: 'Running the numbers on a fee card',
    body: [
      'Jess spends $1,200 a month on her card. She compares a no-fee 1% cash back card with a $139 card that averages 2.5% on her spending (more on groceries and gas, less elsewhere).',
      { title: 'One year, $14,400 of spending', ex: [['No-fee card: 1% back', '$144'], ['Fee card: 2.5% back', '$360'], ['Minus annual fee', '−$139', 'bad'], ['Fee card net', '$221', 'good'], ['Difference', '+$77 a year for the fee card', 'total']] },
      'Now say she cuts her spending to $500 a month. The fee card earns $150, minus $139, so $11 net. The no-fee card earns $60. Fee cards only work when you spend enough on their bonus categories.',
      'Points cards are harder to compare. A “50,000 point welcome bonus” is only worth what you redeem it for. Many travel points are worth about 1–2 cents each when used for flights, and less for gift cards or merchandise.',
      { tip: 'Merchants in Canada pay roughly 1.4% to 2.5% per credit card sale, more for premium cards. That’s why some small shops prefer debit or add a surcharge.' },
    ],
  }],
  '2.2.1': [{
    title: 'What’s actually on your report',
    body: [
      'Your credit report is a list, not a number. For each account it shows the lender, when you opened it, your limit, your balance, and a payment history, month by month.',
      { title: 'Inside a typical report', ex: [['Personal info', 'Name, birth date, addresses, employers'], ['Accounts (tradelines)', 'Cards, loans, lines of credit, phone plans'], ['Payment history', 'On time, 30, 60, 90+ days late'], ['Inquiries', 'Who checked your credit and when'], ['Public records and collections', 'Bankruptcy, debts sent to collections']] },
      'Accounts usually show a rating like R1 (paid as agreed) to R9 (bad debt or collections). R means revolving (cards), I means instalment (loans), O means open (like a line of credit).',
      'Negative info doesn’t stay forever. In most provinces, late payments and collections drop off after about six years, and a first bankruptcy after six to seven years.',
      { tip: 'Two people with “perfect” habits can have different scores at Equifax and TransUnion, because lenders don’t all report to both bureaus.' },
    ],
  }],
  '2.2.2': [{
    title: 'Paying in full and still looking maxed out',
    body: [
      'Liam has a $1,500 limit. He spends $1,350 a month and pays the full statement every time. His score is stuck in the 600s and he can’t figure out why.',
      'Most card issuers report your balance to the bureaus on or around the statement date. So every month, the bureaus see $1,350 of $1,500 used: 90% utilization. They don’t know he pays it off two weeks later.',
      { title: 'Two ways Liam fixed it', ex: [['Pay $1,000 a few days before the statement date', 'Reports $350 = 23%', 'good'], ['Ask for a limit increase to $5,000', 'Reports $1,350 = 27%', 'good']] },
      'Utilization is counted per card and across all your cards. A $900 balance on a $1,000 card can hurt even if your total limits are $20,000.',
      { tip: 'Because utilization has no memory, it’s the fastest score fix there is. Lower your reported balance and the score usually recovers within a month or two.' },
    ],
  }],
  '2.2.4': [{
    title: 'Building from zero, month by month',
    body: [
      'Ana is 19 and has no credit history. Her bank offers a student card with a $500 limit. Here is the slow path that works.',
      { title: 'Ana’s first year', ex: [['Month 1', 'Puts her $45 phone bill on the card'], ['Every month', 'Autopay pays the full statement'], ['Utilization', '$45 ÷ $500 = 9%', 'good'], ['Month 6', 'First score appears, often in the 650–700 range'], ['Month 12', 'Asks for a limit increase, keeps the card']] },
      'If she can’t get approved, a secured card works the same way. She deposits, say, $500, and that becomes her limit. After 6 to 12 months of on-time payments, many issuers return the deposit and convert it to a regular card.',
      'To check her own report for free, she can go straight to Equifax Canada and TransUnion Canada online. Errors to look for: accounts she never opened, wrong late payments, or someone else’s info mixed in.',
      { tip: 'Renting? Some landlords and rent-reporting services can add on-time rent to your credit file. It helps people with thin files.' },
    ],
  }],
  '2.3.1': [{
    title: 'Same $10,000, two very different debts',
    body: [
      'Two people borrow $10,000 and pay it back over 5 years.',
      { title: 'Comparing the cost', ex: [['Federal student loan (no interest)', 'Total paid: $10,000', 'good'], ['Car loan at 7.99%', 'Total paid: ≈ $12,160'], ['Credit card at 20.99%, $270/month', 'Total paid: ≈ $16,200', 'bad']] },
      'The rate decides the cost. What it buys decides whether it was worth it. A degree that raises your pay by $15,000 a year pays back fast. A car is needed by many people in Alberta, but a $55,000 truck on a $50,000 salary eats years of savings.',
      'A useful gut check: if what you’re buying will be worth less than what you still owe on it a year from now, be careful with the loan.',
    ],
  }],
  '2.3.2': [{
    title: 'Variable payments in real life',
    body: [
      'Most variable-rate car loans and lines of credit change the payment right away when prime moves. Many variable mortgages keep the same payment and change how much goes to interest instead.',
      { title: '$300,000 variable mortgage, 25 years', ex: [['At 4.5%', '≈ $1,660/month'], ['Rates rise 1% to 5.5%', '≈ $1,840/month', 'bad'], ['Rates fall 1% to 3.5%', '≈ $1,500/month', 'good']] },
      'That $175 swing per month is the trade-off. Historically, variable rates have often come out cheaper over a full term, but not always, and the years when they don’t can be stressful.',
      { tip: 'The Bank of Canada announces rate decisions on eight scheduled dates a year. Banks usually change prime the same day.' },
    ],
  }],
  '2.3.3': [{
    title: 'The LOC that never goes away',
    body: [
      'Noah opens a $10,000 line of credit at prime + 2% (about 6.95%) for a $6,000 emergency. The minimum payment is interest only: about $35 a month.',
      { title: 'Two ways it can go', ex: [['Pays only the $35 interest for 5 years', 'Still owes $6,000, paid $2,100', 'bad'], ['Pays $185/month', 'Gone in about 3 years, ≈ $660 interest', 'good']] },
      'For student loans: after you finish school there’s a 6-month period before payments start. The federal part has no interest. Your monthly payment is set over about 9.5 years by default, but you can pay it off faster with no penalty.',
      { tip: 'The Repayment Assistance Plan looks at family income and size. If your income is low enough, your payment can drop to $0 while staying in good standing.' },
    ],
  }],
  '2.3.4': [{
    title: 'The real cost of a $40,000 car',
    body: [
      'Sara buys a new $40,000 SUV in Edmonton. With 5% GST it’s $42,000. She finances it at 6.99% over 6 years.',
      { title: 'Six years of ownership', ex: [['Monthly payment', '≈ $716'], ['Total paid', '≈ $51,560'], ['Interest', '≈ $9,560', 'bad'], ['Worth after 6 years (≈ 15%/yr drop)', '≈ $15,100'], ['Net cost of owning it', '≈ $36,460', 'total']] },
      'Her coworker buys a 3-year-old version of the same SUV for $26,000 cash. Six years later it’s worth about $10,000. Net cost: about $16,000. Insurance, gas and repairs come on top for both, and older cars cost more to repair, but the gap is still huge.',
      { tip: 'Watch for 0% financing deals. Sometimes the dealer drops a cash rebate to give you 0%, so the cash price would have been cheaper. Ask for both prices.' },
    ],
  }],
  '2.3.5': [{
    title: 'How the payday loop works',
    body: [
      'Dev is $400 short on rent. He takes a payday loan: $400 now, $456 due in two weeks. On payday he repays it, which leaves him $456 short again, so he borrows again.',
      { title: 'Dev after 3 months of rolling it', ex: [['Loans taken', '6'], ['Fees paid', '6 × $56 = $336', 'bad'], ['Still owes', '$456', 'bad']] },
      'He paid $336 to borrow $400 for three months. A $400 credit card cash advance, as bad as it is, would have cost around $25 for the same time.',
      'BNPL is different. Paying $200 in four $50 payments at 0% costs nothing, if you never miss one. The risk is stacking: five plans at once, auto-payments hitting on different days, and $10 to $30 late fees.',
      { tip: 'Alberta caps the cost of payday loans and gives you two business days to cancel one for free. The federal cap is $14 per $100 borrowed.' },
    ],
  }],
  '2.4.1': [{
    title: 'Where your first payment goes',
    body: [
      'Ben and Ali borrow $380,000 at 4.4% over 25 years. Their monthly payment is about $2,090.',
      { title: 'Month 1 vs month 240', ex: [['Month 1: interest', '≈ $1,393', 'bad'], ['Month 1: principal', '≈ $697'], ['Month 240: interest', '≈ $415'], ['Month 240: principal', '≈ $1,680', 'good']] },
      'Over the full 25 years they’ll pay about $248,000 in interest on top of the $380,000. Shaving the rate by 0.5% saves about $31,000. Choosing 20 years instead of 25 raises the payment by about $290 a month but saves about $54,000 of interest.',
      { tip: 'Canadian fixed-rate mortgages compound semi-annually by law, so the real numbers come out slightly lower than a simple monthly calculator.' },
    ],
  }],
  '2.4.2': [{
    title: 'Renewal shock',
    body: [
      'Many people who bought in 2021 locked in 5-year terms around 2%. When those terms renewed in 2026, rates were closer to 4% to 4.5%.',
      { title: '$400,000 balance at renewal, 20 years left', ex: [['At 2.0%', '≈ $2,020/month'], ['At 4.25%', '≈ $2,470/month', 'bad'], ['Difference', '+$450/month', 'total']] },
      'That’s what the stress test tries to protect against: if you can afford payments at a rate 2% higher, a renewal jump is painful but not a disaster.',
      'At renewal you can switch lenders without a new stress test if you keep the same amount and amortization (a “straight switch”). That gives you real power to shop around.',
    ],
  }],
  '2.4.3': [{
    title: 'The full cost to buy in Edmonton',
    body: [
      'Taylor buys a $420,000 condo with 10% down.',
      { title: 'Upfront and monthly', ex: [['Down payment (10%)', '$42,000'], ['Mortgage before insurance', '$378,000'], ['CMHC premium (3.10%)', '$11,718 (added to the loan)'], ['Total mortgage', '$389,718'], ['Closing costs (lawyer, inspection, title, adjustments)', '≈ $3,000–$5,000'], ['Monthly payment at 4.4%, 25 years', '≈ $2,150'], ['Condo fees + property tax (rough)', '≈ $600/month']] },
      'The premium isn’t paid in cash, but it isn’t free: Taylor pays interest on that $11,718 for 25 years too. Getting to 20% down would remove it entirely.',
      { tip: 'First-time buyers can combine an FHSA ($40,000 lifetime) and the RRSP Home Buyers’ Plan (up to $60,000) for a down payment. A couple can each use both.' },
    ],
  }],
  '2.4.4': [{
    title: 'Why breaking a fixed mortgage can sting',
    body: [
      'Mia has a $350,000 fixed mortgage at 5.2% with 3 years left in the term. She sells her place. The bank’s current 3-year rate is 4.0%.',
      { title: 'Penalty estimate', ex: [['3 months’ interest', '≈ $4,550'], ['IRD: (5.2% − 4.0%) × $350,000 × 3 years', '≈ $12,600', 'bad'], ['She pays the greater', '≈ $12,600', 'total']] },
      'Big banks often calculate the IRD using a “posted rate minus discount” method that can make it even larger. Credit unions and monoline lenders often use friendlier formulas.',
      'Ways around it: many mortgages are “portable” (move it to the new home), or the buyer can sometimes assume it. Variable mortgages are usually capped at 3 months’ interest, which is why people who expect to move often pick variable.',
    ],
  }],
  '2.4.5': [{
    title: 'The 5% rule on a real Edmonton condo',
    body: [
      'A two-bedroom condo costs $420,000. A similar one rents for $1,800 a month.',
      { title: 'Owner’s yearly unrecoverable costs', ex: [['Property tax (≈1%)', '$4,200'], ['Maintenance and condo fees on repairs (≈1%)', '$4,200'], ['Cost of capital (≈3%)', '$12,600'], ['Total ≈ 5%', '$21,000/yr = $1,750/month', 'total']] },
      'Rent is $1,800, owning costs about $1,750 in money you never get back. That’s close to a tie, so other things decide it: how long you’ll stay, whether you want the stability, and whether you’d really invest the difference as a renter.',
      'In Toronto, the same math often says rent. In many Alberta cities, buying is closer to even or slightly ahead, especially if you stay 7+ years.',
    ],
  }],
  '2.5.1': [{
    title: 'Planning a real payoff',
    body: [
      'Zoe has three debts and $700 a month for them.',
      { title: 'Zoe’s debts', ex: [['Store card', '$900 at 29.99%, min $30'], ['Credit card', '$4,200 at 20.99%, min $120'], ['Car loan', '$9,000 at 7.9%, min $220'], ['Minimums total', '$370'], ['Extra each month', '$330', 'good']] },
      'Avalanche: the $330 extra goes to the store card first (highest rate), gone in about 3 months. Then $360 extra goes to the credit card. Then everything hits the car loan.',
      'Here, avalanche and snowball pick the same first target because the smallest debt also has the highest rate. They split on the second target only if a small balance has a low rate. When that happens, the money difference is often a few hundred dollars, so pick whichever keeps you going.',
      { tip: 'Call your card company and ask for a lower rate. It works more often than people think, especially if you’ve paid on time for a year.' },
    ],
  }],
  '2.5.2': [{
    title: 'What a consumer proposal actually looks like',
    body: [
      'Chris owes $48,000 on cards and a line of credit and can’t keep up. A Licensed Insolvency Trustee reviews his budget and proposes that he repay $18,000 over 5 years: $300 a month, no interest.',
      { title: 'Chris’s proposal', ex: [['Debt owed', '$48,000'], ['Agreed repayment', '$18,000 over 60 months'], ['Monthly payment', '$300'], ['Interest', '$0', 'good'], ['Credit report', 'Noted for 3 years after it’s done (max 6 from filing)', 'bad']] },
      'Creditors vote on it. If they accept, collection calls stop and interest freezes. Chris keeps his car and doesn’t go bankrupt. The trustee’s fees are regulated and paid out of his payments.',
      'Before it gets that far, a non-profit credit counselling agency can often set up a debt management plan: lenders agree to cut or freeze interest, and you repay the full amount over about 5 years.',
    ],
  }],
});
