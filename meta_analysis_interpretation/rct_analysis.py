"""
Full RCT analysis from Meta_Analysisv7.csv, replicating the Stata approach:

  * Hedges' g (Stata `meta esize ..., esize(hedgesg)`, approximate bias correction)
    on change scores, SD of change imputed with pre-post r (default 0.50)
  * Mean differences (mmol/mol, percentage points) on change scores for HbA1c and TIR
  * REML random effects, Wald and Knapp-Hartung inference, 95% prediction interval
  * Subgroup analyses with separate tau2 per subgroup (Stata default) and Q_between
  * REML meta-regression (Wald and Knapp-Hartung)
  * Leave-one-out and Egger-type tests

Sign conventions used in the output:
  distress / fear of hypoglycaemia: Hedges' g, NEGATIVE = greater reduction with technology = benefit
  HbA1c: mean difference, NEGATIVE = greater reduction with technology = benefit
  TIR:   mean difference, POSITIVE = greater increase with technology = benefit

Every number for diabetes distress reproduces the Stata log. All other numbers are
computed the same way but must be checked against Stata before submission.
"""

import csv
import os
import sys

import numpy as np
from scipy import stats

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from verify_metareg import reml, pooled, prediction_interval, qprofile_tau2_ci  # noqa: E402

DATA = os.path.join(HERE, "data", "Meta_Analysisv7.csv")


# ---------------------------------------------------------------------------
# Data
# ---------------------------------------------------------------------------
def load():
    with open(DATA, newline="", encoding="utf-8-sig") as f:
        rows = [r for r in csv.DictReader(f) if r["author_year"].strip()]
    for r in rows:
        for k, v in list(r.items()):
            if k in ("author_year", "country", "design", "intervention_type", "age_group",
                     "foh_tool", "dd_tool", "bias", "notes"):
                r[k] = v.strip()
            else:
                try:
                    r[k] = float(v)
                except (TypeError, ValueError):
                    r[k] = np.nan
    return rows


def label(r):
    return r["author_year"].replace(",", " ")


def sd_change(sd_bl, sd_fu, rho):
    return np.sqrt(sd_bl**2 + sd_fu**2 - 2 * rho * sd_bl * sd_fu)


def hedges_g_change(r, suffix, rho=0.5):
    """Stata meta esize hedgesg on change scores. Returns (g, se, n_t, n_c) or None."""
    need = [f"n_t_{suffix}", f"n_c_{suffix}", f"mean_t_bl_{suffix}", f"sd_t_bl_{suffix}",
            f"mean_t_fu_{suffix}", f"sd_t_fu_{suffix}", f"mean_c_bl_{suffix}", f"sd_c_bl_{suffix}",
            f"mean_c_fu_{suffix}", f"sd_c_fu_{suffix}"]
    if any(np.isnan(r[k]) for k in need):
        return None
    n1, n2 = r[f"n_t_{suffix}"], r[f"n_c_{suffix}"]
    m1 = r[f"mean_t_fu_{suffix}"] - r[f"mean_t_bl_{suffix}"]
    m2 = r[f"mean_c_fu_{suffix}"] - r[f"mean_c_bl_{suffix}"]
    s1 = sd_change(r[f"sd_t_bl_{suffix}"], r[f"sd_t_fu_{suffix}"], rho)
    s2 = sd_change(r[f"sd_c_bl_{suffix}"], r[f"sd_c_fu_{suffix}"], rho)
    sp = np.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / (n1 + n2 - 2))
    d = (m1 - m2) / sp
    J = 1 - 3 / (4 * (n1 + n2) - 9)
    g = J * d
    var = J**2 * ((n1 + n2) / (n1 * n2) + d**2 / (2 * (n1 + n2)))
    return g, np.sqrt(var), n1, n2


