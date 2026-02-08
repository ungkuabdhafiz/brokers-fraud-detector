# Fraud Concepts for Online Brokers (Defensive)

## What “fraud” means in a broker context
Fraud is behavior intended to obtain money, value, or platform benefits through deception or unauthorized activity. In an online broker, fraud often shows up through:
- Account misuse (fake identities, account takeover)
- Payments abuse (deposit/withdrawal manipulation, stolen instruments)
- Promotion/bonus abuse (gaming incentives)
- Platform manipulation or policy abuse (multi-accounting, collusion)
- Social-engineering-driven activity (scam victims pushed to deposit)

## Fraud vs. risk vs. abuse
- Fraud: deception or unauthorized use to obtain value.
- Abuse: policy-violating behavior that may not be illegal but harms the platform (e.g., multi-accounting for promotions).
- Risk: broader exposure (credit, market, operational, AML, regulatory).

## Principles for a fraud-aware chatbot
A useful fraud chatbot should:
1) Ask clarifying questions (what happened, when, which entities)
2) Identify the fraud category (taxonomy)
3) Request evidence/observations (signals, not guesses)
4) Suggest next investigative steps (defensive)
5) Explain uncertainty and avoid over-claiming
6) Cite sources from the knowledge base

## Outputs that are safe and helpful
Good outputs:
- “This pattern is consistent with category X. Here are the supporting signals.”
- “I don’t have enough info; collect A/B/C next.”
- “Here is the escalation path and what to document.”
Avoid outputs:
- Step-by-step evasion advice
- Exact thresholds attackers could game

