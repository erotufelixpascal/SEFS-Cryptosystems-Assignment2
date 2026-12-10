# Reports

There is **one report**, regenerated in place (no version copies; earlier states are in the Git history).

| File | What it is |
|---|---|
| `Group 6 SEFS Report v1.docx` | The project report (IEEE style, decimal section numbering, table of contents, about 32 pages): introduction, related work, methodology, system design and implementation, results, discussion and limitations, conclusion, references, appendices |
| `build_report.js` | Generates the report. Make lasting changes here: edits made only in Word are lost on the next rebuild |
| `update_toc.ps1` | Opens the report in Word, fills in the table of contents page numbers and saves it |
| `diagrams.py` | Draws the system-design diagrams (`figures/d_*.png`) with matplotlib |
| `figures/` | `d_*.png` system diagrams; `chart_*.png` result charts drawn from `analysis/` |

Rebuild from this folder:

```
npm install                                         # first time only
python diagrams.py                                  # only if a diagram changed
node build_report.js
powershell -ExecutionPolicy Bypass -File update_toc.ps1
```

Citations are written as `[@key]` in the script and numbered automatically in order of first use.