def md_change(r, prefix, rho=0.5):
    """Mean difference in change (intervention - control) for HbA1c or TIR.

    Group sizes are not recorded for glycaemic outcomes in the dataset, so the
    distress n is used where available and the fear-of-hypoglycaemia n otherwise.
    """
    keys = [f"{prefix}_bl_t", f"sd_{prefix}_bl_t", f"{prefix}_fu_t", f"sd_{prefix}_fu_t",
            f"{prefix}_bl_c", f"sd_{prefix}_bl_c", f"{prefix}_fu_c", f"sd_{prefix}_fu_c"]
    if any(np.isnan(r[k]) for k in keys):
        return None
    n1, n2 = r["n_t_dd"], r["n_c_dd"]
    if np.isnan(n1) or np.isnan(n2):
        n1, n2 = r["n_t_foh"], r["n_c_foh"]
    m1 = r[f"{prefix}_fu_t"] - r[f"{prefix}_bl_t"]
    m2 = r[f"{prefix}_fu_c"] - r[f"{prefix}_bl_c"]
    s1 = sd_change(r[f"sd_{prefix}_bl_t"], r[f"sd_{prefix}_fu_t"], rho)
    s2 = sd_change(r[f"sd_{prefix}_bl_c"], r[f"sd_{prefix}_fu_c"], rho)
    sp = np.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / (n1 + n2 - 2))
    return m1 - m2, sp * np.sqrt(1 / n1 + 1 / n2), n1, n2


def outcome_table(rows, outcome, rho=0.5):
    out = []
    for r in rows:
        if outcome in ("dd", "foh"):
            res = hedges_g_change(r, outcome, rho)
        else:
            res = md_change(r, outcome, rho)
        if res is not None:
            es, se, n1, n2 = res
            out.append(dict(study=label(r), es=es, se=se, n1=n1, n2=n2, row=r))
    return out


# ---------------------------------------------------------------------------
# Analysis helpers
# ---------------------------------------------------------------------------
def summarize(tab):
    y = np.array([t["es"] for t in tab])
    v = np.array([t["se"] for t in tab]) ** 2
    f = pooled(y, v)
    pi = prediction_interval(f) if len(y) >= 3 else (np.nan, np.nan)
    t2ci = qprofile_tau2_ci(y, v) if len(y) >= 2 else (np.nan, np.nan)
    i2 = lambda t2: 100 * t2 / (t2 + f["s2_typ"])
    return dict(k=len(y), n=int(sum(t["n1"] + t["n2"] for t in tab)), est=f["b"][0], se=f["se"][0],
                lo=f["ci_z"][0][0], hi=f["ci_z"][0][1], z=f["z"][0], p=f["p_z"][0],
                tau2=f["tau2"], I2=f["I2"], H2=f["H2"], Q=f["Q"], pQ=f["pQ"],
                pi_lo=pi[0], pi_hi=pi[1], kh_lo=f["ci_t"][0][0], kh_hi=f["ci_t"][0][1], kh_p=f["p_t"][0],
                khtr_lo=f["ci_t_tr"][0][0], khtr_hi=f["ci_t_tr"][0][1], khtr_p=f["p_t_tr"][0],
                I2_lo=i2(t2ci[0]), I2_hi=i2(t2ci[1]), y=y, v=v)


def loo(tab):
    res = []
    for i in range(len(tab)):
        sub = tab[:i] + tab[i + 1:]
        s = summarize(sub)
        res.append((tab[i]["study"], s["est"], s["lo"], s["hi"], s["p"], s["I2"]))
    return res


def egger(tab):
    y = np.array([t["es"] for t in tab])
    se = np.array([t["se"] for t in tab])
    X = np.column_stack([np.ones(len(y)), 1 / se])
    z = y / se
    beta, *_ = np.linalg.lstsq(X, z, rcond=None)
    resid = z - X @ beta
    df = len(y) - 2
    cov = (resid @ resid / df) * np.linalg.inv(X.T @ X)
    t_int = beta[0] / np.sqrt(cov[0, 0])
    p_trad = 2 * stats.t.sf(abs(t_int), df)
    fe = reml(y, se**2, np.column_stack([np.ones(len(y)), se]))
    return dict(intercept=beta[0], t=t_int, df=df, p_trad=p_trad, re_slope=fe["b"][1], re_z=fe["z"][1], re_p=fe["p_z"][1])


