# Reports

| File | What it is |
|---|---|
| `Group 6 SEFS Report v2.docx` | **Current report** (IEEE style, decimal section numbering, 29 pages): introduction, related work, methodology, system design and implementation, results, discussion and limitations, conclusion, references, appendices |
| `Group 6 SEFS Report v1.docx` | Earlier version (Roman-numeral sections, slide screenshots as figures) |
| `build_report.js` | Generates the report. Edit this, not the .docx |
| `diagrams.py` | Draws the system-design diagrams (`figures/d_*.png`) with matplotlib: `python diagrams.py` |
| `figures/` | `d_*.png` system diagrams; `chart_*.png` result charts drawn from `analysis/` |

Rebuild from this folder:

```
npm install        # first time only
node build_report.js
```

Bump the version in `OUT` (for example `v3`) when reissuing, so earlier versions are kept.
Citations are written as `[@key]` in the script and numbered automatically in order of first use.
