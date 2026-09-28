# Diabetes technologies and psychological outcomes in type 1 diabetes: RCT Results, Discussion structure and plain-language summary

> **Before pasting into the manuscript.** The diabetes-distress results and the two glycaemic meta-regressions match your Stata log exactly. Every other number (fear of hypoglycaemia, HbA1c, TIR, subgroups, sensitivity analyses, the other meta-regressions and Egger tests) was computed from `Meta_Analysisv7.csv` using the same methods as your Stata code. Confirm those with `rct_results_verification.do` before submission.
>
> Text in [square brackets] needs your input. Part 4 lists four data points to check against the source papers; two of them could change a reported finding.

## Part 1. Results

### Study selection and characteristics

[The database searches identified [n] records. After removal of duplicates, [n] titles and abstracts were screened and [n] full-text articles were assessed for eligibility (Figure 1).] [n] studies met the inclusion criteria. Of these, 18 were RCTs contributing 19 randomised comparisons; the adult and adolescent cohorts of Kudva et al. (2021) were analysed separately. Non-randomised studies are reported separately below.

The 19 RCT comparisons were published between 2017 and 2025 (Table 1). Seven were conducted in the USA, five in Australia, two in New Zealand, and one each in Belgium, France, Germany, Poland and the UK. Eleven evaluated hybrid closed-loop (HCL) systems and eight evaluated continuous glucose monitoring (CGM). Twelve enrolled adults, five enrolled children or adolescents, and two enrolled participants across the age range. Follow-up ranged from 1 to 6 months (median 6 months). In total, 2,256 participants contributed data to at least one psychological outcome.

Diabetes distress was measured with the Problem Areas in Diabetes scale (PAID; eight comparisons), the PAID-Teen (one) or the Diabetes Distress Scale (DDS; seven). Fear of hypoglycaemia was measured with the Hypoglycaemia Fear Survey-II worry subscale (HFS-II W; seven), the full HFS-II (six) or the HFS (two).

Seven comparisons were judged to be at low risk of bias and twelve at moderate risk of bias [replace with the RoB 2 wording, e.g. "some concerns", and the main reason, e.g. "mainly because participants were not blinded to allocation for self-reported outcomes"].

Sixteen comparisons contributed to the diabetes-distress analysis, 15 to fear of hypoglycaemia, 11 to HbA1c and 9 to time in range (TIR).

**Table 1. Characteristics of the included randomised controlled trials**

| Study | Country | Device | Age group | FU (mo) | n | Distress | Fear | Bias risk |
|---|---|---|---|---|---|---|---|---|
| Abraham 2021 | Australia | HCL | Children | 6 | 111 | PAID | HFS-II W | Moderate |
| Abraham 2024 | Australia | HCL | Children | 6 | 42 | PAID | HFS-II | Moderate |
| Boucher 2020 | New Zealand | CGM | Children | 6 | 64 | — | HFS-II W | Moderate |
| Halliday 2024 | Australia | HCL | Adults | 6 | 107 | PAID | HFS-II W | Moderate |
| Heinemann 2018 | Germany | CGM | Adults | 6 | 141 | DDS | HFS-II | Moderate |
| Hohendorff 2025 | Poland | CGM | Adults | 1 | 23 | DDS | HFS-II W | Moderate |
| Hood 2021 | USA | HCL | Mixed | 5.5 | 112 | DDS | — | Moderate |
| Hood 2022 | USA | HCL | Children | 6 | 71 | PAID-T | HFS-II W | Moderate |
| Kudva 2021 (adults) | USA | HCL | Adults | 6 | 168 | DDS | HFS-II | Low |
| Kudva 2021 (adolescents) | USA | HCL | Adolescents | 6 | 47 | — | HFS-II | Moderate |
| McAuley 2020 | Australia | HCL | Adults | 6 | 120 | PAID | — | Low |
| McAuley 2022 | Australia | HCL | Adults | 4 | 60 | — | HFS-II W | Low |
| Messer 2023 | USA | CGM | Mixed | 6 | 139 | PAID | — | Low |
| Pratley 2020 | USA | CGM | Adults | 6 | 193 | DDS | HFS-II | Low |
| Reddy 2017 | UK | CGM | Adults | 2.5 | 40 | PAID | HFS-II | Moderate |
| Renard 2024 | France | HCL | Adults | 3 | 193 | DDS | — | Moderate |
| Sehgal 2023 | New Zealand | CGM | Adults | 1.8 | 104 | PAID | HFS | Low |
| Visser 2021 | Belgium | CGM | Adults | 6 | 246 | PAID | HFS-II W | Moderate |
| Weissberg-Benchell 2023 | USA | HCL | Adults | 3 | 275 | DDS | HFS | Low |

