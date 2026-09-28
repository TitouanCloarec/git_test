* =========================================================
* RCT results: verification do-file
* Reproduces every number in rct_results_section.docx so it
* can be checked against Stata before submission.
* Written to match your existing code (Stata 17+ `meta` suite).
* NOT RUN HERE (no Stata available): check syntax on first run.
* =========================================================

global rctfile "/Users/titouancloarec/Desktop/Meta_Analysisv7.csv"
cd "/Users/titouancloarec/Desktop/RCT_meta_analysis_results"   // keep RCT outputs separate
log using "rct_results_verification.log", replace text

* ---------------------------------------------------------
* 0. Import and remove the 9 empty rows at the end of the CSV
* ---------------------------------------------------------
import delimited "$rctfile", numericcols(34 38) clear
drop if missing(author_year)
count                                   // expect 19 RCTs

gen byte hcl      = intervention_type == "HCL"
gen byte paed     = inlist(age_group, "Children", "Teens")
gen byte mixedage = age_group == "Mixed"
gen str22 agecat  = cond(age_group=="Adults", "Adults", cond(paed, "Children/adolescents", "Mixed ages"))
gen str20 fucat   = cond(followup_months >= 6, "6 months or longer", "Less than 6 months")

* ---------------------------------------------------------
* Program: change-score SDs for any outcome and correlation r
* ---------------------------------------------------------
capture program drop mkchange
program define mkchange
    args out r
    capture drop ch_t ch_c sdch_t sdch_c
    gen ch_t   = mean_t_fu_`out' - mean_t_bl_`out'
    gen ch_c   = mean_c_fu_`out' - mean_c_bl_`out'
    gen sdch_t = sqrt(sd_t_bl_`out'^2 + sd_t_fu_`out'^2 - 2*`r'*sd_t_bl_`out'*sd_t_fu_`out')
    gen sdch_c = sqrt(sd_c_bl_`out'^2 + sd_c_fu_`out'^2 - 2*`r'*sd_c_bl_`out'*sd_c_fu_`out')
end

* =========================================================
* 1. DIABETES DISTRESS (primary), r = 0.50
* =========================================================
preserve
drop if missing(n_t_dd, n_c_dd, mean_t_bl_dd, sd_t_bl_dd, mean_t_fu_dd, sd_t_fu_dd, mean_c_bl_dd, sd_c_bl_dd, mean_c_fu_dd, sd_c_fu_dd)
mkchange dd 0.50
meta esize n_t_dd ch_t sdch_t n_c_dd ch_c sdch_c, esize(hedgesg) studylabel(author_year)
meta summarize, random(reml) predinterval
meta summarize, random(reml) se(khartung)
meta summarize, random(reml) se(khartung, truncated)
meta summarize, random(reml) leaveoneout
meta forestplot, random(reml) predinterval
graph export "forest_distress_rct.png", replace width(3000)

* Subgroups (separate tau2 within each subgroup: Stata default)
meta summarize, random(reml) subgroup(intervention_type)
meta summarize, random(reml) subgroup(agecat)
meta summarize, random(reml) subgroup(fucat)
meta summarize, random(reml) subgroup(bias)

* Meta-regression (Wald, then Knapp-Hartung)
meta regress i.hcl, random(reml)
meta regress i.hcl, random(reml) se(khartung)
meta regress i.paed i.mixedage, random(reml)
meta regress i.paed i.mixedage, random(reml) se(khartung)
meta regress followup_months, random(reml)
meta regress followup_months, random(reml) se(khartung)

* Small-study effects
meta funnelplot
graph export "funnel_distress_rct.png", replace width(3000)
meta bias, egger traditional
meta bias, egger

* Sensitivity: risk of bias, CGM-vs-CGM comparisons
meta summarize if bias == "Low", random(reml)
meta summarize if !inlist(author_year, "Visser,2021", "Reddy,2017"), random(reml)
restore

* Sensitivity: pre-post correlation
foreach r in 0.30 0.70 0.80 {
    preserve
    drop if missing(n_t_dd, n_c_dd, mean_t_bl_dd, sd_t_bl_dd, mean_t_fu_dd, sd_t_fu_dd, mean_c_bl_dd, sd_c_bl_dd, mean_c_fu_dd, sd_c_fu_dd)
    mkchange dd `r'
    meta esize n_t_dd ch_t sdch_t n_c_dd ch_c sdch_c, esize(hedgesg) studylabel(author_year)
    display "DISTRESS SENSITIVITY: r = `r'"
    meta summarize, random(reml)
    restore
}

* =========================================================
* 2. FEAR OF HYPOGLYCAEMIA, r = 0.50
* =========================================================
preserve
drop if missing(n_t_foh, n_c_foh, mean_t_bl_foh, sd_t_bl_foh, mean_t_fu_foh, sd_t_fu_foh, mean_c_bl_foh, sd_c_bl_foh, mean_c_fu_foh, sd_c_fu_foh)
mkchange foh 0.50
meta esize n_t_foh ch_t sdch_t n_c_foh ch_c sdch_c, esize(hedgesg) studylabel(author_year)
meta summarize, random(reml) predinterval
meta summarize, random(reml) se(khartung)
meta summarize, random(reml) leaveoneout
meta forestplot, random(reml) predinterval
graph export "forest_foh_rct.png", replace width(3000)
meta summarize, random(reml) subgroup(intervention_type)
meta summarize, random(reml) subgroup(agecat)
meta summarize, random(reml) subgroup(fucat)
meta regress i.hcl, random(reml) se(khartung)
meta regress i.paed, random(reml) se(khartung)
meta regress followup_months, random(reml) se(khartung)
meta bias, egger traditional
meta summarize if author_year != "Pratley,2020", random(reml)
meta summarize if foh_tool == "HFS-II W", random(reml)
restore

* =========================================================
* 3. HbA1c (mmol/mol) and 4. TIR (percentage points): mean difference in change
*    Group sizes: distress n, otherwise fear-of-hypoglycaemia n
* =========================================================
gen n_t_gly = cond(!missing(n_t_dd), n_t_dd, n_t_foh)
gen n_c_gly = cond(!missing(n_c_dd), n_c_dd, n_c_foh)

preserve
drop if missing(hba1c_bl_t, sd_hba1c_bl_t, hba1c_fu_t, sd_hba1c_fu_t, hba1c_bl_c, sd_hba1c_bl_c, hba1c_fu_c, sd_hba1c_fu_c)
gen ch_t   = hba1c_fu_t - hba1c_bl_t
gen ch_c   = hba1c_fu_c - hba1c_bl_c
gen sdch_t = sqrt(sd_hba1c_bl_t^2 + sd_hba1c_fu_t^2 - sd_hba1c_bl_t*sd_hba1c_fu_t)
gen sdch_c = sqrt(sd_hba1c_bl_c^2 + sd_hba1c_fu_c^2 - sd_hba1c_bl_c*sd_hba1c_fu_c)
meta esize n_t_gly ch_t sdch_t n_c_gly ch_c sdch_c, esize(mdiff) studylabel(author_year)
meta summarize, random(reml) predinterval
meta summarize, random(reml) se(khartung)
meta summarize, random(reml) leaveoneout
meta bias, egger traditional
restore

preserve
drop if missing(tir_bl_t, sd_tir_bl_t, tir_fu_t, sd_tir_fu_t, tir_bl_c, sd_tir_bl_c, tir_fu_c, sd_tir_fu_c)
gen ch_t   = tir_fu_t - tir_bl_t
gen ch_c   = tir_fu_c - tir_bl_c
gen sdch_t = sqrt(sd_tir_bl_t^2 + sd_tir_fu_t^2 - sd_tir_bl_t*sd_tir_fu_t)
gen sdch_c = sqrt(sd_tir_bl_c^2 + sd_tir_fu_c^2 - sd_tir_bl_c*sd_tir_fu_c)
meta esize n_t_gly ch_t sdch_t n_c_gly ch_c sdch_c, esize(mdiff) studylabel(author_year)
meta summarize, random(reml) predinterval
meta summarize, random(reml) se(khartung)
meta summarize, random(reml) leaveoneout
restore

log close
