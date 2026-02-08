export type Severity = "low" | "medium" | "high" | "critical";

export type FraudType =
  | "Account Takeover"
  | "Bonus Abuse"
  | "Chargeback Fraud"
  | "KYC Evasion"
  | "Synthetic Identity"
  | "Money Laundering";

export type Alert = {
  id: string;
  caseId: string;
  risk: number;
  accountId: string;
  accountName: string;
  fraudType: FraudType;
  primarySignal: string;
  confidence: number;
  detectedAt: string;
  country: string;
  lat: number;
  lng: number;
};

export type CaseEventCategory = "login" | "funding" | "trading" | "kyc" | "device" | "system";

export type CaseEvent = {
  id: string;
  at: string;
  title: string;
  detail: string;
  severity: Severity;
  category: CaseEventCategory;
};

export type Case = {
  id: string;
  name: string;
  fraudType: FraudType;
  accountId: string;
  accountName: string;
  country: string;
  riskScore: number;
  createdAt: string;

  accountHolder: { name: string; country: string };
  financialExposure: { currency: "RM" | "USD"; amount: number; openPositions: number };
  accountAgeDays: number;
  kycStatus: "approved" | "pending" | "rejected";

  aiSummary: string;
  aiHypotheses: string[];

  events: CaseEvent[];

  network: {
    nodes: { id: string; label: string; group: "account" | "device" | "ip" | "payment" | "beneficiary" }[];
    links: { source: string; target: string; label: string }[];
  };
};
