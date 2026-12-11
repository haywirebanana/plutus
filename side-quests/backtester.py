"""Side quest (Branch 6): backtest simple strategies on a real Canadian ETF.

Install:  pip install yfinance pandas matplotlib
Run:      python backtester.py --ticker XEQT.TO --fast 10 --slow 40 --cost 0.1

Compares buy-and-hold vs a moving-average crossover vs "buy the dip".
Signals use yesterday's data and trade today (no look-ahead).
Challenge: tune --fast/--slow on 2019-2022, then test on 2023+ (out-of-sample).
"""
import argparse
import numpy as np
import pandas as pd


def metrics(eq, per_year=252, cash=0.03):
    yrs = len(eq) / per_year
    cagr = (eq.iloc[-1] / eq.iloc[0]) ** (1 / yrs) - 1
    rets = eq.pct_change().dropna()
    vol = rets.std() * np.sqrt(per_year)
    dd = (eq / eq.cummax() - 1).min()
    return {"CAGR": f"{cagr:.1%}", "Vol": f"{vol:.1%}", "Sharpe": f"{(cagr - cash) / vol:.2f}", "MaxDD": f"{dd:.1%}"}


def run(px, signal, cost=0.0, cash=0.03):
    rets = px.pct_change().fillna(0)
    pos = signal.shift(1).fillna(False).astype(float)   # trade the day AFTER the signal
    trades = pos.diff().abs().fillna(0)
    strat = pos * rets + (1 - pos) * cash / 252 - trades * cost / 100
    return (1 + strat).cumprod(), int(trades.sum())


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--ticker", default="XEQT.TO")
    ap.add_argument("--start", default="2019-01-01")
    ap.add_argument("--end", default=None)
    ap.add_argument("--fast", type=int, default=10)
    ap.add_argument("--slow", type=int, default=40)
    ap.add_argument("--dip", type=float, default=10, help="buy after this %% drop from the 6-month high")
    ap.add_argument("--cost", type=float, default=0.1, help="%% cost per trade")
    ap.add_argument("--plot", action="store_true")
    a = ap.parse_args()

    import yfinance as yf
    px = yf.download(a.ticker, start=a.start, end=a.end, auto_adjust=True, progress=False)["Close"].squeeze().dropna()

    bh, _ = run(px, pd.Series(True, index=px.index))
    ma_sig = px.rolling(a.fast).mean() > px.rolling(a.slow).mean()
    ma, ma_trades = run(px, ma_sig, a.cost)
    dip_sig = (px <= px.rolling(126, min_periods=1).max() * (1 - a.dip / 100)).cummax()
    dip, _ = run(px, dip_sig, a.cost)

    table = pd.DataFrame({"Buy & hold": metrics(bh), f"MA {a.fast}/{a.slow} ({ma_trades} trades)": metrics(ma), f"Dip {a.dip:.0f}%": metrics(dip)}).T
    print(table.to_string())
    if a.plot:
        import matplotlib.pyplot as plt
        pd.DataFrame({"Buy & hold": bh, "MA crossover": ma, "Buy the dip": dip}).plot(logy=True, title=a.ticker)
        plt.show()