*FU (mo) = follow-up in months. Distress and Fear = the questionnaire used. n = the largest number of participants (intervention + control) analysed for a psychological outcome. HCL, hybrid closed loop; CGM, continuous glucose monitoring; PAID(-T), Problem Areas in Diabetes (Teen); DDS, Diabetes Distress Scale; HFS(-II), Hypoglycaemia Fear Survey(-II); W, worry subscale. [Consider adding a comparator column, e.g. usual care/self-monitoring vs another device.]*

### Diabetes distress (primary outcome)

Sixteen RCT comparisons (2,081 participants) contributed to the diabetes-distress analysis (Figure 2; Table 2). Compared with control conditions, diabetes technology was associated with a small reduction in diabetes distress (Hedges' g = −0.20, 95% CI −0.32 to −0.07; p = 0.003).

Heterogeneity was moderate (τ² = 0.031; I² = 48%; Q = 28.08, df = 15, p = 0.021). The 95% prediction interval (−0.60 to 0.21) included the possibility of no benefit in some settings.

Five comparisons showed a statistically significant reduction in distress (Halliday 2024, Heinemann 2018, McAuley 2020, Pratley 2020 and Weissberg-Benchell 2023). None showed a statistically significant increase.

**Table 2. Pooled results of randomised controlled trials**

| Outcome | k | n | Effect (95% CI) | p | τ² | I² (%) | 95% PI | KH p |
|---|---|---|---|---|---|---|---|---|
| Diabetes distress, Hedges' g | 16 | 2,081 | −0.20 (−0.32 to −0.07) | 0.003 | 0.031 | 48 | −0.60 to 0.21 | 0.007 |
| Fear of hypoglycaemia, Hedges' g | 15 | 1,624 | −0.25 (−0.42 to −0.07) | 0.006 | 0.071 | 63 | −0.85 to 0.36 | 0.024 |
| HbA1c, MD (mmol/mol) | 11 | 1,392 | −2.85 (−3.96 to −1.74) | <0.001 | 0.000 | 0 | −4.14 to −1.57 | <0.001 |
| Time in range, MD (percentage points) | 9 | 1,016 | 7.87 (4.30 to 11.43) | <0.001 | 19.43 | 72 | −3.41 to 19.14 | 0.003 |

*PI, prediction interval; KH, Knapp–Hartung. Random-effects (REML) estimates of the between-group difference in change from baseline. Negative g and negative HbA1c MD, and positive TIR MD, favour technology. MD, mean difference. HbA1c −2.85 mmol/mol ≈ −0.26 %. For HbA1c and TIR, n is taken from the psychological outcomes of the same trials.*

### Sensitivity analyses

The pooled effect on diabetes distress was robust across sensitivity analyses (Supplementary Table S1).

- **Knapp–Hartung adjustment:** the estimate remained statistically significant (95% CI −0.33 to −0.06; p = 0.007).
- **Assumed pre–post correlation:** varying it changed the magnitude of the effect but not its direction or statistical significance (r = 0.3: g = −0.17, 95% CI −0.28 to −0.06; r = 0.7: g = −0.24, −0.40 to −0.08; r = 0.8: g = −0.28, −0.48 to −0.09). Heterogeneity increased with higher assumed correlations (I² = 30% at r = 0.3 and 78% at r = 0.8).
- **Comparator:** excluding the two trials that compared two CGM modalities (Reddy 2017; Visser 2021) gave a similar estimate (g = −0.20, −0.35 to −0.06; k = 14).
- **Risk of bias:** restricted to comparisons at low risk of bias, the point estimate was similar but less precise, and the CI included zero (g = −0.22, −0.47 to 0.02; p = 0.076; k = 6).

**Supplementary Table S1. Sensitivity analyses**

| Analysis | k | Distress g (95% CI) | I² (%) | k | Fear g (95% CI) | I² (%) |
|---|---|---|---|---|---|---|
| Main analysis (r = 0.5) | 16 | −0.20 (−0.32 to −0.07) | 48 | 15 | −0.25 (−0.42 to −0.07) | 63 |
| Knapp–Hartung adjustment | 16 | −0.20 (−0.33 to −0.06) | 48 | 15 | −0.25 (−0.46 to −0.04) | 63 |
| Pre–post correlation r = 0.3 | 16 | −0.17 (−0.28 to −0.06) | 30 | 15 | −0.21 (−0.35 to −0.07) | 43 |
| Pre–post correlation r = 0.7 | 16 | −0.24 (−0.40 to −0.08) | 68 | 15 | −0.31 (−0.55 to −0.07) | 80 |
| Pre–post correlation r = 0.8 | 16 | −0.28 (−0.48 to −0.09) | 78 | 15 | −0.37 (−0.66 to −0.08) | 87 |
| Low risk of bias only | 6 | −0.22 (−0.47 to 0.02) | 71 | 5 | −0.27 (−0.52 to −0.03) | 57 |
| Excluding CGM-vs-CGM trials | 14 | −0.20 (−0.35 to −0.06) | 53 | 13 | −0.21 (−0.38 to −0.04) | 54 |
| Excluding Reddy 2017 (post hoc) | 15 | −0.19 (−0.33 to −0.06) | 51 | 14 | −0.21 (−0.36 to −0.05) | 51 |
| HFS-II worry subscale only | — | — | — | 7 | −0.17 (−0.40 to 0.06) | 49 |
| Leave-one-out (range) | 15 | −0.23 to −0.17 | 42–52 | 14 | −0.28 to −0.21 | 51–67 |

*The first k, g and I² columns refer to diabetes distress; the second set to fear of hypoglycaemia. Negative g = greater reduction with technology.*

### Subgroup analyses and meta-regression: diabetes distress

**Technology type.** There was no evidence that the effect on diabetes distress differed between HCL and CGM:
- HCL: g = −0.24, 95% CI −0.37 to −0.10; k = 9; I² = 22%.
- CGM: g = −0.14, −0.39 to 0.10; k = 7; I² = 67%.
- Test for subgroup differences: Q = 0.40, df = 1, p = 0.53. Meta-regression β = −0.08, 95% CI −0.34 to 0.19, p = 0.58 (Tables 3 and 4).

**Age group.** Effects differed by age group (Q = 8.99, df = 2, p = 0.011):
- Adults: distress was reduced (g = −0.28, −0.42 to −0.14; k = 11).
- Children and adolescents: smaller, non-significant effect (g = −0.12, −0.38 to 0.14; k = 3).
- Mixed-age samples: smaller, non-significant effect (g = 0.15, −0.10 to 0.39; k = 2).

This difference was driven by the two mixed-age trials (meta-regression vs adults: β = 0.43, 95% CI 0.11 to 0.75, p = 0.008; Knapp–Hartung p = 0.018). The difference between paediatric and adult trials was not statistically significant (β = 0.17, −0.15 to 0.48; p = 0.31).

**Follow-up and risk of bias.** There was no evidence of a difference by follow-up duration:
- 6 months or longer: g = −0.25, −0.40 to −0.11; k = 10.
- Less than 6 months: g = −0.08, −0.33 to 0.16; k = 6.
- Q = 1.32, df = 1, p = 0.25. Meta-regression per additional month of follow-up: β = −0.04, −0.12 to 0.04, p = 0.34.

There was also no evidence of a difference by risk of bias (Q = 0.12, df = 1, p = 0.73).

**Table 3. Subgroup analyses**

| Outcome | Subgroup | k | g (95% CI) | I² (%) | Test for subgroup differences |
|---|---|---|---|---|---|
| Diabetes distress | HCL | 9 | −0.24 (−0.37 to −0.10) | 22 | Q = 0.40, df = 1, p = 0.53 |
| | CGM | 7 | −0.14 (−0.39 to 0.10) | 67 | |
| | Adults | 11 | −0.28 (−0.42 to −0.14) | 41 | Q = 8.99, df = 2, p = 0.011 |
| | Children/adolescents | 3 | −0.12 (−0.38 to 0.14) | 0 | |
| | Mixed ages | 2 | 0.15 (−0.10 to 0.39) | 0 | |
| | Follow-up ≥ 6 months | 10 | −0.25 (−0.40 to −0.11) | 43 | Q = 1.32, df = 1, p = 0.25 |
| | Follow-up < 6 months | 6 | −0.08 (−0.33 to 0.16) | 54 | |
| | Low risk of bias | 6 | −0.22 (−0.47 to 0.02) | 71 | Q = 0.12, df = 1, p = 0.73 |
| | Moderate risk of bias | 10 | −0.17 (−0.31 to −0.03) | 22 | |
| Fear of hypoglycaemia | HCL | 8 | −0.17 (−0.44 to 0.09) | 66 | Q = 0.57, df = 1, p = 0.45 |
| | CGM | 7 | −0.32 (−0.58 to −0.06) | 67 | |
| | Adults | 10 | −0.36 (−0.56 to −0.16) | 63 | Q = 4.65, df = 1, p = 0.031 |
| | Children/adolescents | 5 | 0.02 (−0.26 to 0.29) | 31 | |
| | Follow-up ≥ 6 months | 10 | −0.15 (−0.32 to 0.02) | 47 | Q = 2.99, df = 1, p = 0.084 |
| | Follow-up < 6 months | 5 | −0.50 (−0.87 to −0.14) | 65 | |
| | Low risk of bias | 5 | −0.27 (−0.52 to −0.03) | 57 | Q = 0.05, df = 1, p = 0.83 |
| | Moderate risk of bias | 10 | −0.23 (−0.50 to 0.04) | 71 | |

*Random-effects (REML) estimates with between-study variance estimated separately within each subgroup. Negative g = greater reduction with technology.*

### Fear of hypoglycaemia

Fifteen comparisons (1,624 participants) contributed to the analysis of fear of hypoglycaemia (Figure 3). Diabetes technology was associated with a small reduction in fear of hypoglycaemia (g = −0.25, 95% CI −0.42 to −0.07; p = 0.006). Heterogeneity was substantial (τ² = 0.071; I² = 63%; Q = 35.68, df = 14, p = 0.001; 95% prediction interval −0.85 to 0.36).

The result was robust to:
- the Knapp–Hartung adjustment (95% CI −0.46 to −0.04; p = 0.024);
- the assumed pre–post correlation (r = 0.3: g = −0.21, −0.35 to −0.07; r = 0.7: g = −0.31, −0.55 to −0.07);
- restriction to trials at low risk of bias (g = −0.27, −0.52 to −0.03; k = 5), although not after Knapp–Hartung adjustment in this small subset (p = 0.091).

In the seven trials using the HFS-II worry subscale, the effect was smaller and not statistically significant (g = −0.17, −0.40 to 0.06).

The largest effect came from a small trial with a marked baseline imbalance in fear scores (Reddy 2017; g = −1.29). Excluding it post hoc reduced heterogeneity (I² = 51%) and gave g = −0.21 (−0.36 to −0.05).

**Technology type.** There was no evidence of a difference between CGM (g = −0.32, −0.58 to −0.06; k = 7) and HCL (g = −0.17, −0.44 to 0.09; k = 8; Q = 0.57, df = 1, p = 0.45).

**Age group.** Fear of hypoglycaemia was reduced in adult trials (g = −0.36, −0.56 to −0.16; k = 10) but not in paediatric trials (g = 0.02, −0.26 to 0.29; k = 5; Q = 4.65, df = 1, p = 0.031). In meta-regression this difference was not robust to the Knapp–Hartung adjustment (β = 0.38, 95% CI 0.02 to 0.74, p = 0.040; Knapp–Hartung p = 0.075).

**Follow-up.** Effects tended to be larger in trials with shorter follow-up:
- Less than 6 months: g = −0.50, −0.87 to −0.14; k = 5.
- 6 months or longer: g = −0.15, −0.32 to 0.02; k = 10.
- Q = 2.99, df = 1, p = 0.084. Meta-regression per additional month: β = 0.11, 0.02 to 0.20, p = 0.022; Knapp–Hartung p = 0.062.

This association was weaker after excluding Reddy 2017 (β = 0.08, p = 0.087).

### HbA1c and time in range

In the trials that also reported psychological outcomes:
- **HbA1c:** technology use was associated with lower HbA1c (MD −2.85 mmol/mol, 95% CI −3.96 to −1.74, equivalent to −0.26 %; p < 0.001; k = 11). There was no evidence of heterogeneity (I² = 0%; Q = 9.08, df = 10, p = 0.53).
- **Time in range:** technology use was associated with higher TIR (MD 7.9 percentage points, 95% CI 4.3 to 11.4, equivalent to about 1.9 hours per day; p < 0.001; k = 9). Heterogeneity was substantial (τ² = 19.4; I² = 72%; Q = 25.96, df = 8, p = 0.001; 95% prediction interval −3.4 to 19.1 percentage points).

Both results were robust to the Knapp–Hartung adjustment (HbA1c p < 0.001; TIR p = 0.003) and to leave-one-out analyses (Supplementary Figures S1–S2).

### Glycaemic improvement and diabetes-distress improvement

For these meta-regressions, effect sizes were sign-reversed so that positive values indicate a greater reduction in distress. Glycaemic moderators were coded so that positive values indicate greater improvement with technology than with control (Table 4; Figure 4).

**Time in range (nine RCTs).** There was no evidence of an association between the TIR treatment effect and the distress treatment effect (β = 0.014 per percentage point, 95% CI −0.022 to 0.051; p = 0.435; Knapp–Hartung p = 0.441; residual I² = 47%; R² = 0%). This corresponds to a 0.14 SD greater reduction in distress per 10 percentage points greater TIR improvement (95% CI −0.22 to 0.51).

**HbA1c (nine RCTs).** There was no evidence of an association between the HbA1c treatment effect and the distress treatment effect (β = 0.008 per mmol/mol, 95% CI −0.082 to 0.098; p = 0.862; Knapp–Hartung p = 0.865; residual I² = 52%; R² = 0%).

The two analyses included different, partially overlapping sets of trials (eight in common) and had limited statistical power. The confidence intervals were compatible with no association as well as with moderate positive associations.

**Table 4. Random-effects meta-regressions**

| Outcome | Moderator | k | β (95% CI) | p | Knapp–Hartung p | Residual I² (%) | R² (%) |
|---|---|---|---|---|---|---|---|
| Diabetes distress (g) | HCL vs CGM | 16 | −0.08 (−0.34 to 0.19) | 0.58 | 0.57 | 51 | 0 |
| Diabetes distress (g) | Children/adolescents vs adults | 16 | 0.17 (−0.15 to 0.48) | 0.31 | 0.32 | 28 | 58 |
| Diabetes distress (g) | Mixed ages vs adults | 16 | 0.43 (0.11 to 0.75) | 0.008 | 0.018 | 28 | 58 |
| Diabetes distress (g) | Follow-up (per month) | 16 | −0.04 (−0.12 to 0.04) | 0.34 | 0.33 | 49 | 0 |
| Fear of hypoglycaemia (g) | HCL vs CGM | 15 | 0.15 (−0.23 to 0.52) | 0.45 | 0.48 | 67 | 0 |
| Fear of hypoglycaemia (g) | Children/adolescents vs adults | 15 | 0.38 (0.02 to 0.74) | 0.040 | 0.075 | 57 | 24 |
| Fear of hypoglycaemia (g) | Follow-up (per month) | 15 | 0.11 (0.02 to 0.20) | 0.022 | 0.062 | 47 | 47 |
| Distress improvement (−g) | TIR improvement (per percentage point) | 9 | 0.014 (−0.022 to 0.051) | 0.435 | 0.441 | 47 | 0 |
| Distress improvement (−g) | HbA1c improvement (per mmol/mol) | 9 | 0.008 (−0.082 to 0.098) | 0.862 | 0.865 | 52 | 0 |

*First seven rows: β on the Hedges' g scale, so a positive β means a smaller reduction than in the reference category, or per additional month. The two age rows come from one model (omnibus χ² = 7.35, df = 2, p = 0.025; Knapp–Hartung p = 0.048). Last two rows: β on the sign-reversed scale, so a positive β means a greater reduction in distress per unit of greater glycaemic improvement.*

### Leave-one-out analyses and small-study effects

In leave-one-out analyses, no single trial changed the direction or statistical significance of any pooled estimate (Supplementary Figure S3):
- diabetes distress: g ranged from −0.23 to −0.17 (all p ≤ 0.010);
- fear of hypoglycaemia: g ranged from −0.28 to −0.21 (all p ≤ 0.020);
- HbA1c: MD ranged from −3.08 to −2.67 mmol/mol;
- TIR: MD ranged from 6.8 to 8.7 percentage points (all p < 0.001).

Funnel plots showed no clear asymmetry (Supplementary Figure S4). Egger's test found no evidence of small-study effects for diabetes distress (p = 0.35), fear of hypoglycaemia (p = 0.98) or HbA1c (p = 0.26). TIR was not assessed because fewer than 10 trials contributed.

### Non-randomised studies

[Report the single-arm pre–post results here, in a separate subsection with the same structure: characteristics, distress, fear of hypoglycaemia, glycaemic outcomes, sensitivity analyses. Describe them as within-group changes (e.g. "distress scores were lower at follow-up than at baseline"), and do not compare their magnitude with the RCT estimates.]

### Figure legends

- **Figure 1.** PRISMA 2020 flow diagram of study selection.
- **Figure 2.** Forest plot of randomised controlled trials: effect of diabetes technology on diabetes distress (Hedges' g; negative values favour technology). Random-effects (REML) model with 95% prediction interval.
- **Figure 3.** Forest plot of randomised controlled trials: effect of diabetes technology on fear of hypoglycaemia (Hedges' g; negative values favour technology).
- **Figure 4.** Random-effects meta-regression of the diabetes-distress treatment effect (sign-reversed Hedges' g; higher = greater reduction) on (A) the TIR treatment effect and (B) the HbA1c treatment effect. Bubble size is proportional to study weight. The shaded area is the 95% CI of the fitted line. Nine trials in each panel; eight in common.
- **Supplementary Figures S1–S2.** Forest plots for HbA1c and TIR.
- **Supplementary Figure S3.** Leave-one-out analyses.
- **Supplementary Figure S4.** Funnel plots for diabetes distress, fear of hypoglycaemia and HbA1c.

## Part 2. Discussion structure

Each paragraph below gives its purpose, the points to make, a suggested opening sentence and what to avoid. Tags show the basis for each point:
- **[Data]** is directly supported by your results.
- **[Interpretation]** is a reasonable reading of the results.
- **[Literature]** needs a supporting citation.

#### Paragraph 1: Principal findings

- **Purpose:** state the main answers in four or five sentences, with no new numbers beyond the headline estimates.
- **Points:**
  - [Data] Small reductions in diabetes distress (g −0.20) and fear of hypoglycaemia (g −0.25) with technology in RCTs.
  - [Data] Improvements in HbA1c and TIR in the same trials.
  - [Data] No evidence that trials with larger glycaemic benefits had larger distress benefits.
  - [Data] Benefits varied across trials.
- **Opening sentence:** "In this meta-analysis of 19 randomised comparisons, diabetes technologies were associated with small reductions in diabetes distress and fear of hypoglycaemia, alongside improvements in HbA1c and time in range."
- **Avoid:** the words "effective" or "improves wellbeing" without qualification.

#### Paragraph 2: Diabetes distress: size and clinical meaning

- **Points:**
  - [Data] The effect is small but robust to Knapp–Hartung, the assumed correlation and leave-one-out.
  - [Data] The prediction interval includes no benefit.
  - [Interpretation] g = −0.20 corresponds to roughly 4 points on the 0–100 PAID scale (using the median baseline SD of the included PAID trials, about 19).
  - [Literature] Compare with the minimal important difference for the PAID and DDS, and with previous meta-analyses of technology and patient-reported outcomes.
- **Opening sentence:** "The reduction in diabetes distress was modest in size but consistent across sensitivity analyses."
- **Avoid:** calling it clinically meaningful unless a published minimal important difference supports it.

#### Paragraph 3: Fear of hypoglycaemia

- **Points:**
  - [Data] Small reduction with substantial heterogeneity; smaller and non-significant for the HFS-II worry subscale alone.
  - [Data] Reddy 2017 is influential.
  - [Interpretation] Alerts may reassure some users and add to the burden for others.
  - [Literature] Alarm fatigue; the worry versus behaviour constructs of the HFS.
- **Opening sentence:** "Technology was also associated with less fear of hypoglycaemia, although effects varied more between trials than for distress."

#### Paragraph 4: Do psychological benefits follow glycaemic benefits?

- **Points:**
  - [Data] On average, psychological and glycaemic outcomes both improved.
  - [Data] Between trials, there was no evidence of an association; with nine trials the analysis was underpowered.
  - [Interpretation] Psychological benefits may arise partly through routes other than glucose, such as reduced self-management burden, reassurance or better sleep.
  - [Literature] Within-trial mediation studies; evidence that HbA1c and distress correlate only modestly.
  - Individual participant data would be needed to test whether individuals whose glucose improves feel better.
- **Opening sentence:** "Although technology improved both glycaemic and psychological outcomes on average, trials with larger glycaemic benefits did not clearly show larger reductions in distress."
- **Avoid:** saying "psychological benefit is independent of glycaemic benefit", or drawing any individual-level or causal conclusion from the meta-regression.

#### Paragraph 5: Who benefits most? Technology type, age and follow-up

- **Points:**
  - [Data] No difference between HCL and CGM for either outcome.
  - [Data] Clearer benefits in adult trials. The paediatric–adult difference was not significant for distress, and for fear of hypoglycaemia it was not robust to Knapp–Hartung.
  - [Data] The distress difference by age was driven by two mixed-age trials.
  - [Data] Fear of hypoglycaemia effects tended to be larger with shorter follow-up, largely because of Reddy 2017.
  - [Interpretation] Possible reasons for smaller paediatric effects: parental involvement, developmental factors, different instruments and few trials.
  - [Literature] Paediatric technology burden; parental distress.
- **Opening sentence:** "We found no evidence that the psychological effects differed between closed-loop systems and CGM."
- **Avoid:** "works in adults but not children"; any ranking of technologies.

#### Paragraph 6: Heterogeneity, risk of bias and measurement

- **Points:**
  - [Data] I² was 48% for distress and 63% for fear of hypoglycaemia. Results were similar in low-risk-of-bias trials but less precise.
  - [Interpretation] Heterogeneity is likely to reflect different comparators (usual care vs another device), instruments, baseline distress and trial populations.
  - [Interpretation] Participants in open-label trials know which treatment they received, so self-reported outcomes may reflect expectations.
- **Opening sentence:** "The effects varied between trials, which is likely to reflect differences in populations, comparators and outcome measures."

#### Paragraph 7: RCT and non-randomised evidence

- **Points:** [Data] Compare direction and consistency only. [Interpretation] Pre–post effects also include regression to the mean, time trends and expectation effects, so their magnitudes are not comparable with RCT estimates.
- **Opening sentence:** "Non-randomised studies showed [consistent / inconsistent] changes over time, but these estimates cannot be compared directly with the randomised treatment effects."

#### Paragraph 8: Strengths and limitations

- **Strengths:**
  - RCTs analysed separately from non-randomised studies.
  - A consistent change-score method.
  - REML estimation with Knapp–Hartung sensitivity analyses.
  - Prediction intervals.
  - A formal meta-regression of glycaemic versus psychological effects.
  - Leave-one-out and correlation sensitivity analyses.
- **Limitations:**
  - Few trials for subgroups and meta-regression.
  - An imputed pre–post correlation.
  - Short follow-up (at most 6 months).
  - Unblinded, self-reported outcomes.
  - Mixed instruments and comparators.
  - Study-level (ecological) meta-regression.
  - Glycaemic data available for only a subset of trials.
  - Multiple subgroup tests.

#### Paragraph 9: Implications for practice, technology design and psychological support

- **Points:**
  - [Interpretation] Clinicians can expect modest psychological benefits on average. Technology alone is unlikely to resolve high distress, so screening and psychological support remain necessary.
  - [Literature] Guideline recommendations on routine screening for diabetes distress.
  - [Interpretation] Technology design should aim to reduce burden, for example through alarm customisation and fewer user tasks. Future device trials should include patient-reported outcomes as primary outcomes.

#### Paragraph 10: Future research

- **Points:**
  - Trials powered for psychological outcomes, with follow-up beyond 6 months.
  - More paediatric trials, including parent-reported outcomes analysed separately.
  - Individual participant data meta-analysis of the link between glycaemic and psychological change.
  - Time below range and hypoglycaemia as moderators.
  - Standardised patient-reported outcome measures.
  - Trials combining technology with psychological support.

#### Paragraph 11: Conclusion

- **Opening sentence:** "Diabetes technologies were associated with small average reductions in diabetes distress and fear of hypoglycaemia in randomised trials; these benefits varied between settings and were not clearly linked to the size of glycaemic improvement."

## Part 3. Plain-language summary of the RCT results

**Why we did this study.** Continuous glucose monitors (CGM) and "hybrid closed-loop" systems, which adjust insulin automatically, are known to help people with type 1 diabetes manage their blood glucose. We wanted to know whether these technologies also change how people feel about living with diabetes. We looked at two things:
- **diabetes distress:** the worry, frustration and burden of managing diabetes day to day;
- **fear of hypoglycaemia:** fear of low blood glucose.

**What we did.** We combined the results of 19 randomised comparisons from 18 trials, involving about 2,250 children, teenagers and adults. In each trial, chance decided who received the technology and who continued with usual care or a different device. This is the fairest way to compare treatments.

**What we found.**

- **Diabetes distress:** people using the technology reported slightly less diabetes distress than people who did not. On average the difference was small, about 4 points on a 100-point questionnaire. We are fairly confident this average benefit is real, but it varied between trials: some showed clear benefits and others showed none.
- **Fear of low blood glucose:** people using the technology reported slightly less fear of hypoglycaemia. Again the benefit was small and varied between trials.
- **Blood glucose:** in the same trials, the technology lowered HbA1c by about 3 mmol/mol (about 0.3 %). It also gave people about 2 extra hours a day with glucose in the target range.
- **Are glucose and wellbeing linked?** Trials in which glucose improved most did not clearly show the biggest improvements in distress. But only nine trials could be used to answer this, so we cannot yet tell whether the two go together.
- **Who benefits most?** Benefits were clearest in trials of adults. Trials in children and teenagers showed smaller effects, but there were few of them, so we cannot be sure the difference is real. We found no clear difference between closed-loop systems and CGM.

**What this means.** Diabetes technology seems to help people feel a little less burdened by their diabetes and a little less afraid of low blood glucose, as well as improving their glucose levels. The benefit for wellbeing is modest. Technology on its own is therefore unlikely to be enough for people who are struggling emotionally, and psychological support should still be offered where needed.

**What we still don't know.** Most trials lasted six months or less, so we don't know whether the benefits last. People in these trials knew whether they had the technology, which may have influenced how they rated their feelings. We also need larger studies in children and teenagers, and studies that follow individual people to see whether those whose glucose improves most also feel better.

## Part 4. Notes for the author (not for the manuscript)

1. **Verify with Stata.** Run `rct_results_verification.do`. The distress results and glycaemic meta-regressions already match your log. Check every other number, especially the Egger p-values: I used the traditional Egger test, and Stata's `meta bias, egger` default may differ slightly.
2. **Messer 2023: distress SDs look like standard errors.** They are 2.4–2.8 on the 0–100 PAID scale with about 70 per arm; typical SDs are about 19. If they are SEs, the trial's g changes from +0.15 to +0.02 and the pooled estimate becomes −0.21 (−0.33 to −0.09). The age-group difference in distress then weakens (subgroup p = 0.043; meta-regression p = 0.073, Knapp–Hartung p = 0.10). Check the paper, and update Part 1 if needed.
3. **Pratley 2020: fear-of-hypoglycaemia data** show 2.3 (SD 2.2) in all four cells, which forces g = 0. This looks like a copy or placeholder error. Excluding the trial gives g = −0.27 (−0.46 to −0.08).
4. **Reddy 2017: fear-of-hypoglycaemia baseline** is 1.8 in the intervention arm versus 0.5 in the control arm. Confirm this against the paper: the trial drives the follow-up association for fear of hypoglycaemia and a large share of its heterogeneity.
5. **Empty rows.** The CSV has 9 empty rows (Stata reported "28 obs"). Add `drop if missing(author_year)` after the import. There are 19 RCT comparisons, not 28.
6. **Glycaemic sample sizes.** The dataset has no n for HbA1c or TIR, so I used the distress n (or the fear-of-hypoglycaemia n). Use the trial-reported glycaemic n if it differs. McAuley 2022 reports TIR at follow-up only and so is not in the TIR analysis.
7. **Check against your extraction sheet:**
   - that Reddy 2017 and Visser 2021 compared two CGM modalities (used in the sensitivity analysis);
   - whether McAuley 2022 was a crossover trial (if so, check how it was analysed);
   - that Kudva 2021 adults and adolescents are separate cohorts with no shared control group.
8. **Risk-of-bias wording.** RoB 2 uses "low / some concerns / high". Replace "moderate" if you used RoB 2.
9. **Pre-specification.** Label each subgroup and sensitivity analysis as pre-specified (PROSPERO) or post hoc. The Reddy 2017 exclusion and the HFS-II worry-only analysis are post hoc.
10. **Where the "4 points on PAID" figure comes from.** It is g × the median baseline SD of the PAID trials (0.20 × 18.9 ≈ 3.8), excluding Messer 2023. This works because, with r = 0.5 and similar SDs, the SD of change is about the same as the SD of the raw scores.
