import { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useData } from "../state/DataContext";
import { fmtPct, fmtShortTime, riskLabel, severityFromRisk } from "../utils/format";
function PageTabs() {
  return (
    <nav className="tabs" aria-label="Primary navigation">
      <NavLink to="/dashboard" className={({ isActive }) => "tab" + (isActive ? " tabActive" : "")}>
        Dashboard
      </NavLink>
      <NavLink to="/alerts" className={({ isActive }) => "tab" + (isActive ? " tabActive" : "")}>
        Alert Triage
      </NavLink>
    </nav>
  );
}

export function AlertTriagePage() {
  const nav = useNavigate();
  const { getAlerts, reviewedCaseIds } = useData();
  const [search, setSearch] = useState("");
  const [minRisk, setMinRisk] = useState(0);

  const rows = useMemo(() => getAlerts({ search, minRisk }), [getAlerts, search, minRisk]);

  return (
    <div className="page">
      <div className="pageHeader pageHeaderStack">
        <div className="pageHeaderRow">
          <div className="pageHeaderTitle">
            <div className="hTitle">Alert Triage</div>
            <div className="hSub"></div>
          </div>
          <div className="pageTabsRight">
            <PageTabs />
          </div>
        </div>

        <div className="toolbar">
          <input
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
          />
          <div className="range">
            <div className="rangeLabel">Min Risk: {minRisk}</div>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={minRisk}
              onChange={(e) => setMinRisk(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Risk</th>
                <th>Account</th>
                <th>Fraud Type</th>
                <th>Primary Signal</th>
                <th>Confidence(%)</th>
                <th>Date Detected</th>
                <th style={{ width: 210, textAlign: "right" }}>Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((a) => {
                const sev = severityFromRisk(a.risk);
                const reviewed = reviewedCaseIds.has(a.caseId);
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="riskCell">
                        <span className={"badge badge-" + sev}>{a.risk}</span>
                        <span className="muted">{riskLabel(a.risk)}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{a.accountName}</div>
                      <div className="muted mono">{a.accountId}</div>
                    </td>
                    <td>{a.fraudType}</td>
                    <td className="muted">{a.primarySignal}</td>
                    <td>{fmtPct(a.confidence)}</td>
                    <td className="mono">{fmtShortTime(a.detectedAt)}</td>
                    <td style={{ textAlign: "right" }}>
                      <button className="btn" onClick={() => nav(`/cases/${a.caseId}`)}>
                        Open full case
                      </button>
                      {reviewed && (
                        <span className="pillSm" style={{ marginLeft: 10 }}>
                          Reviewed
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="muted" style={{ padding: 18 }}>
                    No results. Try lowering min risk or clearing search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

