// Branch 3 deep dives: worked examples and the details that matter.
import { deep } from './kit.js';

deep({
  '3.1.1': [{
    title: 'Sam buys a car',
    body: [
      'Sam buys a $24,000 car. He puts $4,000 down from savings and borrows the other $20,000. Here’s what changes in his books:',
      { title: 'The car purchase', ex: [['Car (asset)', '+$24,000', 'good'], ['Savings (asset)', '−$4,000', 'bad'], ['Car loan (liability)', '+$20,000', 'bad'], ['Check: assets went up', '$20,000'], ['Check: liabilities went up', '$20,000', 'total']] },
      'Both sides moved by $20,000, so the scale stays level. His equity (what he actually owns outright) didn’t change on purchase day. He swapped $4,000 of cash for $4,000 of car, and borrowed the rest.',
      'Here’s Sam’s whole picture after the purchase:',
      { title: 'Sam’s balance sheet', ex: [['Chequing', '$3,000'], ['TFSA', '$8,000'], ['Car', '$24,000'], ['Total assets', '$35,000', 'total'], ['Car loan', '$20,000'], ['Credit card', '$1,200'], ['Total liabilities', '$21,200', 'total'], ['Equity (net worth)', '$13,800', 'good']] },
      { tip: 'Equity is always the leftover: assets minus liabilities. When people say “net worth”, this is the number they mean.' },
    ],
  }],
  '3.1.2': [{
    title: 'A dog-walking business, sorted',
    body: [
      'Jess runs a dog-walking business in Edmonton. Every number in her books lands in one of the five types:',
      { title: 'Jess’s accounts', ex: [['Business chequing: $2,100', 'Asset'], ['Leashes, treats, a used e-bike', 'Asset'], ['Owes $600 on the business card', 'Liability'], ['The $1,000 she put in to start', 'Equity'], ['$3,400 of walks this month', 'Revenue'], ['$220 gas, $90 insurance', 'Expense']] },
      'Assets, liabilities and equity are a snapshot. They carry over from year to year. Revenue and expenses are a running tally that resets every year.',
      'At year end the tally gets folded into equity. If Jess earned $38,000 of revenue and had $9,500 of expenses, her $28,500 profit gets added to her equity, and revenue and expenses start again at zero on January 1.',
      { tip: 'Quick test for any account: is it something you have (asset), something you owe (liability), the owner’s stake (equity), money earned (revenue), or money used up to earn it (expense)?' },
    ],
  }],
  '3.1.3': [{
    title: 'One deposit, two sets of books',
    body: [
      'You deposit $500 at the bank. The money is now the bank’s cash, but the bank owes it back to you whenever you ask. To the bank, your account is a debt.',
      { title: 'The bank’s entry', ex: [['Dr Cash (bank’s asset goes up)', '$500'], ['Cr Customer deposits (bank’s liability goes up)', '$500']] },
      { title: 'Your entry', ex: [['Dr Chequing (your asset goes up)', '$500'], ['Cr Income or another account', '$500']] },
      'Your statement is printed from the bank’s books, so it says “credit” when your balance goes up. In your own books, the same deposit is a debit.',
      'Credit cards flip the other way. Your card balance is money you owe the bank, so to the bank it’s an asset (a loan it made). A purchase is a debit on your card statement, and a payment shows up as a credit.',
      { tip: 'If your credit card shows a “credit balance”, you overpaid (maybe after a refund) and the bank owes you money. You can ask for it back.' },
    ],
  }],
  '3.2.1': [{
    title: 'A week in one T-account',
    body: [
      'Here’s Alex’s chequing account for one week, drawn as a T. Money in goes on the left (debit), money out goes on the right (credit), because chequing is an asset.',
      { title: 'Chequing', ex: [['Starting balance (left)', '$1,000'], ['Paycheque (left)', '+$1,800', 'good'], ['Rent (right)', '−$1,100', 'bad'], ['Groceries (right)', '−$140', 'bad'], ['Left total − right total', '$1,560 debit balance', 'total']] },
      'The balance sits on the side that’s bigger. Assets normally have a debit balance. Liabilities like a credit card normally have a credit balance. If chequing ever shows a credit balance, you’re overdrawn.',
      'Every entry touches two T-accounts. The $1,100 on the right of chequing also shows up on the left of “Rent expense”. Add up every left and every right across all accounts and they match to the cent.',
    ],
  }],
  '3.2.2': [{
    title: 'Why DEALER works',
    body: [
      'DEALER isn’t a random rule. It falls straight out of the equation Assets = Liabilities + Equity.',
      { list: ['Assets sit on the left of the equation, so they go up on the left (debit).', 'Liabilities and equity sit on the right, so they go up on the right (credit).', 'Revenue makes the owner richer, so it acts like equity: up with a credit.', 'Expenses and dividends (or owner draws) make the owner poorer, so they work opposite to equity: up with a debit.'] },
      { title: 'Jess takes $300 out of the business for herself', ex: [['Dr Owner draws (D in DEALER, goes up)', '$300'], ['Cr Business chequing (asset goes down)', '$300']] },
      'The draw isn’t an expense. It didn’t help earn any revenue. It’s the owner taking profit out, so it lowers equity directly.',
      { tip: 'If you forget the rule, ask: “What did I get, and where did it come from?” What you got is the debit. Where it came from is the credit.' },
    ],
  }],
  '3.2.3': [{
    title: 'Five real entries, including a tricky one',
    body: [
      { title: 'Alex’s month', ex: [['Rent by e-transfer', 'Dr Rent expense $1,100 / Cr Chequing $1,100'], ['Gas on credit card', 'Dr Transport expense $60 / Cr Credit card $60'], ['Pay off the card', 'Dr Credit card $60 / Cr Chequing $60'], ['Move $500 to TFSA', 'Dr TFSA $500 / Cr Chequing $500']] },
      'Look at the TFSA transfer. There’s no expense. Saving just moves money from one asset to another, so your net worth doesn’t change. Paying off a card is the same: cash goes down, debt goes down, net worth stays put. The spending was already counted when you bought the gas.',
      'Some entries need more than two lines. A $450 car loan payment is part principal and part interest:',
      { title: 'Car loan payment', ex: [['Dr Car loan (principal)', '$380'], ['Dr Interest expense', '$70'], ['Cr Chequing', '$450', 'total']] },
      'Debits add up to $450, credits add up to $450. Only the $70 of interest is a real cost. The $380 just paid down what you owe.',
    ],
  }],
  '3.2.4': [{
    title: 'When does the money count?',
    body: [
      'Priya is a freelance web designer. She finishes a $2,000 website on December 20. The client pays on January 15.',
      { title: 'Accrual vs cash', ex: [['Accrual: revenue lands in', 'December (when the work was done)'], ['Dec 20 entry', 'Dr Accounts receivable / Cr Revenue $2,000'], ['Jan 15 entry', 'Dr Cash / Cr Accounts receivable $2,000'], ['Cash basis: revenue lands in', 'January (when paid)']] },
      'Accrual gives a truer picture of each month. It’s what companies use, and the CRA generally expects self-employed people to report on accrual too. Farmers and fishers are the main exception.',
      'It works for costs as well. If Priya pays $1,200 in January for a year of insurance, accrual spreads it out at $100 a month. The unused part sits on her balance sheet as a “prepaid” asset.',
      { tip: 'A trial balance only proves debits equal credits. If you record $60 of gas as “Groceries”, it still balances. It catches math errors, not wrong-account errors.' },
    ],
  }],
  '3.3.1': [{
    title: 'A bike shop’s year, line by line',
    body: [
      'Spoke & Chain is a small bike repair shop. Here’s its income statement for the year, read top to bottom:',
      { title: 'Income statement', ex: [['Revenue (repairs and parts sold)', '$120,000'], ['Cost of parts sold', '−$42,000', 'bad'], ['Gross profit', '$78,000', 'total'], ['Rent', '−$24,000', 'bad'], ['Wages', '−$30,000', 'bad'], ['Insurance and software', '−$6,000', 'bad'], ['Operating income', '$18,000', 'total'], ['Interest on the bank loan', '−$2,000', 'bad'], ['Income before tax', '$16,000'], ['Tax (11% small-business rate in Alberta)', '−$1,760', 'bad'], ['Net income', '$14,240', 'good']] },
      'Each line answers a different question. Gross profit: is the core work worth doing? Here every $100 of sales leaves $65 after parts. Operating income: does the whole shop make money before financing? Net income: what’s left for the owner?',
      'Net margin is net income ÷ revenue: $14,240 ÷ $120,000 = about 12%. Out of every $100 a customer pays, the owner keeps about $12.',
    ],
  }],
  '3.3.2': [{
    title: 'Same shop, December 31',
    body: [
      { title: 'Balance sheet', ex: [['Cash', '$12,000'], ['Parts on the shelf (inventory)', '$8,000'], ['Tools and equipment', '$15,000'], ['Total assets', '$35,000', 'total'], ['Owed to suppliers (accounts payable)', '$5,000'], ['Bank loan', '$20,000'], ['Owner’s equity', '$10,000'], ['Liabilities + equity', '$35,000', 'total']] },
      'Cash went from $5,000 to $12,000 during the year. The cash flow statement explains the $7,000 jump:',
      { title: 'Cash flow statement', ex: [['Operating (running the shop)', '+$21,000', 'good'], ['Investing (bought new tools)', '−$6,000', 'bad'], ['Financing (repaid $5,000 of loan, owner took $3,000)', '−$8,000', 'bad'], ['Net change in cash', '+$7,000', 'total']] },
      'Operating cash is the one to watch. A healthy business makes its cash from operations, not from borrowing or selling off equipment.',
    ],
  }],
  '3.3.3': [{
    title: 'Profitable and broke',
    body: [
      'Northline Printing has $20,000 in the bank. It lands a big $50,000 order. Paper, ink and overtime cost $35,000, all paid this month. The customer pays in 60 days.',
      { title: 'This month', ex: [['Profit on the income statement', '+$15,000', 'good'], ['Cash out to suppliers and staff', '−$35,000', 'bad'], ['Cash in from the customer', '$0'], ['Bank balance', '−$15,000', 'bad']] },
      'On paper it had a great month. In real life it can’t make payroll unless it has a line of credit. This is how fast-growing companies fail: every new order eats cash before it brings any in.',
      'You can see the link in the statements. The $15,000 profit adds to equity on the balance sheet. The cash flow statement starts from that $15,000, then subtracts the $50,000 increase in money owed by customers, giving −$35,000 of operating cash.',
      'It works the other way too. If the shop buys a $10,000 oven and expects it to last 5 years, the income statement shows only $2,000 of depreciation this year. The cash flow statement shows the full $10,000 leaving.',
    ],
  }],
  '3.4.1': [{
    title: 'What’s in the filing',
    body: [
      'Search sedarplus.ca for any Canadian public company. The documents you want:',
      { list: ['Annual financial statements: the three statements plus notes. Audited.', 'MD&A (management’s discussion and analysis): management explains the year in plain words. Read this first.', 'Interim reports: the same statements every quarter, unaudited.', 'Annual information form (AIF): the business, its risks, who runs it.'] },
      'US companies file on EDGAR (sec.gov). The annual report is the 10-K and the quarterly is the 10-Q. Most big companies also post everything on their “Investors” page, which is often easier to navigate.',
      'Canadian companies report under IFRS and US companies under US GAAP. They’re close enough that the ratios in the next quest work on both.',
      { tip: 'Don’t skip the notes. Things like lawsuits, debt due dates and how revenue is counted live there, not in the main tables.' },
    ],
  }],
  '3.4.2': [{
    title: 'Running the ratios on a grocery chain',
    body: [
      'Prairie Grocers (made-up company) reports these numbers for the year:',
      { title: 'Prairie Grocers', ex: [['Revenue', '$10.0B'], ['Net income', '$300M'], ['Shareholders’ equity', '$3.0B'], ['Debt', '$4.5B'], ['Shares outstanding', '100M'], ['Share price', '$45']] },
      { title: 'The ratios', ex: [['Net margin = 300M ÷ 10B', '3%'], ['ROE = 300M ÷ 3B', '10%'], ['Debt-to-equity = 4.5B ÷ 3B', '1.5'], ['EPS = 300M ÷ 100M shares', '$3.00'], ['P/E = $45 ÷ $3.00', '15', 'total']] },
      'A 3% margin sounds terrible, but it’s normal for groceries. They sell a huge volume at thin margins. A software company might run 25% margins. Always compare a company to others in the same industry.',
      'A P/E of 15 means you pay $15 for each $1 of yearly profit. Flip it and you get the earnings yield: 1 ÷ 15 = about 6.7% a year. A P/E of 40 means investors expect a lot of growth to justify the price.',
    ],
  }],
  '3.4.3': [{
    title: 'Spotting the gap between sales and cash',
    body: [
      'One of the best warning signs is customers taking longer and longer to pay. You measure it with days sales outstanding (DSO): receivables ÷ sales × 365.',
      { title: 'A company over two years', ex: [['Year 1: $12M owed on $100M of sales', '44 days to get paid'], ['Year 2: $25M owed on $110M of sales', '83 days to get paid', 'bad'], ['Sales growth', '+10%'], ['Receivables growth', '+108%', 'bad']] },
      'Sales grew 10%, but money owed by customers more than doubled. Either customers are struggling to pay, or the company is booking sales that may never turn into cash. Either way, look closer.',
      { list: ['A “going concern” note: the auditor doubts the company survives the next year.', 'Changing auditors, or filing late.', '“Adjusted” profit that leaves out costs that show up every single year.', 'Net income rising for years while operating cash flow stays flat or falls.'] },
    ],
  }],
  '3.5.1': [{
    title: 'Alex, Inc.',
    body: [
      'Alex is 23, lives in Edmonton and earns $62,000 a year. Here’s their year written like a company’s:',
      { title: 'Income statement', ex: [['Salary', '$62,000'], ['Income tax (federal + Alberta)', '−$8,014', 'bad'], ['CPP and EI', '−$4,491', 'bad'], ['Take-home pay', '$49,495', 'total'], ['Rent', '−$15,600'], ['Food and eating out', '−$7,200'], ['Car (insurance, gas, upkeep)', '−$5,400'], ['Phone and internet', '−$1,500'], ['Games, going out, hobbies', '−$3,600'], ['Everything else', '−$4,200'], ['Saved', '$11,995', 'good']] },
      'Savings rate = $11,995 ÷ $49,495 = 24%. That’s Alex’s net margin, and the single best number to track year to year.',
      { title: 'Balance sheet, Dec 31', ex: [['Chequing', '$2,400'], ['TFSA', '$14,000'], ['Car (what it would sell for)', '$11,000'], ['Student loan', '−$9,800', 'bad'], ['Credit card', '−$600', 'bad'], ['Net worth', '$17,000', 'total']] },
      { tip: 'Value things like a car at what you could sell them for today, not what you paid. Cars lose value every year, and your balance sheet should show that.' },
    ],
  }],
  '3.5.2': [{
    title: 'Alex’s November close',
    body: [
      { title: '20 minutes, December 1', ex: [['Download November transactions', '5 min'], ['Categorize them', '8 min'], ['Compare to budget', '3 min'], ['Update net worth', '2 min'], ['Pick one change', '2 min']] },
      'What Alex found: spending was $2,950 against a $2,800 budget. Food was $180 over (lots of delivery). Transport was $30 under. Net worth went from $18,400 to $19,350, up $950.',
      'The one change for December: cap delivery at twice a week. One small fix a month adds up to twelve a year.',
      'Most banks and Wealthsimple let you export transactions as a CSV file, which drops straight into a spreadsheet. After a few months you’ll recognize most transactions at a glance and the close gets faster.',
      { tip: 'Pick a fixed day, like the 1st, and put it in your calendar. A close that happens “sometime” stops happening.' },
    ],
  }],
  '3.5.3': [{
    title: 'Weekend photography, by the numbers',
    body: [
      'Alex shoots weddings and portraits on weekends. Here’s the side business for the year:',
      { title: 'Side business (form T2125)', ex: [['Revenue from clients', '$6,500'], ['Editing software subscription', '−$300'], ['Gas for shoots (business km only)', '−$400'], ['Phone (30% business use of $900)', '−$270'], ['Instagram ads', '−$200'], ['Net business income', '$5,330', 'total']] },
      'The $5,330 is added to Alex’s $62,000 salary. On top of income tax, self-employed people pay both halves of CPP: 11.9% of $5,330 is about $634.',
      { title: 'What to set aside', ex: [['Extra income tax (20.5% federal + 10% Alberta)', '≈ $1,530'], ['CPP on self-employment', '≈ $634'], ['Total', '≈ $2,150, about 40%', 'bad']] },
      'A new camera doesn’t come off in one year. Equipment that lasts gets claimed bit by bit through capital cost allowance (CCA). Keep receipts for 6 years in case the CRA asks.',
      { tip: 'You don’t need to charge GST until your business earns more than $30,000 in four consecutive quarters. Use a separate bank account for the business from day one.' },
    ],
  }],
});
