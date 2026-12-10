# Reports

| File | What it is |
|---|---|
| `Group 6 SEFS Report v1.docx` | Master's project report (IEEE style, about 28 pages): introduction, related work, methodology, system design and implementation, results, discussion and limitations, conclusion, references, appendices |
| `build_report.js` | Generates the report. Edit this, not the .docx |
| `figures/` | Figures used in the report (diagrams exported from the slide deck; charts drawn from `analysis/`) |

Rebuild from this folder:

```
npm install        # first time only
node build_report.js
```

Bump the version in `OUT` (for example `v2`) when reissuing, so earlier versions are kept.
Citations are written as `[@key]` in the script and numbered automatically in order of first use.
