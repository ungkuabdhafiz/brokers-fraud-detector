import { formatISO, subHours, subDays } from "date-fns";
import type { Alert, Case, FraudType, Severity, CaseEventCategory } from "./types";

const fraudTypes: FraudType[] = [
  "Account Takeover",
  "Irregular Trading",
  "Unusual Withdrawal and Deposit Activities",
  "KYC Evasion",
  "Geolocation Mismatch",
  "Money Laundering"
];

const signals = [
  "Geolocation mismatch",
  "Repeated failed logins then success",
  "Unusual withdrawal activies",
  "Suspicious trading patterns",
  "Multi-account usage",
  "Usage of VPN",
  "Funding source mismatch versus KYC"
];

const countries = [
  { c: "MY", lat: 3.139, lng: 101.6869 },
  { c: "SG", lat: 1.3521, lng: 103.8198 },
  { c: "ID", lat: -6.2, lng: 106.8167 },
  { c: "PH", lat: 14.5995, lng: 120.9842 },
  { c: "VN", lat: 21.0278, lng: 105.8342 },
  { c: "TH", lat: 13.7563, lng: 100.5018 }
];

function pick<T>(arr: T[], seed: number) {
  return arr[Math.abs(seed) % arr.length];
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function sevFromRisk(risk: number): Severity {
  if (risk >= 85) return "critical";
  if (risk >= 70) return "high";
  if (risk >= 45) return "medium";
  return "low";
}

const titleMap: Record<CaseEventCategory, string[]> = {
  login: ["Login from new device", "Failed logins spike", "Password reset requested"],
  funding: ["Deposit received", "Withdrawal requested", "Chargeback initiated"],
  trading: ["High leverage trade", "Rapid position open and close", "Unusual instrument usage"],
  kyc: ["KYC doc submitted", "KYC mismatch flagged", "KYC status changed"],
  device: ["Device fingerprint changed", "New browser", "Cookie cleared repeatedly"],
  system: ["Risk engine score increased", "Rule triggered", "Manual review started"]
};

export function buildMock() {
  const cases: Case[] = [];
  const alerts: Alert[] = [];

  for (let i = 1; i <= 24; i++) {
    const f = pick(fraudTypes, i * 17);
    const country = pick(countries, i * 31);
    const risk = clamp(35 + (i * 7) % 70, 0, 100);
    const conf = clamp(40 + (i * 11) % 60, 0, 100);

    const caseId = `CASE-${String(i).padStart(4, "0")}`;
    const accountId = `ACCT-${String(1000 + i).padStart(4, "0")}`;
    const accountName = `user_${1000 + i}`;

    const createdAt = formatISO(subDays(new Date(), (i % 10) + 1));
    const detectedAt = formatISO(subHours(new Date(), i * 3));

    const evCount = 8 + (i % 6);
    const categories: CaseEventCategory[] = ["login", "funding", "trading", "kyc", "device", "system"];

    const events = Array.from({ length: evCount }).map((_, idx) => {
      const at = formatISO(subHours(new Date(), i * 3 + (evCount - idx) * 2));
      const severity = sevFromRisk(risk + (idx % 3) * 6);
      const category = pick(categories, i * 9 + idx * 7);

      return {
        id: `${caseId}-EV-${idx + 1}`,
        at,
        title: pick(titleMap[category], i * 13 + idx * 5),
        detail: `${pick(signals, i * 19 + idx * 3)}. Correlated to account activity and geolocation anomalies.`,
        severity,
        category
      };
    });

    const theCase: Case = {
      id: caseId,
      name: `Suspicious trading activity #${i}`,
      fraudType: f,
      accountId,
      accountName,
      country: country.c,
      riskScore: risk,
      createdAt,

      accountHolder: { name: `Customer ${i}`, country: country.c },
      financialExposure: { currency: "RM", amount: 120000 + i * 310, openPositions: (i % 4) + 1 },
      accountAgeDays: 12 + i * 3,
      kycStatus: i % 7 === 0 ? "pending" : i % 11 === 0 ? "rejected" : "approved",

      aiSummary:
        "Pattern suggests highly unusual trading activies. Coordinated across different accounts using different IP addresses. Potential wash trading and market manipulation.",
      aiHypotheses: [
        "Unusual trading activities on selected stocks ticker.",
        "Very high trading volumes compared to historical pattern.",
        "Bid and ask are highly irregular.",
        "Majority of the volumes came from small number of accounts that seems to be related to each other."
      ],

      events,

      network: {
        nodes: [
          { id: accountId, label: accountName, group: "account" },
          { id: `DEV-${i}`, label: `Device ${i}`, group: "device" },
          { id: `IP-${i}`, label: `IP 103.${i}.xx.xx`, group: "ip" },
          { id: `PM-${i}`, label: `Card **** ${1000 + i}`, group: "payment" },
          { id: `BEN-${i}`, label: `Beneficiary ${i}`, group: "beneficiary" }
        ],
        links: [
          { source: accountId, target: `DEV-${i}`, label: "uses" },
          { source: accountId, target: `IP-${i}`, label: "connects" },
          { source: accountId, target: `PM-${i}`, label: "funded by" },
          { source: accountId, target: `BEN-${i}`, label: "withdraws to" },
          { source: `DEV-${i}`, target: `IP-${i}`, label: "observed on" }
        ]
      }
    };

    cases.push(theCase);

    alerts.push({
      id: `AL-${String(i).padStart(4, "0")}`,
      caseId,
      risk,
      accountId,
      accountName,
      fraudType: f,
      primarySignal: pick(signals, i * 23),
      confidence: conf,
      detectedAt,
      country: country.c,
      lat: country.lat + (i % 3) * 0.08,
      lng: country.lng + ((i + 1) % 3) * 0.08
    });
  }

  return { cases, alerts };
}

