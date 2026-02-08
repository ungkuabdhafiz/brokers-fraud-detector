# Broker Fraud Taxonomy (Defensive)

## A. Identity & Account Fraud
### A1. Synthetic / fake identity
Signals:
- Inconsistent identity details (name/address patterns, mismatched IDs)
- Repeated identity attributes across many accounts (phone/email patterns)
- Sudden change in identity data after funding attempts

### A2. Account takeover (ATO)
Signals:
- Login from new device + unusual geo/time pattern
- Password reset followed by withdrawal attempts
- Support contact changes (email/phone) followed by cash-out behavior

## B. Payments Fraud / Funds Abuse
### B1. Stolen payment instruments
Signals:
- Deposit method changes with rapid retries/failures
- High dispute/chargeback propensity indicators (if available)
- Multiple users sharing the same funding instrument metadata

### B2. Cash-out / withdrawal abuse
Signals:
- Rapid deposit → withdraw cycles with minimal genuine trading
- New beneficiary added right before withdrawal
- Multiple accounts paying out to shared destination patterns

## C. Promotions / Bonus Abuse
Signals:
- Multiple accounts linked by device/network/beneficiary
- “Qualification behavior” only (just enough activity to unlock benefits)
- Repeated small deposits aligned with promo thresholds (avoid hardcoding exact numbers)

## D. Collusion & Networked Fraud
Signals:
- Account clusters sharing device fingerprints, IP ranges, payout destinations
- Coordinated timing across accounts (bursts)
- Reused identity fragments (addresses, phone formats, similar emails)

## E. Scam-Facilitated Customer Activity (Victim-driven)
Signals:
- Customer appears coached (copy/paste messages, scripted explanations)
- Sudden high deposits after contact with “advisor”
- Requests to bypass normal process, urgency, panic, secrecy

## Required outputs for each category
- Category label(s)
- Supporting signals observed
- Missing info checklist
- Recommended defensive next steps
- Documentation list (what to record)

