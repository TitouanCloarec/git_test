# Meta-analysis interpretation: diabetes technologies and psychological outcomes (T1D)

| File | Purpose |
|---|---|
| `interpretation_guide.md` | Full interpretation of the RCT diabetes-distress meta-analysis and the TIR/HbA1c meta-regressions; Results and Discussion structure; summaries; statistician checklist |
| `verify_metareg.py` | Independent Python re-implementation (REML, Knapp–Hartung, R², prediction interval, Q-profile CI, leave-one-out, Egger) from the checking tables |
| `verify_metareg_output.txt` | Output of the script |
| `data/` | Stata log and checking tables exactly as exported |

Run with `python3 verify_metareg.py` (requires numpy and scipy).
The script reproduces every number in the Stata log. Any statistic it adds (marked † in the guide) should be re-run in Stata before it is reported.
