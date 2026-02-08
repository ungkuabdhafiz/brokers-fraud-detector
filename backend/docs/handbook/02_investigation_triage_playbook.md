# Triage & Investigation Playbook (Defensive)

## Step 1: Identify the alert trigger
Write down:
- What triggered the review (rule, analyst report, customer complaint)
- Timestamp window
- Entities involved (user, account(s), funding instrument, beneficiary)

## Step 2: Establish a timeline
Build a simple timeline:
- Account creation / KYC milestones
- Login/device changes
- Deposits / withdrawals
- Trades (if relevant)
- Support interactions (if available)

## Step 3: Evaluate “plausible legitimate explanations”
Before concluding fraud:
- Could this be a normal customer journey?
- Is there an onboarding / KYC delay causing pattern artifacts?
- Are there known false-positive patterns for this rule?

## Step 4: Gather evidence (signals)
Prefer signals that are harder to fake:
- Device continuity vs churn
- Beneficiary reuse patterns
- Account link analysis (shared identifiers)
- Consistency of user narrative vs observed behavior

## Step 5: Decide outcome (with confidence + rationale)
Outcomes:
- No action (insufficient evidence / normal behavior)
- Monitor (watchlist, more data needed)
- Step-up verification (request more proof, re-authentication)
- Restrict or delay risky action (e.g., withdrawals) under policy
- Escalate to specialized team (ATO, AML, disputes)

Always record:
- Evidence used
- What you checked
- Why you chose the outcome
- What would change your decision

