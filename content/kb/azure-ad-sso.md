---
title: Azure AD single sign-on
category: Account access
---

# Azure AD single sign-on

Clinics on Azure AD do not use a VitaLink password. The portal redirects to their tenant and back. A redirect loop, an immediate bounce to the login page, or an error that names the tenant is an SSO problem.

## Redirect loop

1. Ask whether it fails for one person or the whole site. One person is usually provisioning. The whole site is the tenant.
2. Confirm the email domain on the account matches the domain we have for that tenant. A user invited as a guest in their own Azure AD will loop.
3. Have them try a private window once, to rule out a stale cookie. If the private window also loops, stop retrying and escalate with the time and the tenant id shown on the error.

## VPN from home

The clinic portal is not on the hospital network. Staff open it on the internet and sign in with SSO. A home VPN that intercepts DNS will stall the redirect and look like "the portal is down".

Ask them to bypass the VPN for the portal hostname and try again. If it then works, their network team owns the split tunnel. We do not put the portal inside their VPN.

## What to collect for L2

Tenant id, one affected email, whether password login ever existed for this site (it should not, once SSO is on), and a timestamp. Screenshots of the loop help. A twenty-second video of clicking Login helps more.
