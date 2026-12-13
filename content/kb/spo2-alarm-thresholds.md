---
title: SpO2 and heart rate alarm thresholds
category: Alarms and thresholds
---

# SpO2 and heart rate alarm thresholds

Limits live on the unit, not on the individual VitaBand. Two patients on the same unit share the SpO2 low limit and the heart rate limits unless a clinician sets a patient override.

## Change a limit

1. Portal, site, unit, **Alarm limits**.
2. SpO2 low is a percentage. A common ward value is 90. A recovery unit is often higher. If the floor says "it fires all night at 92", they are asking to move the limit, not to swap the band.
3. Heart rate high and low are beats per minute. Write down the old value in the ticket before you save the new one.
4. Saving writes an audit event. That is intentional.

## If an alarm did not fire

1. Confirm the band was assigned to that patient at the time of the event. An unassigned band does not alarm a chart.
2. Open the limit that was in force. A heart rate low of 40 will not fire for a rate of 48.
3. Check night mode. Night mode can quiet a non-actionable warning. It must not swallow a heart rate limit breach. If the limit was right and the alarm still did not fire, escalate. Treat that as patient safety, not as a preference.

## Acknowledge an alarm

In VitaLink Clinic, open the alarm and choose Acknowledge. It clears that alarm for the unit and writes an audit event. Acknowledging does not change a threshold. If the button is missing, the account is missing the nurse role, which is a provisioning task rather than an alarm defect.

## Do not freelance the number

Support does not pick the clinical limit. We set the value the charge nurse or the medical lead gives us, and we repeat that value back in the reply.
