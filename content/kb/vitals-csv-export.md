---
title: Vitals CSV export and printed summaries
category: Data and reports
---

# Vitals CSV export and printed summaries

Managers pull a CSV from the portal when they have a QA meeting or a paper chart to file. The iPad does not export.

## Run the export

1. Portal, **Reports**, Vitals export.
2. Pick one site. A multi-site file is a different report and it times out more often.
3. Pick the date range in the site timezone. A range that starts at midnight UTC will look like it is missing the evening shift.
4. Download the CSV. Columns include time, MRN, heart rate, SpO2, systolic, and diastolic. Each vital is its own column.

## A missing diastolic column

An empty diastolic cell means no blood pressure was captured on that row. It does not mean the file was cut off. Heart rate and SpO2 can be present while diastolic is blank if the band recorded a pulse and nobody took a pressure.

If the column header itself is absent, note the export time and the site. That is a defect, not a workflow, and it should be escalated with the file attached.

## Print a patient summary

Open the patient, **Summary**, **Print**. The summary is a one-page view for the paper chart: name, MRN, last vitals, and active alarms. It is not the full CSV. If they need the month, they need the export, not the print button.
