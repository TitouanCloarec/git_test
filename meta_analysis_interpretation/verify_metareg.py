"""
Independent cross-check of the Stata log `formal_meta_regression_results.log`.

Re-implements, from the exported checking tables:
  * REML random-effects meta-analysis (intercept-only) with I2, H2, Q
  * REML random-effects meta-regression (Wald z and Knapp-Hartung t)
  * Stata-style R2 = (tau2_0 - tau2_res) / tau2_0 on the same sample
  * 95% prediction interval for the pooled effect
  * Leave-one-out for the pooled effect and for both meta-regressions
  * Egger-type small-study tests (classic and random-effects versions)

Everything here is a CROSS-CHECK. The numbers to report in the paper are the
Stata numbers; any additional statistic computed here (prediction interval,
leave-one-out, Egger) should be re-run in Stata before it is reported.

Effect-size convention (same as the log): distress_improve = -Hedges' g,
so POSITIVE = greater reduction in diabetes distress in the intervention arm.
"""

import csv
import os

import numpy as np
from scipy import optimize, stats

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")


def read_table(name):
    with open(os.path.join(DATA, name), newline="") as f:
        rows = list(csv.DictReader(f))

    def num(v):
        return float(v) if v not in ("", ".") else np.nan

    out = {"study": [r["author_year"] for r in rows]}
    for key in rows[0]:
        if key != "author_year":
            out[key] = np.array([num(r[key]) for r in rows])
    return out


def reml(y, v, X):
    """REML random-effects meta-regression. Returns dict of results."""
    y, v, X = np.asarray(y, float), np.asarray(v, float), np.asarray(X, float)
    k, p = X.shape

    def neg_restricted_loglik(tau2):
        w = 1.0 / (v + tau2)
        XtWX = X.T @ (w[:, None] * X)
        b = np.linalg.solve(XtWX, X.T @ (w * y))
        r = y - X @ b
        return 0.5 * (np.sum(np.log(v + tau2)) + np.linalg.slogdet(XtWX)[1] + np.sum(w * r**2))

    upper = max(10.0 * np.var(y), 1.0)
    res = optimize.minimize_scalar(neg_restricted_loglik, bounds=(0.0, upper), method="bounded",
                                   options={"xatol": 1e-12})
    tau2 = res.x
    if neg_restricted_loglik(0.0) <= res.fun:
        tau2 = 0.0

    w = 1.0 / (v + tau2)
    XtWX = X.T @ (w[:, None] * X)
    cov = np.linalg.inv(XtWX)
    b = cov @ (X.T @ (w * y))
    se = np.sqrt(np.diag(cov))
    z = b / se
    p_z = 2 * stats.norm.sf(np.abs(z))
    ci_z = np.column_stack([b - 1.959964 * se, b + 1.959964 * se])

    # Knapp-Hartung (untruncated, as in Stata se(khartung))
    resid = y - X @ b
    s2_kh = np.sum(w * resid**2) / (k - p)
    se_kh = se * np.sqrt(s2_kh)
    t = b / se_kh
    p_t = 2 * stats.t.sf(np.abs(t), k - p)
    tcrit = stats.t.ppf(0.975, k - p)
    ci_t = np.column_stack([b - tcrit * se_kh, b + tcrit * se_kh])
    # Truncated ("modified") Knapp-Hartung: never narrower than the Wald SE
    se_kh_tr = se * np.sqrt(max(s2_kh, 1.0))
    ci_t_tr = np.column_stack([b - tcrit * se_kh_tr, b + tcrit * se_kh_tr])
    p_t_tr = 2 * stats.t.sf(np.abs(b / se_kh_tr), k - p)

    # Residual heterogeneity (fixed-effect weights), Higgins-Thompson generalisation
    w0 = 1.0 / v
    XtW0X = X.T @ (w0[:, None] * X)
    b0 = np.linalg.solve(XtW0X, X.T @ (w0 * y))
    Q = np.sum(w0 * (y - X @ b0) ** 2)
    P = np.diag(w0) - (w0[:, None] * X) @ np.linalg.inv(XtW0X) @ (X.T * w0[None, :])
    s2_typ = (k - p) / np.trace(P)
    I2 = 100 * tau2 / (tau2 + s2_typ)
    H2 = (tau2 + s2_typ) / s2_typ
    pQ = stats.chi2.sf(Q, k - p)

    return dict(k=k, p=p, tau2=tau2, b=b, se=se, z=z, p_z=p_z, ci_z=ci_z,
                se_kh=se_kh, s2_kh=s2_kh, p_t=p_t, ci_t=ci_t, ci_t_tr=ci_t_tr, p_t_tr=p_t_tr,
                Q=Q, pQ=pQ, I2=I2, H2=H2, s2_typ=s2_typ)