def subgroup(tab, key):
    groups = {}
    for t in tab:
        groups.setdefault(key(t["row"]), []).append(t)
    res = {g: summarize(ts) for g, ts in groups.items()}
    est = np.array([r["est"] for r in res.values()])
    w = 1 / np.array([r["se"] for r in res.values()]) ** 2
    mean = np.sum(w * est) / np.sum(w)
    Qb = np.sum(w * (est - mean) ** 2)
    df = len(res) - 1
    return res, Qb, df, stats.chi2.sf(Qb, df) if df > 0 else np.nan


def metareg(tab, cols, names):
    y = np.array([t["es"] for t in tab])
    v = np.array([t["se"] for t in tab]) ** 2
    X = np.column_stack([np.ones(len(y))] + [np.array([c(t["row"]) for t in tab], float) for c in cols])
    f = reml(y, v, X)
    null = pooled(y, v)
    r2 = max(0.0, (null["tau2"] - f["tau2"]) / null["tau2"]) * 100 if null["tau2"] > 0 else 0.0
    # Omnibus test for >1 covariate (Wald chi2 and KH F)
    b, covw = f["b"][1:], np.linalg.inv(X.T @ ((1 / (v + f["tau2"]))[:, None] * X))[1:, 1:]
    chi2 = float(b @ np.linalg.solve(covw, b))
    q = len(b)
    Fstat = chi2 / q / f["s2_kh"]
    return dict(k=len(y), names=names, b=f["b"], lo=f["ci_z"][:, 0], hi=f["ci_z"][:, 1], p=f["p_z"],
                kh_lo=f["ci_t"][:, 0], kh_hi=f["ci_t"][:, 1], kh_p=f["p_t"], tau2=f["tau2"], I2=f["I2"],
                R2=r2, Q=f["Q"], pQ=f["pQ"], df_res=f["k"] - f["p"],
                omni_chi2=chi2, omni_p=stats.chi2.sf(chi2, q), omni_F=Fstat,
                omni_Fp=stats.f.sf(Fstat, q, f["k"] - f["p"]))


def fmt(x, nd=2):
    return "NA" if x is None or (isinstance(x, float) and np.isnan(x)) else f"{x:.{nd}f}"


def pfmt(p):
    if np.isnan(p):
        return "NA"
    return "<0.001" if p < 0.001 else f"{p:.3f}"


def print_summary(name, s, nd=2):
    print(f"{name}: k={s['k']}, n={s['n']}, est={fmt(s['est'], nd)} ({fmt(s['lo'], nd)} to {fmt(s['hi'], nd)}), "
          f"z={s['z']:.2f}, p={pfmt(s['p'])}; tau2={s['tau2']:.4f}, I2={s['I2']:.1f}% "
          f"(95% CI {s['I2_lo']:.1f} to {s['I2_hi']:.1f}), H2={s['H2']:.2f}, Q({s['k'] - 1})={s['Q']:.2f}, p={pfmt(s['pQ'])}; "
          f"PI {fmt(s['pi_lo'], nd)} to {fmt(s['pi_hi'], nd)}; KH ({fmt(s['kh_lo'], nd)} to {fmt(s['kh_hi'], nd)}), p={pfmt(s['kh_p'])}; "
          f"truncated KH p={pfmt(s['khtr_p'])}")


