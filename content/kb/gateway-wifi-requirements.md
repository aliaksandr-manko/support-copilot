---
title: Clinic gateway Wi-Fi requirements
category: Device connectivity
---

# Clinic gateway Wi-Fi requirements

The Clinic Gateway joins the clinic Wi-Fi and carries VitaBand readings to VitaLink. If the SSID changed, the password rotated, or the gateway never comes back after a network cutover, use this article.

## What the gateway needs

- A 2.4 GHz SSID. The gateway does not join 5 GHz-only networks.
- DHCP. A static IP is possible, but it is a change window, not a hallway fix.
- Outbound TCP 443 to the VitaLink cloud. Inbound ports are not required.
- A signal that reaches the rooms, not just the nurses' station. A gateway in a metal cabinet will look online and still miss the far rooms.

## After an SSID change

1. From the portal, open the site and confirm the gateway is offline rather than the bands.
2. Hold the gateway reset pin for three seconds. It opens a setup hotspot for ten minutes, named `VL-GW-` plus the last four of the serial.
3. Join that hotspot from a laptop, set the new SSID and passphrase, and save. The gateway reboots onto the clinic Wi-Fi.
4. Wait five minutes and confirm **last seen** on two bands in different rooms.

## When it is not the Wi-Fi

A green LED means the gateway has power and a link. It does not mean every band is in range. If the LED is green and you still have no readings, go to the offline checklist and check assignment and distance before you rebuild the Wi-Fi profile.