def pooled(y, v):
    return reml(y, v, np.ones((len(y), 1)))


def prediction_interval(fit):
    """Higgins-Thompson-Spiegelhalter 95% PI using t(k-2)."""
    mu, se, tau2, k = fit["b"][0], fit["se"][0], fit["tau2"], fit["k"]
    half = stats.t.ppf(0.975, k - 2) * np.sqrt(tau2 + se**2)
    return mu - half, mu + half


def qprofile_tau2_ci(y, v, level=0.95):
    """Q-profile CI for tau2 (Viechtbauer 2007), intercept-only model."""
    k = len(y)

    def q_gen(t2):
        w = 1.0 / (v + t2)
        mu = np.sum(w * y) / np.sum(w)
        return np.sum(w * (y - mu) ** 2)

    hi_q, lo_q = stats.chi2.ppf([1 - (1 - level) / 2, (1 - level) / 2], k - 1)

    def root(target):
        if q_gen(0.0) < target:
            return 0.0
        b = 1.0
        while q_gen(b) > target:  # widen the bracket for outcomes on large scales (e.g. TIR)
            b *= 10
        return optimize.brentq(lambda t: q_gen(t) - target, 0.0, b)

    lower, upper = root(hi_q), root(lo_q)
    return lower, upper


def fmt_ci(lo, hi, nd=3):
    return f"{lo:.{nd}f} to {hi:.{nd}f}"


def section(title):
    print("\n" + "=" * 78 + f"\n{title}\n" + "=" * 78)


