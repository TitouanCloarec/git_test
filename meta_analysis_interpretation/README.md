# Meta-analysis interpretation: diabetes technologies and psychological outcomes (T1D)

| File | Purpose |
|---|---|
| `rct_results_section.docx` / `.md` | Paper-ready RCT Results section with tables, Discussion structure, one-page plain-language summary, and notes for the author |
| `interpretation_guide.docx` / `.md` | Interpretation guide for the RCT distress meta-analysis and the TIR/HbA1c meta-regressions, with Results/Discussion guidance and a statistician checklist |
| `rct_analysis.py` | Full RCT analysis from `data/Meta_Analysisv7.csv` (distress, fear of hypoglycaemia, HbA1c, TIR, subgroups, meta-regressions, sensitivity analyses, leave-one-out, Egger) |
| `rct_analysis_output.txt` | Output of `rct_analysis.py` |
| `rct_results_verification.do` | Stata do-file that should reproduce every number in the Results section (not run here: no Stata available) |
| `verify_metareg.py` | Independent re-implementation of the REML models; reproduces the Stata log from the checking tables |
| `verify_metareg_output.txt` | Output of `verify_metareg.py` |
| `data/` | Dataset, Stata log and checking tables as supplied |

Run the Python scripts with `python3 <script>` (requires numpy and scipy).
The diabetes-distress results reproduce the Stata log exactly. All other numbers use the same methods and should be confirmed in Stata before submission.
