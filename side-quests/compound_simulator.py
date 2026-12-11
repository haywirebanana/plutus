"""Plutus side quest (Module 1.4): start at 25 vs 35.

Simulates investing the same amount every month starting at two different ages,
then plots both balances up to age 65.

    pip install matplotlib
    python compound_simulator.py --monthly 300 --rate 0.07 --start-a 25 --start-b 35

Challenges:
  1. Add a yearly fee (e.g. --fee 0.0025 for a 0.25% MER) and see what it costs.
  2. Show results in today's dollars with --inflation 0.025.
  3. Write an amortization table for a loan (you'll need it in Branch 2).
"""
import argparse

import matplotlib.pyplot as plt


def simulate(monthly: float, rate: float, start_age: int, end_age: int = 65, fee: float = 0.0, inflation: float = 0.0):
    """Return (ages, balances) with one point per year, starting at start_age."""
    r = (rate - fee) / 12
    ages, balances = [start_age], [0.0]
    balance = 0.0
    for month in range((end_age - start_age) * 12):
        balance = balance * (1 + r) + monthly
        if month % 12 == 11:
            years = (month + 1) // 12
            ages.append(start_age + years)
            # deflate to today's dollars if inflation is given
            balances.append(balance / (1 + inflation) ** years)
    return ages, balances


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--monthly", type=float, default=300)
    p.add_argument("--rate", type=float, default=0.07, help="yearly return, e.g. 0.07")
    p.add_argument("--start-a", type=int, default=25)
    p.add_argument("--start-b", type=int, default=35)
    p.add_argument("--fee", type=float, default=0.0, help="yearly fee, e.g. 0.0025")
    p.add_argument("--inflation", type=float, default=0.0, help="show in today's dollars")
    a = p.parse_args()

    for start, colour in ((a.start_a, "tab:green"), (a.start_b, "tab:orange")):
        ages, bal = simulate(a.monthly, a.rate, start, fee=a.fee, inflation=a.inflation)
        put_in = a.monthly * 12 * (65 - start)
        print(f"Start at {start}: put in ${put_in:,.0f} -> ${bal[-1]:,.0f} at 65")
        plt.plot(ages, bal, label=f"Start at {start}", color=colour, linewidth=2.5)

    plt.title(f"${a.monthly:,.0f}/month at {a.rate:.1%}" + (f" minus {a.fee:.2%} fee" if a.fee else ""))
    plt.xlabel("Age")
    plt.ylabel("Balance ($)" + (" in today's dollars" if a.inflation else ""))
    plt.gca().yaxis.set_major_formatter(lambda v, _: f"${v/1000:,.0f}k")
    plt.legend()
    plt.grid(alpha=0.3)
    plt.tight_layout()
    plt.show()


if __name__ == "__main__":
    main()
