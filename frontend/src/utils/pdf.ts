import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Case } from "../state/types";
import { fmtMoney, fmtShortTime } from "./format";

export function downloadCasePdf(c: Case) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  doc.setFontSize(16);
  doc.text(`Case Report: ${c.id}`, 40, 52);

  doc.setFontSize(11);
  doc.text(`Name: ${c.name}`, 40, 76);
  doc.text(`Fraud Type: ${c.fraudType}`, 40, 94);
  doc.text(`Account: ${c.accountId} (${c.accountName})`, 40, 112);
  doc.text(`Risk Score: ${c.riskScore}`, 40, 130);
  doc.text(`Created: ${fmtShortTime(c.createdAt)}`, 40, 148);

  doc.setFontSize(12);
  doc.text("AI Summary", 40, 178);
  doc.setFontSize(10);
  doc.text(wrap(doc, c.aiSummary, 520), 40, 196);

  const yAfterSummary = 196 + 12 * wrap(doc, c.aiSummary, 520).length;

  doc.setFontSize(12);
  doc.text("Key Facts", 40, yAfterSummary + 24);

  autoTable(doc, {
    startY: yAfterSummary + 34,
    head: [["Field", "Value"]],
    body: [
      ["Account holder", `${c.accountHolder.name} (${c.accountHolder.country})`],
      ["Financial exposure", `${fmtMoney(c.financialExposure.currency, c.financialExposure.amount)}`],
      ["Open positions", `${c.financialExposure.openPositions}`],
      ["Account age", `${c.accountAgeDays} days`],
      ["KYC status", c.kycStatus.toUpperCase()]
    ],
    theme: "grid",
    styles: { fontSize: 9 }
  });

  const afterFacts = (doc as any).lastAutoTable.finalY + 18;

  doc.setFontSize(12);
  doc.text("Timeline / Evidence", 40, afterFacts + 10);

  autoTable(doc, {
    startY: afterFacts + 20,
    head: [["Time", "Severity", "Category", "Title", "Detail"]],
    body: [...c.events]
      .sort((a, b) => a.at.localeCompare(b.at))
      .map((e) => [fmtShortTime(e.at), e.severity.toUpperCase(), e.category, e.title, e.detail]),
    theme: "striped",
    styles: { fontSize: 8, cellPadding: 3 },
    columnStyles: {
      0: { cellWidth: 88 },
      1: { cellWidth: 58 },
      2: { cellWidth: 58 },
      3: { cellWidth: 110 },
      4: { cellWidth: 210 }
    }
  });

  doc.save(`${c.id}.pdf`);
}

function wrap(doc: jsPDF, text: string, width: number) {
  return doc.splitTextToSize(text, width) as string[];
}
