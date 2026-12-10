# Opens the report in Word, fills in the table of contents (headings and page numbers) and saves it.
# Run after node build_report.js:   powershell -ExecutionPolicy Bypass -File update_toc.ps1
$file = Join-Path $PSScriptRoot "Group 6 SEFS Report v1.docx"
$w = New-Object -ComObject Word.Application
$w.Visible = $false
$d = $w.Documents.Open($file)
foreach ($t in $d.TablesOfContents) { $t.Update() }
"pages: " + $d.ComputeStatistics(2)
$d.Save()
$d.Close()
try { $w.Quit() } catch {}
