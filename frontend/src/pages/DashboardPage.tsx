import { useMemo } from "react";
import { NavLink } from "react-router-dom";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useData } from "../state/DataContext";
import { fmtMoney, fmtPct, fmtShortTime, riskLabel, severityFromRisk } from "../utils/format";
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

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

export function DashboardPage() {
  const { alerts, cases } = useData();

  const kpis = useMemo(() => {
    const totalAlert = alerts.length;
    const highRisk = alerts.filter((a) => a.risk >= 70).length;
    const activeCases = cases.length;
    const exposure = cases.reduce((sum, c) => sum + c.financialExposure.amount, 0);
    return { totalAlert, highRisk, activeCases, exposure };
  }, [alerts, cases]);

  const fraudPie = useMemo(() => {
    const m = new Map<string, number>();
    alerts.forEach((a) => m.set(a.fraudType, (m.get(a.fraudType) ?? 0) + 1));
    return Array.from(m.entries()).map(([name, value]) => ({ name, value }));
  }, [alerts]);

  const recent = useMemo(() => {
    return [...alerts].sort((a, b) => b.detectedAt.localeCompare(a.detectedAt)).slice(0, 8);
  }, [alerts]);

  const center: [number, number] = [3.2, 101.7];
  const fraudColors = ["#60a5fa", "#f59e0b", "#34d399", "#f97316", "#a78bfa", "#f472b6", "#22d3ee"];

  return (
    <div className="page">
      <div className="pageHeader pageHeaderStack">
        <div className="pageHeaderRow">
          <div className="pageHeaderTitle">
            <div className="hTitle">MoriartyFilter</div>
          </div>
          <div className="pageTabsRight">
            <PageTabs />
          </div>
        </div>
      </div>

      <div className="grid4">
        <KpiCard title="Total Alerts" value={kpis.totalAlert.toString()} meta="" />
        <KpiCard title="High Risk" value={kpis.highRisk.toString()} meta="" />
        <KpiCard title="Active Cases" value={kpis.activeCases.toString()} meta="" />
        <KpiCard title="Financial Exposure" value={fmtMoney("RM", kpis.exposure)} meta="" />
      </div>

      <div className="grid2">
        <section className="card">
          <div className="cardHeader">
            <div className="cardTitle">Fraud Type</div>
            <div className="cardSub"></div>
          </div>

          <div style={{ height: 320 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={fraudPie} dataKey="value" nameKey="name" outerRadius={110} innerRadius={60}>
                  {fraudPie.map((_, idx) => (
                    <Cell key={idx} fill={fraudColors[idx % fraudColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="hint"></div>
        </section>

        <section className="card">
          <div className="cardHeader">
            <div className="cardTitle">Geographic Distribution</div>
            <div className="cardSub"></div>
          </div>

          <div className="mapWrap">
            <MapContainer center={center} zoom={5} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
              <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {alerts.slice(0, 18).map((a) => (
                <Marker key={a.id} position={[a.lat, a.lng]}>
                  <Popup>
                    <div style={{ fontWeight: 700 }}>{a.caseId}</div>
                    <div>{a.accountName}</div>
                    <div style={{ marginTop: 6 }}>
                      Risk: <b>{a.risk}</b> ({riskLabel(a.risk)}) - Conf: <b>{fmtPct(a.confidence)}</b>
                    </div>
                    <div style={{ marginTop: 6, fontSize: 12, opacity: 0.8 }}>{a.fraudType}</div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </section>
      </div>

      <section className="card">
        <div className="cardHeader">
          <div className="cardTitle">Notifications</div>
          <div className="cardSub"></div>
        </div>

        <div className="list">
          {recent.map((a) => {
            const sev = severityFromRisk(a.risk);
            return (
              <div key={a.id} className="listRow">
                <div className={"sevDot sev-" + sev} aria-hidden="true" />
                <div className="listMain">
                  <div className="listTitle">
                    <span className="mono">{a.caseId}</span> - {a.primarySignal}
                  </div>
                  <div className="listMeta">
                    {fmtShortTime(a.detectedAt)} - {a.accountName} ({a.accountId})
                  </div>
                </div>
                <div className="listRight">
                  <span className={"badge badge-" + sev}>{sev.toUpperCase()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function KpiCard({ title, value, meta }: { title: string; value: string; meta: string }) {
  return (
    <div className="card kpi">
      <div className="kpiTitle">{title}</div>
      <div className="kpiValue">{value}</div>
      <div className="kpiMeta">{meta}</div>
    </div>
  );
}
