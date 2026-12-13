---
title: VitaLink Clinic crashes and session expiry
category: Mobile app
---

# VitaLink Clinic crashes and session expiry

VitaLink Clinic is the iPad app used on rounds. The portal is the browser. Do not mix the two up in the ticket. A crash on the patient list is an app defect. A redirect loop is SSO.

## Crash on the patient list

This shows up after an iPadOS update more often than after one of our releases.

1. Note the iPadOS version and the Clinic build from **Settings** inside the app, if it stays open long enough. The build is also on the portal under the device.
2. Force-close the app and reopen it once. If it crashes on the same list, the workaround is to open a single unit from the unit picker instead of "All units". That list is smaller and avoids the crash path.
3. If every iPad on the cart does it, say so. One iPad points at that device. The whole cart points at the build.
4. Do not delete and reinstall on every iPad while they are rounding. One device is the test.

## Session expired every few minutes

A session lasts twelve hours on a cart iPad that stays on the clinic network. A session that dies every few minutes is usually the iPad sleeping and dropping the network, or a clock that is wrong by more than five minutes.

Check the iPad date and time is set automatically. Then check that Low Power Mode is off for cart devices. If both are already right, collect one iPad serial and the time of the last "session expired" and escalate. Ask the floor to keep one iPad on the portal in a browser so rounding does not stop.
