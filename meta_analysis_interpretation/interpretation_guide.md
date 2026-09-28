# Diabetes technologies and psychological outcomes in type 1 diabetes: interpretation guide

**Scope:** the RCT diabetes-distress meta-analysis and the formal meta-regressions of glycaemic improvement versus distress improvement.
**Written for:** the PhD student, supervisors and statistician. It covers the results themselves, how to write the Results section, and how to write the Discussion.

---

## Contents

0. [What this guide is based on (and what it is not)](#0-what-this-guide-is-based-on)
1. [Issues to fix or check before you write](#1-issues-to-fix-or-check-before-you-write)
2. [Statistics primer: every statistic, simple then technical](#2-statistics-primer)
3. [Result A: pooled diabetes distress, RCTs (k = 16)](#3-result-a-pooled-diabetes-distress-rcts-k--16)
4. [Result B: TIR improvement vs distress improvement (meta-regression, k = 9)](#4-result-b-tir-improvement-vs-distress-improvement)
5. [Result C: HbA1c improvement vs distress improvement (meta-regression, k = 9)](#5-result-c-hba1c-improvement-vs-distress-improvement)
6. [Comparing the TIR and HbA1c models](#6-comparing-the-tir-and-hba1c-models)
7. [Reading and improving the bubble plots](#7-reading-and-improving-the-bubble-plots)
8. [Four kinds of evidence: what each one lets you claim](#8-four-kinds-of-evidence)
9. [Heterogeneity: what may explain it](#9-heterogeneity-what-may-explain-it)
10. [Outputs not yet provided: interpretation templates](#10-outputs-not-yet-provided-interpretation-templates)
11. [Structuring the Results section](#11-structuring-the-results-section)
12. [Structuring the Discussion section](#12-structuring-the-discussion-section)
13. [Final deliverables](#13-final-deliverables)
    - 13.1 Plain-English summary
    - 13.2 Publication-style Results summary
    - 13.3 Publication-style Discussion interpretation
    - 13.4 Most important messages for the paper
    - 13.5 Checklist for your statistician
14. [Suggested methodological references](#14-suggested-methodological-references-verify-before-citing)

---

## 0. What this guide is based on

### Inputs received

| Input | Content |
|---|---|
| `formal_meta_regression_results.log` (Stata, 28 Sep 2026) | Random-effects (REML) meta-analysis of diabetes distress in **16 two-arm studies**, plus REML meta-regressions of distress improvement on **TIR improvement (k = 9)** and **HbA1c improvement (k = 9)**, each re-run with Knapp–Hartung. |
| 3 checking tables (CSV) | Study-level g, SE, and arm-level baseline/follow-up HbA1c and TIR. |
| 2 bubble plots | "TIR and distress" and "HbA1c and distress". |
| Do-file screenshot | Change-score Hedges' g with imputed pre–post correlation **r = 0.50**. |

### Not received, so no numbers are interpreted for them

Fear of hypoglycaemia, pooled HbA1c, pooled TIR, subgroup analyses, the categorical meta-regressions (intervention type, age group, follow-up), the r-sensitivity analyses, your own leave-one-out and Egger/funnel outputs, and **all non-RCT outputs**. Section 10 gives an interpretation template with `[placeholders]` for each of these. When you send those logs, the placeholders can be filled in the same way.

### Verification

I re-implemented the models independently (`verify_metareg.py`; output in `verify_metareg_output.txt`) from your checking tables. **Every number in your Stata log reproduces to the precision Stata prints.**

| Quantity | Stata log | Independent re-computation |
|---|---|---|
| Pooled reversed g (95% CI) | 0.196 (0.068 to 0.325), p = 0.0027 | 0.196 (0.068 to 0.325), p = 0.0027 |
| τ², I², H², Q | 0.0314, 48.33%, 1.94, Q(15) = 28.08, p = 0.0211 | identical |
| TIR β (SE), Wald 95% CI | 0.0144126 (0.0184424), −0.0217 to 0.0506 | identical |
| TIR KH SE, 95% CI, p | 0.0176648, −0.0274 to 0.0562, p = 0.441 | identical |
| TIR residual τ², I², Q_res | 0.03242, 46.83%, 12.66 (p = 0.0808) | identical |
| HbA1c β (SE), Wald 95% CI | 0.0079915 (0.0459594), −0.0821 to 0.0981 | identical |
| HbA1c KH SE, 95% CI, p | 0.0452843, −0.0991 to 0.1151, p = 0.865 | identical |
| HbA1c residual τ², I², Q_res | 0.03304, 51.97%, 14.37 (p = 0.0449) | identical |

I also checked the arithmetic of every glycaemic "effect" in the checking tables, i.e. (follow-up − baseline)ᵢₙₜ − (follow-up − baseline)꜀ₒₙₜᵣₒₗ. All are correct. The HbA1c unit check (all values 53–85 mmol/mol) and the TIR unit check (all values are percentages) both passed.

> **Numbers marked † in this guide are extra statistics I computed from your data**: prediction interval, Q-profile CI for τ²/I², leave-one-out, Egger-type tests, power, and subset analyses. They are there to help you interpret the results. **Re-run them in Stata before any of them goes in the paper.** Stata commands are given where relevant.

### Notation used below

- **g** = Hedges' g as defined in your do-file: intervention change minus control change. **Negative g = greater reduction in distress in the intervention arm = benefit.**
- **g_rev** = −g, the "distress_improve" variable in the log and on the bubble-plot y-axis. **Positive g_rev = benefit.**
- Glycaemic moderators are coded so that **positive = greater improvement in the intervention arm than in control**: higher TIR, or lower HbA1c.

---

## 1. Issues to fix or check before you write

Grouped by urgency. Each one is explained in more detail later in the guide.

### Must fix or confirm (these could produce a wrong statement in the paper)

1. **The β = 0.041 in your question does not match the log.** The TIR slope in the log is **β = 0.0144** per percentage point. If 0.041 appears in a draft, slide or earlier output, trace where it came from. For what it's worth†: dropping Abraham 2024 from the *HbA1c* model gives 0.042 per mmol/mol. That is a different moderator and a different unit, so check that no older dataset version or model has leaked into your notes. Section 4 shows how to interpret both 0.0144 and a hypothetical 0.041.
2. **The log was saved in `/Non-RCT_meta_analysis_results/`, but it analyses two-arm (RCT) data** from `$rctfile`: it uses control-arm variables and between-group g. The exported PNGs and CSVs went into the same folder. Move them, or relabel the folder, so RCT and non-RCT outputs cannot be mixed up.
3. **You use two sign conventions.** The forest plot uses g (negative = benefit); the meta-regression and bubble plots use g_rev (positive = benefit). This is fine only if the paper says so explicitly in Methods, table footnotes and figure captions. Otherwise a reader will see "0.196" in one place and "−0.20" in another. My recommendation is in section 7.
4. **The two meta-regressions use different nine-study sets.** TIR includes Hohendorff 2025 but not Weissberg-Benchell 2023; HbA1c is the reverse. Only 8 studies overlap. You therefore cannot compare the two βs, p-values, R² or Q_res as if they came from one sample.

### Must check (data and analysis choices a reviewer will ask about)

5. **The meta-regression subsets are not representative of the full RCT sample.**† The six trials with *no* glycaemic data (Halliday 2024, Hood 2021, Hood 2022, Messer 2023, Renard 2024, Kudva (Adults) 2021) have a pooled g_rev of **0.10** (95% CI −0.09 to 0.29). The ten trials *with* glycaemic data have a pooled g_rev of **0.26** (0.10 to 0.42). Three of the five trials whose point estimate points toward *worse* distress are in the no-glycaemic-data group. Many of these look like secondary patient-reported-outcome publications. **If the parent trial reports HbA1c or TIR, extract it from the companion paper** (pre-specify this rule). That could raise k from 9 towards 15–16, which would make the meta-regressions much more informative.
6. **Complete-case exclusion (corrected after seeing `Meta_Analysisv7.csv`).** The file has **19 RCTs plus 9 empty rows**; Stata counts the empty rows, hence "28 obs" and "12 observations deleted". Only **3 RCTs** lack distress data: McAuley 2022, Boucher 2020 and Kudva (Teens) 2021. For each of the 3, decide which applies: (a) distress was not measured, (b) it was measured but reported in an unusable format (median/IQR, change score only, SE or CI instead of SD, post-only values), or (c) it was measured but not reported. Case (b) can usually be rescued by standard conversions. Case (c) is outcome-reporting bias and belongs in the risk-of-bias and publication-bias assessment. Delete the empty rows, or add `drop if missing(author_year)` after the import.
7. **`numericcols(34 38)`** forces two columns to numeric. Check which variables they are and that no values were silently turned into missing (for example "7,5" written with a decimal comma, "<1", or "NR").
8. **Imputed pre–post correlation r = 0.50.** This choice changes both the size and the precision of g (see section 2). Check whether any study reported the SD of change directly; if so, use it rather than the imputed value. Report sensitivity analyses at r = 0.3 and r = 0.7 (or 0.8).
9. **Comparator type.** From the labels, Visser 2021 and Reddy 2017 look like rtCGM-versus-isCGM trials, i.e. one technology against another. Please verify against your extraction sheet. Those trials estimate the *incremental* benefit of one device over another, which is a different contrast from technology versus usual care (SMBG). Visser 2021 carries the largest random-effects weight (9.0%). A sensitivity analysis restricted to technology-versus-no-technology comparisons is strongly advisable.
10. **Respondent and instrument.** In paediatric trials, confirm that you did not mix child/adolescent self-report with parent-reported distress (for example PAID-Peds or PAID-T versus PAID-PR/parent PAID). Also confirm that on every instrument a higher score means more distress.
11. **Overlapping samples.** Check that Hood 2021 and Hood 2022 are different trials and participants. Check whether "Kudva (Adults) 2021" has an adolescent counterpart, and if it does, that no control group is counted twice.
12. **How the glycaemic moderators were derived.** They were computed from *unadjusted* arm-level means. They may differ from the trial's reported (often covariate-adjusted) between-group difference. Also check that the glycaemic time point matches the distress time point in each trial.

### Should discuss (important for correct interpretation)

13. **R² = 0% is a truncated value.** The raw R² was −5.8% (TIR) and −18.1% (HbA1c)†, because the residual τ² was slightly *larger* than τ² in the intercept-only model on the same nine studies. This is common with few studies and means "no variance explained", not "a negative amount explained".
14. **Very low power.**† With k = 9 there was 80% power only for a TIR slope of about **0.05 per pp (0.5 SD per 10 pp)**, and for an HbA1c slope of about **0.13 per mmol/mol**. Both are far larger than any plausible association. A non-significant slope is therefore not evidence of no association.
15. **The TIR slope depends on single trials.**† Leave-one-out slopes range from **−0.003** (drop Sehgal 2023) to **0.031** (drop Heinemann 2018, p = 0.068).
16. **Knapp–Hartung made the SE slightly *smaller*** (scaling factor below 1). The CI still widened because KH uses a t(7) distribution. A statistician may prefer the *truncated* KH, which never makes the SE smaller than the Wald SE.
17. **The prediction interval for the pooled distress effect crosses zero**† (g −0.60 to 0.21). Report it.
18. **I² = 48% is "moderate", not "high"**, and its 95% CI runs from about 2% to 77%†. If "high heterogeneity" in your draft refers to other analyses, keep the wording analysis-specific.
19. **Distress is self-reported in unblinded trials.** Both RoB 2 (measurement of the outcome) and GRADE need to address this.
20. **Egger's test with standardised mean differences** can give false positives, because g and its SE are mathematically linked. See section 10.

---

## 2. Statistics primer

For each statistic: **simple** (how to explain it to a non-statistician), **technical** (how to explain it to a statistician), and **watch out** (common errors).

### Hedges' g (standardised mean difference)

- **Simple:** how much more distress fell in the technology group than in the comparison group, measured in "standard deviations" so that different questionnaires can be combined. g = −0.20 means the technology group's distress fell by about one-fifth of a standard deviation more than the comparison group's.
- **Technical:** g = J × (Δ̄ᵢₙₜ − Δ̄꜀ₒₙₜᵣₒₗ) / SD_pooled(Δ), where Δ is follow-up minus baseline and J ≈ 1 − 3/(4N − 9) is the small-sample correction ("Approximate" in Stata). The SD of change is imputed as √(SD₁² + SD₂² − 2·r·SD₁·SD₂) with r = 0.50.
- **Watch out:**
  - When baseline and follow-up SDs are similar, r = 0.50 makes SD(Δ) ≈ SD of the raw scores. That makes g roughly comparable to a post-score SMD, and lets you back-transform to questionnaire points (section 3).
  - If the true r is higher, SD(Δ) shrinks and |g| grows. At r = 0.7, |g| is about 29% larger than at r = 0.5; at r = 0.3, about 15% smaller.
  - Because SE(g) depends mostly on sample size, a larger |g| also means a larger z. So r affects significance as well as magnitude.
  - Conventional benchmarks (0.2 small, 0.5 medium, 0.8 large) are generic, not clinical thresholds.

### Mean change and mean difference (MD)

- **Simple:** the average change in the original units, e.g. "HbA1c fell by 3 mmol/mol more with technology" or "TIR rose by 8 percentage points more".
- **Technical:**
  - RCTs: MD = (mean change in the intervention arm) − (mean change in the control arm), in natural units. The pooled MD is the random-effects average.
  - Single-arm studies: mean change = follow-up − baseline within one group. There is no comparator.
- **Watch out:**
  - HbA1c: 1 %-point (DCCT) = 10.93 mmol/mol, so 3.3 mmol/mol ≈ 0.3 %.
  - TIR: 1 percentage point ≈ 14.4 minutes per day, so 10 pp ≈ 2.4 hours per day.
  - Say "percentage points", not "%", for TIR differences.

### β (meta-regression coefficient)

- **Simple:** how much the distress benefit changes, on average, between trials whose glycaemic benefit differs by one unit.
- **Technical:** the slope from a weighted (1/(vᵢ + τ²_res)) regression of trial effect sizes on a trial-level covariate, with τ²_res estimated by REML. It describes *between-trial* association, not a within-person effect.
- **Watch out:**
  - The units are "SD of distress per unit of moderator", so always multiply by a meaningful moderator difference (per 5 or 10 pp TIR, per 5 mmol/mol HbA1c).
  - The sign depends on the coding. On the g scale the TIR slope would be −0.0144; on the g_rev scale it is +0.0144. Both mean the same thing.

### 95% confidence interval (CI)

- **Simple:** the range of values for the average effect that are reasonably compatible with the data.
- **Technical:** under the model, 95% of intervals built this way would contain the true parameter. For a random-effects pooled estimate, the parameter is the *mean* of the distribution of true effects.
- **Watch out:**
  - The CI describes uncertainty about the *average* effect. It does not describe the range of effects across settings; that is what the prediction interval is for.
  - A CI that includes zero *and* large values is inconclusive. It is not evidence of no effect.

### p-value

- **Simple:** how surprising the data would be if there were truly no effect (or no association). A small p means "surprising under no effect".
- **Technical:** P(test statistic at least this extreme | H₀). Stata's meta-regression gives Wald z (normal) p-values by default and t p-values with Knapp–Hartung.
- **Watch out:**
  - p is not the probability that the result is true.
  - p = 0.44 does not mean "no association".
  - Report exact p-values (p = 0.003, p = 0.44), not "NS".

### τ² and τ (between-study variance and SD)

- **Simple:** how much the *true* effect differs from one trial or setting to another, beyond chance. τ is on the same scale as g. τ = 0.18 means true effects typically sit about ±0.18 SD around the average.
- **Technical:** the variance of the true-effect distribution in a random-effects model, here estimated by REML.
- **Watch out:**
  - τ² is the most interpretable heterogeneity statistic because it is in effect-size units, and it drives the prediction interval.
  - τ² is imprecise with few studies. Report its CI if you can (Q-profile method).

### I² (and H²)

- **Simple:** the percentage of the observed spread in trial results that reflects real differences between trials rather than chance.
- **Technical:** I² = τ² / (τ² + s²), where s² is a "typical" within-study variance. H² = (τ² + s²) / s² is the ratio of total variability to sampling variability, so H² = 1.94 means almost twice what chance alone would produce.
- **Watch out:**
  - I² is a *relative* measure. It rises as studies get larger even when τ² stays the same, so it is **not** a measure of how much effects vary in absolute terms (Borenstein et al., 2017).
  - Cochrane's rough guide: 30–60% "may represent moderate" heterogeneity, 50–90% "substantial".
  - With k = 16, the CI for I² is very wide (here about 2–77%†).

### Residual I², residual τ², R² (meta-regression)

- **Simple:**
  - Residual τ² and I²: how much between-trial variation is *left over* after accounting for the covariate.
  - R²: the share of the between-trial variation that the covariate "explains".
- **Technical:** Stata computes R² = max{0, (τ²₀ − τ²_res) / τ²₀}, where τ²₀ comes from the intercept-only model **on the same studies**.
- **Watch out:**
  - R² is very unstable with fewer than about 20–30 studies (López-López et al., 2014) and is truncated at 0.
  - R² = 0% means the covariate did not reduce the estimated τ². With k = 9, that is weak information.

### Q test (Cochran's Q) and Q_res

- **Simple:** a test of whether trial results differ more than chance would produce.
- **Technical:** Q = Σ wᵢ (yᵢ − ȳ)² with fixed-effect weights, compared with χ²(k − 1). Q_res is the same test on the residuals after meta-regression, with k − p df.
- **Watch out:**
  - Q has low power with few studies and very high power with many.
  - Q_res p = 0.08 does not mean "no residual heterogeneity".
  - Don't treat p < 0.05 versus p > 0.05 as a meaningful difference between two models.

### 95% prediction interval (PI)

- **Simple:** where the *true* effect in a new, similar trial or setting would probably fall.
- **Technical:** μ̂ ± t₍ₖ₋₂₎ × √(τ̂² + SE(μ̂)²) (Higgins et al., 2009). Stata: `meta summarize, random(reml) predinterval`.
- **Watch out:** the PI is often much wider than the CI. A PI that crosses zero means some settings may show no benefit even when the average benefit is clear.

### Knapp–Hartung (Hartung–Knapp–Sidik–Jonkman) adjustment

- **Simple:** a more cautious way of computing CIs and p-values when there are few studies. The standard method is known to be over-confident in that situation.
- **Technical:** multiplies the variance of the estimates by q = Σ wᵢ\* (yᵢ − ŷᵢ)² / (k − p) and uses a t(k − p) reference distribution instead of the normal.
  - If q < 1 (as here: 0.917 for TIR, 0.971 for HbA1c, 0.936 for the pooled model†), the KH SE is *smaller* than the Wald SE. The CI may still be wider because of the t critical value (2.36 for 7 df versus 1.96).
  - The *truncated* ("modified") KH uses max(q, 1) so that KH is never less conservative than Wald. Stata: `se(khartung, truncated)`; check that your version supports it.
- **Watch out:** report KH as a sensitivity analysis (or as the primary analysis if pre-registered). If the conclusions agree, say so in one sentence.

### Egger's test (small-study effects)

- **Simple:** checks whether small studies tend to report different (usually more favourable) results than large studies. That pattern can be a sign of publication bias, but it can have other causes.
- **Technical:** regression of yᵢ/SEᵢ on 1/SEᵢ; the intercept tests funnel-plot asymmetry. Stata: `meta bias, egger` (add `traditional` for the original fixed-effect-with-multiplicative-dispersion version).
- **Watch out:**
  - Use only with 10 or more studies.
  - Low power.
  - For SMDs, SE(g) depends on g, which inflates false-positive rates. Use √(1/n₁ + 1/n₂) as the precision measure instead (Pustejovsky & Rodgers, 2019).
  - Asymmetry ≠ publication bias. Heterogeneity, differences in the populations studied, and chance can all cause it.

---

## 3. Result A: pooled diabetes distress, RCTs (k = 16)

### The numbers (from the log)

| Statistic | g_rev scale (log) | g scale (forest plot / paper) |
|---|---|---|
| Pooled effect | 0.196 | **−0.20** |
| 95% CI | 0.068 to 0.325 | **−0.32 to −0.07** |
| z, p | 3.00, **p = 0.0027** | same |
| τ² (τ) | 0.0314 (0.177) | same |
| I², H² | 48.3%, 1.94 | same |
| Q | 28.08, df 15, p = 0.021 | same |
| † 95% PI | −0.21 to 0.60 | **−0.60 to 0.21** |
| † Q-profile 95% CI for τ² (I²) | 0.0006 to 0.114 (1.9% to 77.2%) | same |
| † Knapp–Hartung | 0.061 to 0.331, p = 0.007 | −0.33 to −0.06, p = 0.007 |
| † Truncated KH | 0.057 to 0.336, p = 0.009 | −0.34 to −0.06, p = 0.009 |
| † Leave-one-out range | 0.171 to 0.226, all p < 0.01 | −0.23 to −0.17 |

### Simple explanation

Across 16 randomised trials, people given a diabetes technology ended up, on average, with slightly lower diabetes distress than the comparison group. The difference was about one-fifth of a standard deviation, which is conventionally "small".

We can be fairly confident that the average is above zero: the CI excludes zero, and the result held with the more cautious KH method and when any one trial was removed. But trials disagreed with each other more than chance would explain. In some settings the true benefit may be around 0.5 SD; in others there may be none, or even a slight worsening.

### Technical explanation

The REML random-effects estimate of the mean standardised difference in change scores (intervention minus control) is g = −0.20 (95% CI −0.32 to −0.07; z = 3.00; p = 0.003).

- **Heterogeneity** was moderate: τ² = 0.031 (τ = 0.18), I² = 48% (Q-profile CI roughly 2–77%†), Q(15) = 28.08, p = 0.021.
- **Spread relative to the mean:** τ (0.18) is about as large as the mean (0.20). That is why the 95% PI (−0.60 to 0.21)† includes zero: the average effect is clearly non-zero, but the true effect in a new setting may be null.

### Direction

Negative g (positive g_rev) means a **greater reduction in distress in the intervention arm = improvement**.

The trials can be grouped as follows:
- **CIs excluding zero (5 trials), all favouring technology:** Halliday 2024, Pratley 2020, McAuley 2020, Heinemann 2018, Weissberg-Benchell 2023.
- **Point estimates pointing towards worse distress (5 trials), all with CIs including zero:** Sehgal 2023, Hohendorff 2025, Messer 2023, Hood 2021, Hood 2022.
- **No trial showed a statistically significant worsening.**

### Is it clinically meaningful?

**The data alone do not allow a firm answer.** Here is how to reason about it.

1. **Back-transform to questionnaire points.** Because r = 0.50 makes SD(change) ≈ SD(raw score), g × SD approximates the between-group difference in scale points.
   - *Illustration only:* if the typical SD of PAID (0–100) in your trials were 15 points, g = 0.20 would correspond to about 3 points (95% CI about 1 to 5 points).
   - Use the actual median baseline SD from your included trials for the most common instrument.
2. **Compare with a published minimal important difference** for that instrument (DDS, T1-DDS, PAID). This needs literature; check the source before citing a threshold.
3. **Population versus individual.** A small average shift can matter at population scale, especially for a technology used by many people. The data do not tell you what proportion of individuals had a clinically meaningful improvement. That requires responder analyses or individual participant data (IPD).
4. **Safe wording:** "a small average reduction, of uncertain clinical importance for individuals".

### What you can conclude

- In RCTs, allocation to diabetes technology led to a small average reduction in diabetes distress relative to comparators. Randomisation supports a causal interpretation of this *average allocation effect*, subject to risk of bias.
- The finding was robust to Knapp–Hartung adjustment and to omitting any single trial† (confirm with your own Stata runs).

### What you cannot conclude

- That every technology, population or setting benefits. The PI crosses zero.
- Which technology works best. That needs subgroup analyses, and even then the comparison is observational.
- That the reduction is *caused by* improved glycaemia. See sections 4–6.
- That the effect is clinically meaningful for individuals, or that it lasts beyond the follow-up period studied.

### Watch out

- **Blinding:** trials are open-label and distress is self-reported, so expectation effects (in either arm) may contribute.
- **Control-arm deterioration:** a between-group difference can come from the control arm getting worse (for example disappointment at not receiving the device). Look at arm-level changes in your extraction data.

---

## 4. Result B: TIR improvement vs distress improvement

**The question this answers:** *"Were the trials in which technology improved TIR more (relative to control) also the trials in which it reduced distress more (relative to control)?"* This is a **between-trial** question.

### The numbers

| Statistic | Main REML (Wald z) | Knapp–Hartung (t, 7 df) |
|---|---|---|
| β per 1 pp TIR (SE) | **0.0144** (0.0184) | 0.0144 (0.0177) |
| 95% CI | −0.0217 to 0.0506 | −0.0274 to 0.0562 |
| Test | z = 0.78, **p = 0.435** | t = 0.82, F(1,7) = 0.67, **p = 0.441** |
| Intercept (95% CI) | 0.119 (−0.208 to 0.446), p = 0.475 | 0.119 (−0.259 to 0.497), p = 0.480 |
| Residual τ², I², H² | 0.0324, 46.8%, 1.88 | same |
| R² | 0% (raw −5.8%†) | same |
| Q_res | 12.66, df 7, p = 0.081 | same |
| k; moderator range | 9 trials; TIR improvement 0.8 to 18.5 pp (mean 7.8, SD 5.7) | |
| † Intercept-only model on the same 9 trials | g_rev 0.229 (0.053 to 0.405); τ²₀ = 0.0306 | |

### Simple explanation

Trials in which technology improved TIR more did not clearly show bigger reductions in distress. The fitted line tilts slightly upwards (more TIR benefit, slightly more distress benefit). But with only nine trials scattered widely around the line, a flat line, or even a slightly downward one, fits the data almost as well.

**The honest summary is "inconclusive", not "no relationship".**

### What β means in practice (g_rev units: positive = greater distress reduction)

| Difference in TIR improvement between two trials | Predicted difference in distress improvement | Wald 95% CI | KH 95% CI |
|---|---|---|---|
| 1 pp (≈ 14 min/day) | 0.014 SD | −0.022 to 0.051 | −0.027 to 0.056 |
| 5 pp (≈ 1.2 h/day) | 0.072 SD | −0.109 to 0.253 | −0.137 to 0.281 |
| **10 pp (≈ 2.4 h/day)** | **0.144 SD** | **−0.217 to 0.506** | **−0.274 to 0.562** |
| 1 SD of the moderator (5.7 pp)† | 0.083 SD | −0.125 to 0.290 | |

**How to read the 10 pp row:** compare two otherwise-similar trials whose TIR treatment effects differ by 10 pp. The model predicts that the trial with the larger TIR benefit would show a distress benefit 0.14 SD larger.

- That point estimate is not trivial. It is about 70% of the size of the overall pooled effect (0.20).
- But the CI runs from 0.22 SD *smaller* to 0.51 SD *larger*. The data cannot distinguish "no association" from "a sizeable association".

**Model-predicted distress improvement at particular TIR benefits:**
- 0 pp: 0.12
- 7.8 pp (the median): 0.23
- 18.5 pp (the maximum): 0.39

**Your hypothetical β = 0.041 (for comparison only; not your result):** 1 pp → 0.041 SD; 10 pp → 0.41 SD, about double the pooled average effect. If a slope of that size were real, it would be clinically noteworthy. The observed slope is about one-third of it and is not statistically distinguishable from zero.

### Intercept

The intercept (0.119; 95% CI −0.21 to 0.45) is the predicted distress improvement in a trial where technology produced **zero** TIR benefit relative to control. Zero lies just below the observed range (the minimum is 0.8 pp), so this is a mild extrapolation.

- **Do not** write "distress improves even without glycaemic change": the CI includes zero.
- **You may** note, as interpretation, that the point estimate is compatible with some psychological benefit that is not fully tracked by TIR change.

### R², residual heterogeneity and Q_res

- **R² = 0%.** Adding TIR did not reduce the estimated between-trial variance: residual τ² (0.0324) was slightly *above* the intercept-only τ² on the same nine trials (0.0306)†.
- **Residual heterogeneity.** Residual I² = 47% suggests moderate unexplained heterogeneity. Q_res p = 0.081 is not below 0.05, but Q has little power with k = 9. **Do not write "no residual heterogeneity".**

### Knapp–Hartung

- The KH scaling factor was 0.917 (below 1), so the KH SE (0.0177) is slightly *smaller* than the Wald SE (0.0184).
- But KH uses the t(7) critical value (2.36) rather than 1.96, so the CI is wider (−0.027 to 0.056) and p is marginally larger (0.441).
- **Conclusion unchanged.** A truncated KH† gives p = 0.46.

### Robustness and power†

- **Leave-one-out slopes** range from −0.0026 (omit Sehgal 2023) to 0.0310 (omit Heinemann 2018; p = 0.068). Omitting Abraham 2024 gives 0.028 (p = 0.22).
- **Which trials drive the line:**
  - Heinemann 2018: large distress benefit (0.51) with a small TIR benefit (2.4 pp). It flattens the line.
  - Sehgal 2023: negative distress effect with minimal TIR benefit (0.8 pp). It tilts the line upward.
  - Abraham 2024: TIR 18.5 pp, low weight. A high-leverage point.
- **Power:** 80% power only for β ≥ 0.052 per pp, i.e. ≥ 0.52 SD per 10 pp. That is an association more than 2.5× the size of the pooled effect.

### What you can conclude

"There was no evidence of a study-level association between TIR improvement and distress improvement (β = 0.014 per percentage point; 95% CI −0.022 to 0.051; p = 0.44; k = 9). The estimate was imprecise and compatible with both no association and a moderate positive association."

### What you cannot conclude

- "TIR is unrelated to distress" or "psychological benefit is independent of glycaemic benefit". That is absence of evidence, from very low power.
- **Anything about individuals (ecological fallacy).** A between-trial slope says nothing about whether *people* whose TIR improved felt less distressed.
- **Anything causal.** The size of the TIR effect was not randomised across trials. Trials with larger TIR effects differ in technology (for example AID versus CGM), population, baseline control, follow-up and instrument. Any of these could produce, or hide, an association.

### Two further technical points for the statistician

- **Regression dilution.** Each trial's TIR effect is itself estimated with sampling error, especially in small trials. Error in the moderator biases β towards zero, so the true between-trial association may be larger than estimated. A bivariate meta-analysis, or a measurement-error model, would address this.
- **TIR measurement.** In some trials the control arm wears blinded CGM only for short periods. TIR may then be measured less completely in the control arm than in the intervention arm.

---

## 5. Result C: HbA1c improvement vs distress improvement

### The numbers

| Statistic | Main REML (Wald z) | Knapp–Hartung (t, 7 df) |
|---|---|---|
| β per 1 mmol/mol HbA1c reduction (SE) | **0.0080** (0.0460) | 0.0080 (0.0453) |
| 95% CI | −0.0821 to 0.0981 | −0.0991 to 0.1151 |
| Test | z = 0.17, **p = 0.862** | t = 0.18, F(1,7) = 0.03, **p = 0.865** |
| Intercept (95% CI) | 0.252 (−0.070 to 0.574), p = 0.124 | 0.252 (−0.130 to 0.635), p = 0.163 |
| Residual τ², I², H² | 0.0330, 52.0%, 2.08 | same |
| R² | 0% (raw −18.1%†) | same |
| Q_res | 14.37, df 7, **p = 0.045** | same |
| k; moderator range | 9 trials; HbA1c improvement −0.7 to 8.0 mmol/mol (mean 3.0, SD 2.5) | |
| † Intercept-only model on the same 9 trials | g_rev 0.277 (0.114 to 0.441); τ²₀ = 0.0280 | |

"HbA1c improvement" = −[(FU − BL)ᵢₙₜ − (FU − BL)꜀ₒₙₜᵣₒₗ], so positive means a greater HbA1c *reduction* with technology. Reddy 2017 has −0.7, meaning HbA1c fell slightly more in the control arm.

### Simple explanation

This line is essentially flat, and the uncertainty is enormous. The data cannot tell us whether trials with bigger HbA1c reductions also had bigger distress reductions.

### What β means in practice

| Difference in HbA1c improvement between trials | Predicted difference in distress improvement | Wald 95% CI | KH 95% CI |
|---|---|---|---|
| 1 mmol/mol (≈ 0.09 %) | 0.008 SD | −0.082 to 0.098 | −0.099 to 0.115 |
| 3 mmol/mol (≈ 0.3 %) | 0.024 SD | −0.246 to 0.294 | −0.297 to 0.345 |
| **5 mmol/mol (≈ 0.5 %)** | **0.040 SD** | **−0.410 to 0.490** | **−0.495 to 0.575** |
| 1 SD of the moderator (2.5 mmol/mol)† | 0.020 SD | −0.204 to 0.244 | |
| 10.9 mmol/mol (1 %-point) | 0.087 SD | −0.90 to 1.07 | *Beyond most of the data. Do not report.* |

**How to read the 5 mmol/mol row:** a trial with a 5 mmol/mol (about 0.5 %) larger HbA1c benefit is predicted to have a 0.04 SD larger distress benefit. The CI (−0.41 to +0.49) spans everything from a moderate negative to a moderate-to-large positive association. The model is essentially uninformative.

### Other points

- **Intercept.** 0.25 (95% CI −0.07 to 0.57) is the predicted distress improvement where HbA1c benefit = 0. Zero lies inside the observed range (−0.7 to 8.0), so this is not an extrapolation. It is still not significant. The same caveats as for TIR apply.
- **Q_res p = 0.045 here versus 0.081 for TIR.** This does **not** mean "HbA1c explains less than TIR". The two samples differ by one study: this one includes Weissberg-Benchell 2023 (large, precise distress effect) instead of Hohendorff 2025 (small, imprecise). Both residual I² values (47% and 52%) indicate moderate residual heterogeneity.
- **Knapp–Hartung.** Scaling factor 0.971. Same pattern as TIR; conclusion unchanged.
- **Leave-one-out†.** Slopes range from −0.028 (omit Sehgal 2023) to 0.042 (omit Abraham 2024); every p ≥ 0.49.
- **Power†.** 80% power only for β ≥ 0.13 per mmol/mol (0.64 SD per 5 mmol/mol). The analysis had essentially no ability to detect a plausible association.

### Conclusions

The can/cannot lists are the same as for TIR (section 4). Suggested sentence:

"There was no evidence of a study-level association between HbA1c improvement and distress improvement (β = 0.008 per mmol/mol; 95% CI −0.082 to 0.098; p = 0.86; k = 9); the estimate was very imprecise."

---

## 6. Comparing the TIR and HbA1c models

**Do not** write "TIR was more strongly associated with distress than HbA1c" on the basis of p = 0.44 versus p = 0.86, or 0.014 versus 0.008. The reasons:

1. **Different units.** One slope is per percentage point, the other per mmol/mol. The raw βs are not comparable.
2. **Different samples.** Each model has one trial the other lacks.
3. **Both CIs include zero and overlap almost completely.**
   - Per-SD standardised slopes†: TIR 0.083 (−0.13 to 0.29) versus HbA1c 0.020 (−0.20 to 0.24).
   - A formal test of a difference between them would be nowhere near significant, and neither model has the power to detect one.
4. **The two moderators are strongly correlated.** Across the 8 shared trials, r = 0.74†. The two analyses largely reflect the same glycaemic signal and are **not two independent confirmations**.

**Optional sensitivity analysis:** re-run both models on the 8 common trials so the samples match, and report both in the supplement.

**Legitimate Discussion point (interpretation that needs literature, not a finding):**
- TIR is CGM-derived and reflects day-to-day glycaemic experience, including hyperglycaemia and variability.
- HbA1c is a roughly three-month average, is insensitive to hypoglycaemia and variability, and is only experienced at clinic visits.
- It is therefore *plausible* that CGM metrics, particularly **time below range** and hypoglycaemia, relate more closely to lived experience, and hence to distress, than HbA1c does.
- Your data neither support nor refute this. Say that it would need a larger evidence base, ideally IPD.

---

## 7. Reading and improving the bubble plots

### How to read them

- Each circle is one trial; circle size reflects its inverse-variance weight.
- The red line is the fitted meta-regression.
- The grey band is the **95% CI for the fitted mean line**. It is not a prediction band for individual trials, which is why most circles lie outside it.
- The band widens at the edges because few trials sit there. At the far right sits Abraham 2024 (TIR 18.5 pp; HbA1c 8.0 mmol/mol), which is a high-leverage but low-weight point.

### Identifying the points

**TIR plot** (x = TIR improvement, y = g_rev):

| Trial | x | y |
|---|---|---|
| Sehgal 2023 | 0.8 | −0.21 |
| Heinemann 2018 | 2.4 | 0.51 |
| Hohendorff 2025 | 3.1 | −0.18 |
| Visser 2021 (large circle) | 6.5 | 0.11 |
| Reddy 2017 | 7.8 | 0.24 |
| Abraham 2021 | 7.9 | 0.22 |
| Pratley 2020 | 9.0 | 0.50 |
| McAuley 2020 | 14.5 | 0.37 |
| Abraham 2024 | 18.5 | 0.11 |

**HbA1c plot** (x = HbA1c improvement, y = g_rev):

| Trial | x | y |
|---|---|---|
| Reddy 2017 | −0.7 | 0.24 |
| Heinemann 2018 | 1.0 | 0.51 |
| Sehgal 2023 | 1.1 | −0.21 |
| McAuley 2020 | 3.0 | 0.37 |
| Visser 2021 | 3.3 | 0.11 |
| Pratley 2020 | 3.3 | 0.50 |
| Abraham 2021 | 4.0 | 0.22 |
| Weissberg-Benchell 2023 | 4.4 | 0.47 |
| Abraham 2024 | 8.0 | 0.11 |

### Changes before publication

1. **Sign convention.** Choose one of the following and apply it everywhere:
   - **(a) Recommended:** keep the forest plot on g (negative = benefit) and label the bubble-plot y-axis "Reduction in diabetes distress (−Hedges' g; higher = greater reduction)".
   - **(b)** Put everything on the g scale. The TIR slope then becomes −0.0144 and the line slopes *downward*.

   Either way, state the convention in Methods and in every caption.
2. **Combine into one two-panel figure** (A: TIR, B: HbA1c) with the same y-axis range. In Stata, `graph combine ..., ycommon`.
3. **Caption:** give k, β (95% CI), p (Wald and KH), residual I² and R². State that the shaded band is the 95% CI of the fitted line, and name the trials included in each panel (the panels differ by one trial).
4. **Supplementary version:** label points with study IDs.
5. Replace the plot titles ("TIR and distress") with panel labels and descriptive axis titles. Keep "percentage points" for TIR.

---

## 8. Four kinds of evidence

| | RCT pooled treatment effect | Non-RCT single-arm pre–post change | Study-level meta-regression | Causal conclusion |
|---|---|---|---|---|
| **Question answered** | Average difference in *change* between randomised groups | Average change over time within people who used the technology | Do trials with larger effect X also have larger effect Y? | Would changing X change Y? |
| **Counterfactual** | The control arm | None | None: a between-trial comparison | Required |
| **Main threats** | Unblinded self-report; attrition; heterogeneous comparators; imputed r | Regression to the mean; natural time trends; expectation/novelty; selection of motivated users; completer bias; no comparator | Confounding by trial characteristics; ecological fallacy; low power; moderator measurement error; unrepresentative subset | — |
| **Effect-size metric** | Between-group g of change scores | Standardised mean change (check whether the denominator is SD of change or SD of baseline) | β (effect-size units per moderator unit) | — |
| **Wording** | "Technology reduced distress by a small amount on average" or, more conservatively, "was associated with a small reduction in distress relative to control" | "Distress was lower at follow-up than at baseline", "pre–post reductions were observed" | "There was (no) evidence of an association at study level" | Supported only for the RCT *average allocation effect*; not supported by the other two columns |

### Why RCT and non-RCT magnitudes must not be compared directly

- **Different estimand.** A pre–post change contains the treatment effect *plus* everything else that changed over time: regression to the mean, secular trends, study participation and expectation effects.
- **Different standardiser.** If the non-RCT effect size divides by SD(change) (d_z), then with equal SDs d_z = d_av / √(2(1 − r)).
  - At r = 0.5 the two are equal.
  - At r = 0.7, d_z is 1.29 × d_av; at r = 0.8, 1.58 ×.
  - The metric alone can therefore make non-RCT effects look larger.

**What you can compare:** direction, consistency across studies, the heterogeneity pattern, and whether the ordering of subgroups (for example AID versus CGM) is similar.

---

## 9. Heterogeneity: what may explain it

### What the data show (RCT distress, k = 16)

- **I² = 48%, τ = 0.18, PI −0.60 to 0.21†:** moderate heterogeneity that matters in practice.
- **No single trial drives it†.** Leave-one-out I² ranges from 42% (omit Messer 2023 or Sehgal 2023) to 52%.
- **Studies with and without glycaemic data differ†.** Trials without glycaemic data have a pooled g_rev of 0.10 (−0.09 to 0.29); trials with glycaemic data, 0.26 (0.10 to 0.42). What distinguishes those two groups? Publication type, age group, instrument or respondent are all candidates.
- **Hohendorff 2025** has baseline TIR of 88% / 85%. There is almost no room for glycaemic improvement and possibly little for psychological improvement (a ceiling/floor effect). It is also the least precise trial (weight 2.2%).
- **Abraham 2024** has baseline HbA1c of 80/84 mmol/mol and TIR of about 35%, a very different population. It has the largest glycaemic benefit but only a small distress benefit.
- **Comparator.** Trials that appear to compare two technologies (Visser 2021, Reddy 2017; verify) estimate incremental benefits, which are expected to be smaller.
- **Hypoglycaemia-burdened populations.** Heinemann 2018 appears to be HypoDE (people with impaired hypoglycaemia awareness or severe hypoglycaemia) and Pratley 2020 appears to be WISDM (adults aged 60 or over); verify both. They have among the largest distress benefits despite modest TIR benefits.
  - *Hypothesis, not a finding:* distress benefit may be larger where the hypoglycaemia burden is high.
  - This could be tested with time below range or severe hypoglycaemia as a moderator, or with "population selected for hypoglycaemia" as a subgroup.

### Candidate moderators (state which were pre-specified in PROSPERO)

| Moderator | Why plausible | Caveat |
|---|---|---|
| Intervention type (isCGM, rtCGM, AID/HCL, pump, other) | Different burden-relief mechanisms; AID automates dosing | Confounded with year, age group and follow-up |
| Comparator (usual care/SMBG vs another technology) | Different contrast | Few trials per category |
| Age group and respondent (adult, adolescent, child, parent) | Developmental and family factors; different instruments | Paediatric trials often use parent report |
| Follow-up duration | Novelty wearing off vs adaptation | Between-trial, so not the same as within-trial durability |
| **Baseline distress level** | Floor effects: little room to improve if baseline distress is low | Often poorly reported; strongly recommended |
| Baseline HbA1c or TIR | Room for glycaemic improvement | Collinear with population type |
| Hypoglycaemia-selected population | Fear or distress driven by hypoglycaemia | Small k |
| Instrument (DDS, T1-DDS, PAID, PAID-T, PAID-Peds) | Different constructs and sensitivity | Collinear with age |
| Risk of bias / attrition | Bias in self-reported outcomes | Needs RoB 2 domain-level data |
| Distress as primary vs secondary outcome | Secondary outcomes often underpowered or selectively reported | — |

### Rules for exploring heterogeneity

- About **10 studies per covariate** (Cochrane Handbook). With k = 16, fit one moderator at a time and do not fit multivariable models.
- Base conclusions on the **test of subgroup differences** (Q_between), not on whether each subgroup is individually significant.
- Label analyses as pre-specified or post hoc. Treat post hoc findings as hypothesis-generating. The ICEMAN tool (Schandelmaier et al., 2020) offers a structured credibility assessment.
- Subgroup comparisons in a meta-analysis are **observational**, even when each trial is randomised.

---

## 10. Outputs not yet provided: interpretation templates

Fill the `[ ]` placeholders from your logs.

### 10.1 Fear of hypoglycaemia (RCT and non-RCT separately)

**What to report:**
- k, n, g (95% CI), p, τ², I² (with CI), Q (df, p), PI, KH p, and the leave-one-out range.

**Direction:**
- Lower HFS (Hypoglycaemia Fear Survey) score = improvement, so negative g = benefit.
- Check whether you pooled the Worry subscale, the Behaviour subscale, or the total. Mixing them is a heterogeneity source, because Behaviour measures avoidance strategies and Worry measures anxiety.
- For children, check self-report versus parent versions (HFS-C / HFS-P).

**Template:** "In RCTs, diabetes technologies were associated with a [small/no clear] reduction in fear of hypoglycaemia (g = [ ], 95% CI [ ]; p = [ ]; k = [ ]; I² = [ ]%)."

**Interpretation note:** alarms can both reassure people and remind them of hypoglycaemia risk (alarm burden). A null or heterogeneous FoH result is therefore not surprising. That point needs literature.

**Distress versus FoH:** if distress is significant and FoH is not, **do not** write "technology reduces distress but not fear". Write that the evidence was clearer for distress; the CIs probably overlap.

### 10.2 HbA1c and TIR (pooled)

**What to report:**
- MD (HbA1c in mmol/mol and %; TIR in pp), 95% CI, p, τ², I², PI.

**Direction:**
- HbA1c: negative MD = improvement.
- TIR: positive MD = improvement.

**Crucial framing:** these pooled glycaemic effects come only from trials that *also reported psychological outcomes*. They are **not** a comprehensive estimate of glycaemic efficacy. Say so, and compare them with dedicated glycaemic meta-analyses in the Discussion.

**Clinical thresholds (need citations):**
- The international TIR consensus (Battelino et al., 2019) describes a 5 pp increase in TIR as clinically meaningful.
- HbA1c reductions of about 3–5 mmol/mol (0.3–0.5 %) are often treated as clinically relevant. Cite the source you use.

### 10.3 Subgroup analyses (intervention type, age group, follow-up)

**What to report:**
- Per subgroup: k, g (95% CI), I².
- Across subgroups: **Q_between (df, p)**. In Stata, `meta summarize, subgroup(var)` prints "Test of group differences".

**Template:** "There was [no / some] evidence that the effect differed by [intervention type] (Q_b = [ ], df = [ ], p = [ ]). Pooled effects were g = [ ] for [AID] (k = [ ]) and g = [ ] for [CGM] (k = [ ])."

**Pitfall:** "significant in adults (p = 0.01) but not in children (p = 0.20)" is **not** evidence of a difference. Only Q_b tests that.

### 10.4 Meta-regression by intervention type, age group and follow-up

**Categorical moderator:**
- β = the difference in mean effect between a category and the reference category.
- On the g scale, a negative β means a larger distress reduction than in the reference category.

**Continuous follow-up:**
- β per month (or per week).
- Check the observed range and avoid extrapolation.
- Consider log(follow-up) or a categorical split if the relationship looks non-linear.

**What to report:** β (95% CI), p (Wald and KH), residual τ² and I², R², k.

### 10.5 Sensitivity analyses

| Analysis | What to expect | Report |
|---|---|---|
| r = 0.3 / 0.7 (or 0.8) | \|g\| shrinks at lower r and grows at higher r; p moves the same way | g (95% CI), p, I² for each r |
| Knapp–Hartung (pooled)† | CI −0.33 to −0.06, p = 0.007 (my check) | Confirm with Stata |
| Excluding high RoB / technology-vs-technology comparators / parent report | Pre-specify | g (95% CI), k |
| Fixed-effect (optional) | Usually a similar point estimate with a narrower CI | Supplement only |

### 10.6 Leave-one-out

- **Stata:** `meta summarize, random(reml) leaveoneout`, or `meta forestplot, leaveoneout`.
- **What to report:** the range of pooled estimates, and whether any omission changed statistical significance.
- **My check for RCT distress†:** g from −0.23 to −0.17, all p < 0.01.

### 10.7 Funnel plot and Egger test

- Only where k ≥ 10. That includes RCT distress (k = 16), but not the meta-regression subsets.
- **My check (RCT distress)†:**
  - Classic Egger intercept = −1.33 on the g_rev scale, i.e. +1.33 on the g scale; t(14) = −0.98, p = 0.35.
  - Random-effects version: p = 0.27.
  - The four least precise trials (Hohendorff, Reddy, Abraham 2024, Hood 2022) show, on average, *smaller* benefits than the pooled estimate (mean g_rev ≈ 0.04 versus 0.20). That is the opposite of the classic publication-bias pattern.
- **Wording:** "There was no evidence of small-study effects (Egger p = [ ])." **Never** write "there was no publication bias". The test has low power, and outcome-reporting bias (see item 6 in section 1) cannot be detected by a funnel plot.
- Report the direction of the intercept together with your sign convention.
- Consider the Pustejovsky–Rodgers modified precision, √(1/n₁ + 1/n₂).

### 10.8 Non-RCT (single-arm pre–post) results

**What to report:**
- k, n, the effect-size type (state explicitly: standardised mean change using SD of change or SD of baseline, and the r used), pooled estimate (95% CI), τ², I², PI.
- The same sensitivity analyses as for the RCTs.

**Template:** "In non-randomised studies, distress scores were lower at follow-up than at baseline (standardised mean change = [ ], 95% CI [ ]; k = [ ]; I² = [ ]%)."

**Never write:** "technology reduced distress in non-RCTs".

### 10.9 Why non-RCT effects may appear larger (if they do)

| Reason | Detail |
|---|---|
| Regression to the mean | People often start a technology when distress or glycaemia is at its worst (Barnett et al., 2005) |
| Natural course and secular trends | Improvements in usual care over time |
| Expectation, novelty and Hawthorne effects | Enthusiasm for new technology; participants know they are being studied |
| Selection | Motivated, technology-positive, better-resourced users |
| Attrition | Completer analyses exclude people who stopped using the device |
| Standardiser | d_z (divided by SD of change) exceeds d_av when r > 0.5 |
| Reporting bias | Single-arm studies with positive results are more likely to be published; industry registries |
| No comparator improvement | In RCTs the control arm may also improve (attention, trial participation), which shrinks the between-group difference |

---

## 11. Structuring the Results section

**General rules for every Results subsection:**
- Report RCTs and non-RCTs **separately** (a separate paragraph or sub-heading), with the estimand named each time.
- No interpretation of mechanisms in Results.
- Every number needs k (and n where available).

### 11.1 Study characteristics and analysis sample

| Element | Content |
|---|---|
| Numbers | Records screened; studies included (RCT n, non-RCT n); total participants; age groups; intervention types; comparators; follow-up range; instruments; RoB summary; **how many studies contributed to each analysis** (e.g. 16 of 19 RCTs for distress; 9 for each meta-regression) |
| Main text | One or two paragraphs of narrative plus the analysis-flow numbers |
| Table | **Table 1**: study characteristics |
| Figure | **Figure 1**: PRISMA 2020 flow diagram |
| Supplement | Full extraction; RoB 2 and ROBINS-I per domain; data conversions; the reason each study was excluded from each analysis; the checking tables |
| Do not interpret | Why studies differ, or whether the sample is representative (Discussion) |

### 11.2 Primary outcome: diabetes distress

| Element | Content |
|---|---|
| Numbers | k, n, g (95% CI), p, τ², I² (and its CI if available), Q (df, p), **95% PI** |
| Main text | One sentence with all of the above, direction stated in words; a separate paragraph for non-RCTs |
| Table | Summary-of-findings (GRADE) table, main text or supplement |
| Figure | **Figure 2**: RCT forest plot with the PI (plus a separate non-RCT forest plot) |
| Supplement | KH version; study-level data |
| Do not interpret | Clinical importance; mechanisms; comparison with non-RCT magnitudes |

### 11.3 Sensitivity analyses

| Element | Content |
|---|---|
| Numbers | For each analysis (r = 0.3/0.7, KH, RoB, comparator, respondent): g (95% CI), p, k |
| Main text | One sentence: "Results were consistent across sensitivity analyses (Table S[ ])", naming any exception |
| Table | Supplementary table listing all sensitivity analyses side by side |
| Figure | None needed (or a summary forest of sensitivity estimates in the supplement) |
| Do not interpret | Do not pick the "best" analysis after seeing the results |

### 11.4 Subgroup analyses

| Element | Content |
|---|---|
| Numbers | Q_b (df, p) first, then subgroup g (95% CI), k, I² |
| Main text | Test of difference first, then the subgroup estimates |
| Table | **Table 2**: subgroup results (all outcomes) |
| Figure | Subgroup forest plot (main text if it is a key aim, otherwise supplement) |
| Do not interpret | "Works in X but not Y"; causal differences between technologies |

### 11.5 Meta-regression by intervention type, age group and follow-up

| Element | Content |
|---|---|
| Numbers | β (95% CI), p (Wald and KH), residual τ² and I², R², k |
| Main text | One sentence per moderator |
| Table | Combined with Table 2, or Table 3 |
| Figure | Bubble plot for follow-up (supplement) |
| Do not interpret | Causality; ecological inference |

### 11.6 Fear of hypoglycaemia

Same layout as 11.2. RCT and non-RCT paragraphs; forest plots (main text or supplement, depending on its status as an outcome).

### 11.7 HbA1c

| Element | Content |
|---|---|
| Numbers | MD in mmol/mol (and %), 95% CI, p, τ², I², PI, k |
| Main text | State that these are trials reporting psychological outcomes |
| Figure | Forest plot in the supplement |
| Do not interpret | Glycaemic efficacy in general |

### 11.8 Time in range

Same layout as 11.7, with the MD in pp.

### 11.9 Meta-regression of glycaemic improvement versus distress improvement

| Element | Content |
|---|---|
| Numbers | For each model: k, β (95% CI) per unit, p (Wald and KH), intercept, residual τ² and I², R², Q_res (df, p); and the **per-10 pp / per-5 mmol/mol translation** |
| Main text | Two sentences (TIR, HbA1c) plus one sentence on KH |
| Table | **Table 3**: both models, Wald and KH columns |
| Figure | **Figure 3**: two-panel bubble plot (main text if this is a stated aim, otherwise supplement) |
| Supplement | Checking tables (study-level glycaemic effects); leave-one-out slopes; the 8-common-trials sensitivity analysis |
| Do not interpret | "TIR matters more than HbA1c"; "psychological benefit is independent of glycaemic benefit"; anything individual-level or causal |

### 11.10 Leave-one-out analyses

- **Numbers:** the range of estimates; any change in significance.
- **Main text:** one sentence per outcome.
- **Supplement:** LOO forest plots.

### 11.11 Funnel plot and Egger test

- **Numbers:** Egger intercept (or slope) with 95% CI and p, and k. Run it only where k ≥ 10.
- **Main text:** one sentence.
- **Supplement:** funnel plots.
- **Do not interpret here:** "no publication bias".

### 11.12 RCT and non-RCT findings reported separately

Report them separately throughout. Optionally add one side-by-side summary table (outcome × design: k, estimate, CI, I²) with the footnote: *"Estimates from RCTs (between-group differences) and non-randomised studies (within-group pre–post changes) represent different estimands and should not be compared in magnitude."*

---

## 12. Structuring the Discussion section

**Key:**
- **[D]** directly supported by your data
- **[I]** reasonable interpretation
- **[S]** speculation (flag it as such, or omit it)
- **[L]** needs supporting literature

### 12.1 Summary of main findings
- **[D]** Small average reduction in distress in RCTs (g −0.20). Moderate heterogeneity; the PI includes zero. No evidence of a study-level association with TIR or HbA1c improvement (k = 9 each; imprecise). [FoH, glycaemic outcomes and non-RCT findings once available.]
- **[I]** "Technology is associated with modest psychological benefit on average, but benefit varies by setting."

### 12.2 What the diabetes-distress result means
- **[D]** A small effect, robust to KH and leave-one-out†.
- **[I]** A modest but real average benefit. It is of uncertain importance for individuals, and some people may benefit much more than others.
- **[S]** That the benefit comes from reduced self-management burden.
- **[L]** A minimal important difference for the instruments; distress as distinct from depression; the prevalence of elevated distress in type 1 diabetes.

### 12.3 What the fear-of-hypoglycaemia result means
- **[D]** [Fill once available.]
- **[I]** Alarms may both reassure and burden.
- **[L]** Alarm fatigue; the HFS worry-versus-behaviour constructs.

### 12.4 Do psychological improvements accompany glycaemic improvements?

Keep three different questions distinct:
- **(a) Co-occurrence on average.** In the same trials, technology improved both distress and glycaemia on average. **[D]** once the pooled HbA1c/TIR results are in.
- **(b) Between-trial covariation.** Do larger glycaemic benefits go with larger distress benefits? **[D]** No evidence; the analysis is underpowered.
- **(c) Within-person association.** Do individuals whose glycaemia improves feel better? **Your data cannot address this. It needs IPD or within-trial mediation analyses [L].**
- **[I]** Psychological and glycaemic benefits may not move in lockstep.
- **[S]** That distress benefit reflects non-glycaemic mechanisms (burden relief, reassurance, sleep).
- **Must not write:** "Psychological improvement is independent of glycaemic improvement."

### 12.5 HbA1c versus TIR as correlates
- **[D]** Neither was associated; the two cannot be compared in strength; the moderators are correlated (r = 0.74†).
- **[I]** CGM metrics may map more closely onto daily experience.
- **[L]** Evidence linking TIR, time below range and glycaemic variability to patient-reported outcomes.
- **[S]** That TIR "matters more".

### 12.6 RCT versus non-RCT evidence
- **[D]** Direction and consistency, compared qualitatively.
- **[I]** Agreement in direction strengthens the overall picture. Magnitudes are not comparable because the estimands differ.

### 12.7 Why non-RCT effects may appear larger
- **[I]/[L]** See the table in section 10.9.
- **[S]** Which of those mechanisms dominates in your data. You cannot tell.

### 12.8 Interpreting heterogeneity
- **[D]** I² 48%, τ 0.18, PI crossing zero. No single trial accounts for it†. Trials lacking glycaemic data had smaller effects†.
- **[I]** Different technologies, comparators, populations, instruments and baseline distress.
- **[S]** Any specific explanation that was not formally tested.

### 12.9 Intervention-type findings
- **[D]** [Q_b result.]
- **[I]** If AID shows larger point estimates, that is consistent with automation reducing burden, but between-trial comparisons are confounded. Recommend head-to-head trials.
- **[L]** AID burden and satisfaction literature.

### 12.10 Adult versus paediatric findings
- **[D]** [Q_b result.]
- **[I]** Developmental stage, parental involvement, respondent differences and instrument differences.
- **[L]** Paediatric technology use and wear time; parental distress.
- **[S]** That the technology "works less" in children.

### 12.11 Follow-up duration
- **[D]** [β per month or subgroup result.]
- **[I]** Novelty may wear off, or people may adapt. Between-trial duration is not the same as within-trial durability.
- **Recommend:** longer trials with repeated patient-reported-outcome measurements.

### 12.12 Small-study effects and publication bias
- **[D]** [Egger p.] My check suggests no asymmetry in the benefit direction†.
- **[I]** The test has low power, and outcome-reporting bias remains possible: 3 of 19 RCTs contributed no usable distress data.

### 12.13 Clinical implications
- **[I]** Clinicians can expect a small average psychological benefit from technology. Technology should not be relied on to resolve elevated distress by itself.
- **[L]** ADA or ISPAD recommendations on routine screening for distress.

### 12.14 Implications for diabetes technology development
- **[I]/[S]** Design to reduce burden (alarm customisation, fewer user tasks). Include patient-reported outcomes as co-primary outcomes in technology trials.
- **[L]** User-experience literature.

### 12.15 Psychological support alongside technology
- **[I]** Given a small average benefit and wide variation, people with elevated distress may need targeted psychological support in addition to technology.
- **[S]** Combined interventions will be more effective (untested).
- **[L]** Trials of psychological interventions for diabetes distress.

### 12.16 Strengths
- **[D]** RCT and non-RCT evidence analysed separately.
- Consistent change-score method.
- REML with Knapp–Hartung sensitivity analyses.
- A formal meta-regression rather than visual inspection.
- Transparent data checks (unit checks, checking tables).
- Pre-specified [check] sensitivity analyses.
- A glycaemic question built into a psychological review.

### 12.17 Limitations

Be concrete:
- Small k, particularly for meta-regression (k = 9; low power).
- Imputed r.
- Complete-case exclusion (3 of 19 RCTs had no usable distress data).
- Unblinded, self-reported outcomes.
- Mixed comparators and instruments, and paediatric respondent issues.
- Unrepresentative meta-regression subsets†.
- Ecological inference, and error in the moderators.
- Glycaemic effects derived from unadjusted arm means.
- Multiple testing across outcomes, subgroups and meta-regressions.
- Possible outcome-reporting bias.

### 12.18 Research gaps and future studies
- An IPD meta-analysis to test within-person associations and mediation.
- Trials powered for patient-reported outcomes, with distress as a primary outcome.
- A core patient-reported-outcome set for technology trials.
- Longer follow-up.
- Under-represented groups.
- Head-to-head comparisons of technologies.
- Time below range and hypoglycaemia as moderators.
- Trials stratified by baseline distress.
- Trials combining technology with psychological support.

### 12.19 Overall conclusion
- **[D]/[I]** A small average benefit of diabetes technology on diabetes distress in RCTs. It varies across settings, and its relationship to the size of glycaemic benefit is uncertain because the evidence base is small.

---

## 13. Final deliverables

### 13.1 Plain-English summary

Across 16 randomised trials, people who were given a diabetes technology, such as a glucose sensor or an automated insulin delivery system, reported slightly less diabetes distress afterwards than people in the comparison groups. On average the difference was small, about one-fifth of a standard deviation.

We are fairly confident this average benefit is real. It held when we used a more cautious statistical method and when we removed any one trial. However, trials disagreed more than chance would explain. In some settings the benefit could be moderate, and in others there may be none.

We also asked whether the trials in which technology improved blood glucose most (time in range or HbA1c) were the same trials in which distress improved most. Only nine trials could be used for each question. The results were too uncertain to answer it: the data are consistent with no link and also with a fairly strong link.

So we cannot say whether psychological benefits track glucose benefits. We certainly cannot say whether individual people who achieve better glucose feel better.

*[Add one sentence each on fear of hypoglycaemia and on the non-randomised studies once those results are in.]*

### 13.2 Publication-style Results summary

> **Diabetes distress (RCTs).** Sixteen of the 19 included RCTs ([n] participants) provided data suitable for the change-score meta-analysis. Compared with control conditions, diabetes technologies were associated with a small reduction in diabetes distress (Hedges' g = −0.20, 95% CI −0.32 to −0.07; p = 0.003). Between-study heterogeneity was moderate (τ² = 0.031; I² = 48%; Q = 28.08, df = 15, p = 0.021), and the 95% prediction interval ranged from [−0.60 to 0.21]. The pooled estimate was similar with the Knapp–Hartung adjustment ([95% CI −0.33 to −0.06; p = 0.007]) and in leave-one-out analyses ([range −0.23 to −0.17]), and across pre-specified sensitivity analyses varying the pre–post correlation ([r = 0.3: g = ]; [r = 0.7: g = ]).
>
> **Glycaemic improvement and diabetes distress.** For meta-regression, effect sizes were sign-reversed so that positive values indicate greater reduction in distress, and glycaemic moderators were coded so that positive values indicate greater improvement with technology relative to control.
>
> In nine RCTs reporting both outcomes, there was no evidence of an association between the between-group improvement in TIR and the between-group improvement in diabetes distress (β = 0.014 per percentage point, 95% CI −0.022 to 0.051; p = 0.44; residual I² = 47%; R² = 0%). This corresponds to a predicted 0.14 SD greater reduction in distress per 10-percentage-point greater TIR improvement (95% CI −0.22 to 0.51).
>
> Similarly, in nine RCTs there was no evidence of an association with HbA1c improvement (β = 0.008 per mmol/mol, 95% CI −0.082 to 0.098; p = 0.86; residual I² = 52%; R² = 0%). Knapp–Hartung adjustment did not change these findings (TIR p = 0.44; HbA1c p = 0.86).
>
> Both analyses were based on few studies, and their confidence intervals were compatible with no association as well as with moderate positive associations.
>
> *[Fear of hypoglycaemia (RCT) … ]*
> *[HbA1c and TIR (RCT) … ]*
> *[Subgroups and meta-regression by intervention type, age group and follow-up … Q_b …]*
> *[Small-study effects: Egger p = …]*
> *[Non-randomised studies, reported separately: standardised mean change …]*

### 13.3 Publication-style Discussion interpretation

> In randomised trials, diabetes technologies were associated with a small average reduction in diabetes distress. The finding was robust to small-sample adjustment and to the omission of individual trials. However, the prediction interval included the possibility of no benefit in some settings, which indicates that the psychological impact of technology is likely to depend on the device, the comparator, the population and the context.
>
> The magnitude is consistent with technology offering a modest psychological benefit on average rather than resolving diabetes distress. People with elevated distress may therefore require targeted psychological support in addition to technology [supporting literature].
>
> We found no evidence that trials with larger improvements in TIR or HbA1c also showed larger reductions in distress. This should be interpreted as an absence of evidence rather than evidence of absence. The meta-regressions included only nine trials each, had low power to detect even moderate associations, and examined associations between trials rather than within individuals. They therefore cannot establish whether individuals whose glycaemia improves experience less distress, nor whether glycaemic change mediates any psychological benefit.
>
> It is plausible that psychological benefits of technology arise partly through mechanisms other than glycaemic change, such as reduced self-management burden or reassurance from alerts. This hypothesis requires testing in individual participant data and in within-trial mediation analyses.
>
> *[Add: RCT vs non-RCT comparison of direction; subgroup findings; limitations.]*

### 13.4 Most important messages for the paper

1. **Primary result:** in RCTs, diabetes technology produced a *small* average reduction in diabetes distress (g −0.20, 95% CI −0.32 to −0.07). It was robust to KH and leave-one-out†.
2. **Heterogeneity is moderate but matters in practice:** τ = 0.18 is about as large as the mean effect, and the PI (−0.60 to 0.21)† includes no benefit.
3. **Glycaemic–psychological link:** there was **no evidence** of a study-level association for TIR (β 0.014/pp; about 0.14 SD per 10 pp, CI −0.22 to 0.51) or HbA1c (β 0.008 per mmol/mol). Both analyses are **underpowered and inconclusive**, not negative.
4. **Keep three questions separate:** co-occurrence on average, between-trial covariation, and within-person association. Your data address only the first two.
5. **Report RCT and non-RCT evidence separately.** Compare direction, not magnitude.
6. **Clinical meaning:** small at the average level and uncertain for individuals. Technology alone is unlikely to be sufficient for people with high distress (interpretation, needs literature).
7. **Biggest limitations:** small k for meta-regression, imputed r, 3 of 19 RCTs without usable distress data, unblinded self-reported outcomes, mixed comparators and instruments.

### 13.5 Checklist for your statistician

**Data and coding**
1. The source of "β = 0.041" in earlier notes versus 0.0144 in the log.
2. The log and exported files were saved in the Non-RCT folder. Confirm they are the RCT analysis and move them.
3. Which variables `numericcols(34 38)` forces, and whether any values were silently set to missing.
4. The 3 RCTs without distress data (McAuley 2022, Boucher 2020, Kudva (Teens) 2021), and the 9 empty rows in the CSV. Could any of the 3 be rescued (median/IQR, change SD, SE/CI, post-only), and did any measure distress without reporting it (outcome-reporting bias)?
5. Should glycaemic data for the six no-glycaemic-data trials be extracted from their parent or companion publications?
6. Whether any trial reports the SD of change or the pre–post correlation directly. Is r = 0.50 appropriate, and which sensitivity values (0.3, 0.7, 0.8) should be used?
7. Instrument direction, respondent (self versus parent), and subscale consistency, for both distress and FoH.
8. Overlapping samples (Hood 2021 / Hood 2022; Kudva adults and adolescents) and shared control arms.
9. Comparator type (technology versus usual care, or technology versus technology). Should there be a sensitivity analysis excluding technology-versus-technology trials?
10. Glycaemic moderators derived from unadjusted arm means versus reported adjusted differences; time-point alignment.

**Models**
11. Wald versus KH versus truncated-KH: which is primary, and was the choice pre-specified?
12. Adding the 95% prediction interval (`predinterval`) and a CI for τ²/I².
13. The meta-regression subsets are unrepresentative (g_rev 0.26 with glycaemic data versus 0.10 without†). How should this be reported?
14. Running both glycaemic meta-regressions on the 8 common trials as a sensitivity analysis.
15. Measurement error in the moderators (regression dilution). Is a bivariate meta-analysis worth doing?
16. Whether to add time below range or severe hypoglycaemia as a moderator (post hoc; label as such).
17. Handling of multiple testing across outcomes, subgroups and meta-regressions; confirm which analyses were pre-specified.

**Bias and certainty**
18. Egger for SMDs: use the modified precision √(1/n₁ + 1/n₂) (Pustejovsky & Rodgers, 2019); state the sign convention of the intercept.
19. RoB 2 domain 4 (measurement of a self-reported outcome in unblinded trials), and a GRADE assessment for each outcome.
20. The consistency of sign conventions across forest plots, bubble plots, tables and text.

---

## 14. Suggested methodological references (verify before citing)

- Higgins JPT, Thomas J, et al. (eds). *Cochrane Handbook for Systematic Reviews of Interventions*, chapters 6 (change scores, imputing correlations) and 10 (heterogeneity, subgroups, meta-regression).
- Thompson SG, Higgins JPT. How should meta-regression analyses be undertaken and interpreted? *Stat Med* 2002.
- Higgins JPT, Thompson SG, Spiegelhalter DJ. A re-evaluation of random-effects meta-analysis. *J R Stat Soc A* 2009 (prediction intervals).
- IntHout J, Ioannidis JPA, Rovers MM, Goeman JJ. Plea for routinely presenting prediction intervals in meta-analysis. *BMJ Open* 2016.
- Borenstein M, et al. Basics of meta-analysis: I² is not an absolute measure of heterogeneity. *Res Synth Methods* 2017.
- Knapp G, Hartung J. Improved tests for a random effects meta-regression with a single covariate. *Stat Med* 2003.
- IntHout J, Ioannidis JPA, Borm GF. The Hartung-Knapp-Sidik-Jonkman method for random effects meta-analysis is straightforward and considerably outperforms the standard DerSimonian-Laird method. *BMC Med Res Methodol* 2014.
- Röver C, Knapp G, Friede T. Hartung-Knapp-Sidik-Jonkman approach and its modification for random-effects meta-analysis with few studies. *BMC Med Res Methodol* 2015.
- López-López JA, et al. Estimation of the predictive power of the model in mixed-effects meta-regression: a simulation study. *Br J Math Stat Psychol* 2014.
- Sterne JAC, et al. Recommendations for examining and interpreting funnel plot asymmetry in meta-analyses of randomised controlled trials. *BMJ* 2011.
- Pustejovsky JE, Rodgers MA. Testing for funnel plot asymmetry of standardized mean differences. *Res Synth Methods* 2019.
- Schandelmaier S, et al. Development of the Instrument to assess the Credibility of Effect Modification Analyses (ICEMAN). *CMAJ* 2020.
- Berlin JA, et al. Individual patient- versus group-level data meta-regressions for the investigation of treatment effect modifiers: ecological bias rears its ugly head. *Stat Med* 2002.
- Barnett AG, van der Pols JC, Dobson AJ. Regression to the mean: what it is and how to deal with it. *Int J Epidemiol* 2005.
- Battelino T, et al. Clinical targets for continuous glucose monitoring data interpretation: recommendations from the international consensus on time in range. *Diabetes Care* 2019.
