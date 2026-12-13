---
title: Epic FHIR and ADT feed
category: EHR integration
---

# Epic FHIR and ADT feed

VitaLink creates and updates patients from the Epic ADT feed. A FHIR subscription carries the same events for sites that have moved off classic HL7. If admissions are not creating patients, or a discharge in Epic leaves the patient active on our board, start here.

## What we expect

- A01 admit creates the patient and places them on the unit.
- A02 transfer moves the room. It does not create a second chart.
- A03 discharge sets the patient inactive. The band should be free to assign. If Epic shows discharged and VitaLink still shows active, the A03 did not land.
- A08 updates demographics. A changed MRN in an A08 is a registration problem. We do not silently merge on an A08.

## When the feed is quiet

1. Note the MRN, the Epic encounter, and the time the clerk admitted them.
2. In the portal, open **Interface**, Epic, and look for that MRN in the last two hours.
3. No row at all: the message never reached us. That is the interface engine or the Epic bridge, and it is an L2 escalation with the control id if the site has it.
4. A row in error: read the reject reason. A Z-segment the engine does not know is a mapping change, not a reboot. Escalate with the raw reject text. Do not ask the floor to re-admit the patient five times.

## Duplicates

A duplicate patient usually means a manual admit on top of an ADT that arrived late, or the same MRN sent with two different name spellings. Do not delete either chart from the iPad. Escalation merges them. Merging is not an L1 button.
