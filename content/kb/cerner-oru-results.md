---
title: Cerner ORU results feed
category: EHR integration
---

# Cerner ORU results feed

Sites on Cerner receive vitals as ORU results. VitaLink is the sender. If the chart in Cerner is hours behind the VitaLink board, the delay is on the results path. Live monitoring on our board can be fine at the same time. Say that clearly so nobody pulls a gateway that is working.

## Check the queue

1. Portal, **Interface**, Cerner, outbound.
2. A growing queue with status "retry" means Cerner is slow or refusing. Note the oldest message time and one MRN.
3. A hard reject with an error code goes in the ticket word for word.
4. If our outbound time is prompt and Cerner still posts late, their interface engine is holding the message. Ask their analyst to confirm, then escalate with both timestamps.

## What L1 does not do

Do not resend the whole day. A bulk resend duplicates results in the chart. L2 can replay a window if the site asks for it in writing.

Do not switch a Cerner site to the Epic ADT article. The feeds are different pipes. An ORU delay is not an admission problem.