def main():
    all_ = read_table("checking_table_all_distress_studies.csv")
    tir = read_table("checking_table_TIR_metareg_studies.csv")
    hba = read_table("checking_table_HbA1c_metareg_studies.csv")

    # ------------------------------------------------------------------
    section("1. Pooled random-effects (REML) model, all 16 distress studies")
    y, v = all_["distress_improve"], all_["se_g_distress"] ** 2
    fit = pooled(y, v)
    mu, se = fit["b"][0], fit["se"][0]
    print(f"k = {fit['k']}")
    print(f"theta (reversed g) = {mu:.3f}  95% CI {fmt_ci(*fit['ci_z'][0])}  z = {fit['z'][0]:.2f}  p = {fit['p_z'][0]:.4f}")
    print(f"  -> on the original g scale: g = {-mu:.3f} (95% CI {fmt_ci(-fit['ci_z'][0][1], -fit['ci_z'][0][0])})")
    print(f"tau2 = {fit['tau2']:.4f}  tau = {np.sqrt(fit['tau2']):.3f}  I2 = {fit['I2']:.2f}%  H2 = {fit['H2']:.2f}")
    print(f"Q({fit['k'] - 1}) = {fit['Q']:.2f}  p = {fit['pQ']:.4f}")
    t2lo, t2hi = qprofile_tau2_ci(y, v)
    i2 = lambda t2: 100 * t2 / (t2 + fit["s2_typ"])
    print(f"Q-profile 95% CI: tau2 {fmt_ci(t2lo, t2hi, nd=4)}  ->  I2 {i2(t2lo):.1f}% to {i2(t2hi):.1f}%")
    lo, hi = prediction_interval(fit)
    print(f"95% prediction interval (reversed g): {fmt_ci(lo, hi)}  -> g scale: {fmt_ci(-hi, -lo)}")
    print(f"Knapp-Hartung pooled: 95% CI {fmt_ci(*fit['ci_t'][0])}  p = {fit['p_t'][0]:.4f}  (scaling s2 = {fit['s2_kh']:.3f})")
    print(f"Truncated KH pooled:  95% CI {fmt_ci(*fit['ci_t_tr'][0])}  p = {fit['p_t_tr'][0]:.4f}")

    print("\nLeave-one-out, pooled distress effect (reversed g):")
    loo = []
    for i, s in enumerate(all_["study"]):
        m = np.ones(len(y), bool)
        m[i] = False
        f = pooled(y[m], v[m])
        loo.append((s, f["b"][0], *f["ci_z"][0], f["p_z"][0], f["I2"], f["tau2"]))
    for s, b, l, h, p, i2, t2 in loo:
        print(f"  omit {s:<25s} theta = {b:.3f} ({fmt_ci(l, h)})  p = {p:.4f}  I2 = {i2:5.1f}%  tau2 = {t2:.4f}")
    bs = [r[1] for r in loo]
    print(f"  range of LOO estimates: {min(bs):.3f} to {max(bs):.3f}; all p < 0.05: {all(r[4] < 0.05 for r in loo)}")

    print("\nSmall-study effects (cross-check only; run `meta bias` / `meta funnelplot` in Stata):")
    sei = np.sqrt(v)
    # Classic Egger: OLS of standardised effect on precision; intercept tests asymmetry
    Xe = np.column_stack([np.ones(len(y)), 1 / sei])
    ze = y / sei
    beta, *_ = np.linalg.lstsq(Xe, ze, rcond=None)
    resid = ze - Xe @ beta
    df = len(y) - 2
    sigma2 = resid @ resid / df
    cov = sigma2 * np.linalg.inv(Xe.T @ Xe)
    t_int = beta[0] / np.sqrt(cov[0, 0])
    print(f"  Classic Egger (traditional): intercept = {beta[0]:.3f}, t({df}) = {t_int:.2f}, p = {2 * stats.t.sf(abs(t_int), df):.3f}")
    # Random-effects version: REML meta-regression of effect on its SE
    fe = reml(y, v, np.column_stack([np.ones(len(y)), sei]))
    print(f"  RE (REML) regression on SE: slope = {fe['b'][1]:.3f}, z = {fe['z'][1]:.2f}, p = {fe['p_z'][1]:.3f}")
    # Direction check: are the smallest (largest-SE) studies the most favourable?
    order = np.argsort(sei)
    print("  Studies ordered by SE (most precise first):")
    for i in order:
        print(f"    {all_['study'][i]:<25s} SE = {sei[i]:.3f}  reversed g = {y[i]: .3f}")

    # ------------------------------------------------------------------
    for label, tab, xname, unit in [("TIR", tir, "tir_improve", "percentage point"),
                                    ("HbA1c", hba, "hba1c_improve", "mmol/mol")]:
        section(f"2. Meta-regression: distress improvement on {label} improvement (k = {len(tab['study'])})")
        y, v, x = tab["distress_improve"], tab["se_g_distress"] ** 2, tab[xname]
        null = pooled(y, v)
        f = reml(y, v, np.column_stack([np.ones(len(y)), x]))
        r2 = max(0.0, (null["tau2"] - f["tau2"]) / null["tau2"]) * 100 if null["tau2"] > 0 else 0.0
        print(f"Intercept-only model in the SAME {len(y)} studies: theta = {null['b'][0]:.3f} "
              f"({fmt_ci(*null['ci_z'][0])}), p = {null['p_z'][0]:.4f}, tau2_0 = {null['tau2']:.5f}, I2 = {null['I2']:.2f}%")
        print(f"Meta-regression: residual tau2 = {f['tau2']:.5f}, I2_res = {f['I2']:.2f}%, H2 = {f['H2']:.2f}, "
              f"R2 = {r2:.2f}% (raw {(null['tau2'] - f['tau2']) / null['tau2'] * 100:.1f}% before truncation at 0)")
        print(f"Q_res({f['k'] - f['p']}) = {f['Q']:.2f}, p = {f['pQ']:.4f}")
        print(f"  slope     = {f['b'][1]:.5f}  SE = {f['se'][1]:.5f}  z = {f['z'][1]:.2f}  p = {f['p_z'][1]:.3f}  95% CI {fmt_ci(*f['ci_z'][1], nd=4)}")
        print(f"  intercept = {f['b'][0]:.4f}  SE = {f['se'][0]:.4f}  p = {f['p_z'][0]:.3f}  95% CI {fmt_ci(*f['ci_z'][0], nd=4)}")
        print(f"  Knapp-Hartung: slope SE = {f['se_kh'][1]:.5f}, p = {f['p_t'][1]:.3f}, 95% CI {fmt_ci(*f['ci_t'][1], nd=4)} "
              f"(scaling s2 = {f['s2_kh']:.3f} < 1, so KH SE is slightly SMALLER than the Wald SE)")
        print(f"  Truncated KH:  p = {f['p_t_tr'][1]:.3f}, 95% CI {fmt_ci(*f['ci_t_tr'][1], nd=4)}")
        print(f"  Observed {label} improvement range: {x.min():.1f} to {x.max():.1f} {unit}s; "
              f"mean {x.mean():.2f}, SD {x.std(ddof=1):.2f}")
        for step in ([1, 5, 10] if label == "TIR" else [1, 3, 5, 10.93]):
            b, lo, hi = f["b"][1] * step, f["ci_z"][1][0] * step, f["ci_z"][1][1] * step
            klo, khi = f["ci_t"][1][0] * step, f["ci_t"][1][1] * step
            print(f"    per {step:g} {unit}{'s' if step != 1 else ''}: change in reversed g = {b:.3f} "
                  f"(Wald 95% CI {fmt_ci(lo, hi)}; KH 95% CI {fmt_ci(klo, khi)})")
        mds = (stats.norm.ppf(0.975) + stats.norm.ppf(0.80)) * f["se"][1]
        print(f"    slope detectable with 80% power (two-sided alpha 0.05): {mds:.3f} per {unit} "
              f"(= {mds * (10 if label == 'TIR' else 5):.2f} per {10 if label == 'TIR' else 5} {unit}s)")
        print(f"    same slope on the ORIGINAL g scale (negative = benefit): {-f['b'][1]:.5f}")
        sd = x.std(ddof=1)
        print(f"    per 1 SD of the moderator ({sd:.2f}): {f['b'][1] * sd:.3f} "
              f"(95% CI {fmt_ci(f['ci_z'][1][0] * sd, f['ci_z'][1][1] * sd)})")
        for x0 in [0, np.median(x), x.max()]:
            pred = f["b"][0] + f["b"][1] * x0
            print(f"    predicted reversed g at {label} improvement = {x0:.1f}: {pred:.3f}")

        print("  Leave-one-out slope:")
        for i, s in enumerate(tab["study"]):
            m = np.ones(len(y), bool)
            m[i] = False
            g = reml(y[m], v[m], np.column_stack([np.ones(m.sum()), x[m]]))
            print(f"    omit {s:<25s} slope = {g['b'][1]: .4f} ({fmt_ci(*g['ci_z'][1], nd=4)}), p = {g['p_z'][1]:.3f}")

    # ------------------------------------------------------------------
    section("3. Consistency checks on the glycaemic moderators")
    s_t, s_h = set(tir["study"]), set(hba["study"])
    print(f"TIR-only studies:   {sorted(s_t - s_h)}")
    print(f"HbA1c-only studies: {sorted(s_h - s_t)}")
    both = sorted(s_t & s_h)
    print(f"Studies in both:    {len(both)}")
    xt = np.array([tir["tir_improve"][tir["study"].index(s)] for s in both])
    xh = np.array([hba["hba1c_improve"][hba["study"].index(s)] for s in both])
    r, p = stats.pearsonr(xt, xh)
    print(f"Correlation of TIR improvement with HbA1c improvement across the {len(both)} shared studies: r = {r:.2f} (p = {p:.3f})")
    wt = 1 / all_["se_g_distress"] ** 2
    print("Relative inverse-variance weight of each study (fixed-effect, all 16):")
    for s, w in sorted(zip(all_["study"], wt / wt.sum() * 100), key=lambda t: -t[1]):
        print(f"    {s:<25s} {w:5.1f}%")


if __name__ == "__main__":
    main()
