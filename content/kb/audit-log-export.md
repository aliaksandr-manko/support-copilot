---
title: Audit log export for a survey
category: Compliance and audit
---

# Audit log export for a survey

The audit log is the record a surveyor asks for. It shows who viewed a patient, who changed an alarm threshold, who exported data, and who deactivated a user. It is not the vitals CSV.

## Pull it without timing out

1. Portal, **Compliance**, Audit log.
2. A range over 30 days often times out, especially the week after a go-live. Pull seven days at a time and zip the files for the surveyor.
3. Filter to the site they named. A health-system file is larger and slower.
4. If a seven-day file also fails, escalate with the site, the range, and the time you tried. Do not keep clicking Export. You will queue the same job.

## The compliance widget is blank

The widget on the portal home reads the same pipeline as the export. If the widget has been blank since the weekend, run a one-day export. A successful one-day file means the widget is stale and L2 should refresh it. A failed one-day file means the pipeline is the problem. Either way, do not tell the surveyor the widget is the official record. The export is.

## What belongs in the ticket

Who asked (compliance officer, not "the hospital"), the survey date, and whether they need thresholds, access, or both. A survey tomorrow is urgent. A survey next quarter is not, even if the email sounds like it.