def main():
    rows = load()
    print("=" * 90)
    print(f"RCTs in file: {len(rows)}")
    for key in ("intervention_type", "age_group", "bias", "country", "dd_tool", "foh_tool"):
        counts = {}
        for r in rows:
            counts[r[key] or "(none)"] = counts.get(r[key] or "(none)", 0) + 1
        print(f"  {key}: {counts}")
    fu = np.array([r["followup_months"] for r in rows])
    yrs = np.array([r["year"] for r in rows])
    print(f"  follow-up months: median {np.median(fu)}, range {fu.min()}-{fu.max()}; years {yrs.min():.0f}-{yrs.max():.0f}")
    maxn = [np.nanmax([r["n_t_dd"] + r["n_c_dd"], r["n_t_foh"] + r["n_c_foh"]]) for r in rows]
    print(f"  participants (largest analysed n per trial, summed): {int(np.nansum(maxn))}")
    for r, n in zip(rows, maxn):
        print(f"    {label(r):<26s} {r['country']:<12s} {r['intervention_type']:<4s} {r['age_group']:<9s} "
              f"FU {r['followup_months']:>4} mo  n={int(n):>3d}  DD={r['dd_tool'] or '-':<7s} FoH={r['foh_tool'] or '-':<9s} RoB={r['bias']}")

    tabs = {o: outcome_table(rows, o) for o in ("dd", "foh", "hba1c", "tir")}
    names = {"dd": "Diabetes distress (g)", "foh": "Fear of hypoglycaemia (g)",
             "hba1c": "HbA1c (MD, mmol/mol)", "tir": "TIR (MD, pp)"}

    for o in ("dd", "foh", "hba1c", "tir"):
        print("\n" + "=" * 90)
        print(names[o])
        print("=" * 90)
        for t in tabs[o]:
            print(f"  {t['study']:<26s} es={t['es']: .3f}  se={t['se']:.3f}  95% CI {t['es'] - 1.96 * t['se']: .3f} to {t['es'] + 1.96 * t['se']: .3f}  n={int(t['n1'])}/{int(t['n2'])}")
        s = summarize(tabs[o])
        print_summary("POOLED", s)
        l = loo(tabs[o])
        ests = [x[1] for x in l]
        print(f"  LOO range {min(ests):.3f} to {max(ests):.3f}; max p {max(x[4] for x in l):.4f}; "
              f"I2 range {min(x[5] for x in l):.1f}-{max(x[5] for x in l):.1f}")
        for x in l:
            print(f"    omit {x[0]:<26s} {x[1]: .3f} ({x[2]: .3f} to {x[3]: .3f}) p={pfmt(x[4])} I2={x[5]:.1f}")
        if len(tabs[o]) >= 10:
            e = egger(tabs[o])
            print(f"  Egger (traditional): intercept={e['intercept']:.3f}, t({e['df']})={e['t']:.2f}, p={e['p_trad']:.3f}; "
                  f"RE regression on SE: slope={e['re_slope']:.3f}, z={e['re_z']:.2f}, p={e['re_p']:.3f}")

    # ------------------------------------------------------------------
    print("\n" + "=" * 90)
    print("SENSITIVITY ANALYSES (diabetes distress, g)")
    for rho in (0.3, 0.7, 0.8):
        print_summary(f"  r = {rho}", summarize(outcome_table(rows, "dd", rho)))
    dd = tabs["dd"]
    print_summary("  Low risk of bias only", summarize([t for t in dd if t["row"]["bias"].lower() == "low"]))
    print_summary("  Excluding CGM-vs-CGM (Visser 2021, Reddy 2017)",
                  summarize([t for t in dd if t["study"] not in ("Visser 2021", "Reddy 2017")]))
    # Messer 2023: SDs look like SEs (PAID 0-100 with SD ~2.5); convert SE -> SD
    alt = []
    for t in dd:
        if t["study"] == "Messer 2023":
            r = dict(t["row"])
            for arm in ("t", "c"):
                n = r[f"n_{arm}_dd"]
                for tp in ("bl", "fu"):
                    r[f"sd_{arm}_{tp}_dd"] = r[f"sd_{arm}_{tp}_dd"] * np.sqrt(n)
            g, se, n1, n2 = hedges_g_change(r, "dd")
            print(f"  Messer 2023 if reported SDs are SEs: g={g:.3f} (se {se:.3f}) instead of {t['es']:.3f}")
            alt.append(dict(t, es=g, se=se))
        else:
            alt.append(t)
    print_summary("  Messer 2023 SE->SD corrected", summarize(alt))
    print_summary("  Excluding Messer 2023", summarize([t for t in dd if t["study"] != "Messer 2023"]))

    foh = tabs["foh"]
    print("\nSENSITIVITY (fear of hypoglycaemia)")
    for rho in (0.3, 0.7):
        print_summary(f"  r = {rho}", summarize(outcome_table(rows, "foh", rho)))
    print_summary("  Low RoB only", summarize([t for t in foh if t["row"]["bias"].lower() == "low"]))
    print_summary("  Excluding Pratley 2020 (identical values in all cells)", summarize([t for t in foh if t["study"] != "Pratley 2020"]))
    print_summary("  Excluding Reddy 2017 (baseline imbalance)", summarize([t for t in foh if t["study"] != "Reddy 2017"]))
    print_summary("  HFS-II worry subscale only", summarize([t for t in foh if t["row"]["foh_tool"] == "HFS-II W"]))

    # ------------------------------------------------------------------
    fu_cat = lambda r: "6 months or longer" if r["followup_months"] >= 6 else "Less than 6 months"
    age_cat = lambda r: {"Adults": "Adults", "Children": "Children/adolescents", "Teens": "Children/adolescents"}.get(r["age_group"], "Mixed ages")
    for o in ("dd", "foh"):
        print("\n" + "=" * 90)
        print(f"SUBGROUPS: {names[o]}")
        for title, key in [("Intervention type", lambda r: r["intervention_type"]), ("Age group", age_cat),
                           ("Follow-up", fu_cat), ("Risk of bias", lambda r: r["bias"].capitalize())]:
            res, Qb, df, p = subgroup(tabs[o], key)
            print(f"  {title}: Q_between({df}) = {Qb:.2f}, p = {pfmt(p)}")
            for g, s in sorted(res.items()):
                print(f"     {g:<22s} k={s['k']:>2d} n={s['n']:>4d} est={s['est']: .2f} ({s['lo']: .2f} to {s['hi']: .2f}) p={pfmt(s['p'])} I2={s['I2']:.1f}% tau2={s['tau2']:.4f}")

    # ------------------------------------------------------------------
    print("\n" + "=" * 90)
    print("META-REGRESSION: diabetes distress (g)")
    for o in ("dd", "foh"):
        print(f"--- {names[o]}")
        specs = [
            ("Intervention type (HCL vs CGM)", [lambda r: r["intervention_type"] == "HCL"], ["HCL"]),
            ("Age group (vs adults)", [lambda r: r["age_group"] in ("Children", "Teens"), lambda r: r["age_group"] == "Mixed"], ["Children/adolescents", "Mixed"]),
            ("Follow-up (per month)", [lambda r: r["followup_months"]], ["Follow-up month"]),
        ]
        for title, cols, nm in specs:
            if o == "foh" and title.startswith("Age"):
                cols, nm = [lambda r: r["age_group"] in ("Children", "Teens")], ["Children/adolescents"]
            m = metareg(tabs[o], cols, nm)
            print(f"  {title}: k={m['k']}, residual tau2={m['tau2']:.4f}, I2_res={m['I2']:.1f}%, R2={m['R2']:.1f}%, "
                  f"Q_res({m['df_res']})={m['Q']:.2f} p={pfmt(m['pQ'])}; omnibus chi2={m['omni_chi2']:.2f} p={pfmt(m['omni_p'])}, "
                  f"KH F p={pfmt(m['omni_Fp'])}")
            for j, n in enumerate(nm, start=1):
                print(f"     {n:<22s} beta={m['b'][j]: .3f} ({m['lo'][j]: .3f} to {m['hi'][j]: .3f}) p={pfmt(m['p'][j])}; "
                      f"KH ({m['kh_lo'][j]: .3f} to {m['kh_hi'][j]: .3f}) p={pfmt(m['kh_p'][j])}")


if __name__ == "__main__":
    main()
