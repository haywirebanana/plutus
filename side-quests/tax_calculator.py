"""Side quest (Branch 4): build your own 2026 federal + Alberta tax calculator.

Run:  python tax_calculator.py --salary 75000 --rrsp 5000
Plot: python tax_calculator.py --plot   (needs matplotlib)

Estimates only: employment income, basic credits (BPA, CPP, EI, Canada employment amount).
"""
import argparse

FED = [(58523, 0.14), (117045, 0.205), (181440, 0.26), (258482, 0.29), (float("inf"), 0.33)]
AB = [(61200, 0.08), (154259, 0.10), (185111, 0.12), (246813, 0.13), (370220, 0.14), (float("inf"), 0.15)]
FED_BPA, AB_BPA = 16452, 22769


def bracket_tax(income, brackets):
    tax, lo = 0.0, 0.0
    for hi, rate in brackets:
        tax += max(0.0, min(income, hi) - lo) * rate
        if income <= hi:
            break
        lo = hi
    return tax


def cpp_ei(gross):
    cpp = max(0, min(gross, 74600) - 3500) * 0.0595 + max(0, min(gross, 85000) - 74600) * 0.04
    ei = min(gross, 68900) * 0.0163
    return cpp, ei


def income_tax(gross, deductions=0):
    cpp, ei = cpp_ei(gross)
    taxable = max(0, gross - deductions)
    fed = max(0, bracket_tax(taxable, FED) - 0.14 * (FED_BPA + cpp + ei + 1500))
    ab = max(0, bracket_tax(taxable, AB) - 0.10 * (AB_BPA + cpp + ei))
    return {"federal": fed, "alberta": ab, "cpp": cpp, "ei": ei, "take_home": gross - fed - ab - cpp - ei}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--salary", type=float, default=75000)
    ap.add_argument("--rrsp", type=float, default=0, help="RRSP/FHSA deductions")
    ap.add_argument("--plot", action="store_true")
    a = ap.parse_args()
    r = income_tax(a.salary, a.rrsp)
    for k, v in r.items():
        print(f"{k:>10}: ${v:,.0f}")
    print(f"{'avg rate':>10}: {(r['federal'] + r['alberta']) / a.salary:.1%}")
    if a.plot:
        import matplotlib.pyplot as plt
        xs = list(range(10000, 300001, 2000))
        avg = [(income_tax(x)["federal"] + income_tax(x)["alberta"]) / x * 100 for x in xs]
        plt.plot(xs, avg)
        plt.xlabel("Salary ($)"); plt.ylabel("Average income tax rate (%)")
        plt.title("2026 Alberta: average tax rate vs income"); plt.grid(alpha=.3); plt.show()
