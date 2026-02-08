import { useMemo, useRef, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import ForceGraph2D from "react-force-graph-2d";
import { useData } from "../state/DataContext";
import { fmtMoney, fmtShortTime, severityFromRisk } from "../utils/format";
import { downloadCasePdf } from "../utils/pdf";

type TabKey = "timeline" | "evidence" | "network";

function PageTabs() {
  return (
    <nav className="tabs" aria-label="Primary navigation">
      <NavLink to="/dashboard" className={({ isActive }) => "tab" + (isActive ? " tabActive" : "")}>
        Dashboard
      </NavLink>
      <NavLink to="/alerts" className={({ isActive }) => "tab" + (isActive ? " tabActive" : "")}>
        Alert Triage
      </NavLink>
      <span className="tab tabActive" aria-current="page">
        Case Investigation
      </span>
    </nav>
  );
}

export function CaseInvestigationPage() {
  const { caseId } = useParams();
  const { getCaseById, markCaseReviewed } = useData();
  const [tab, setTab] = useState<TabKey>("timeline");

  const c = getCaseById(caseId ?? "");

  const graphData = useMemo(() => {
    if (!c) return { nodes: [], links: [] };
    return {
      nodes: c.network.nodes.map((n) => ({ id: n.id, name: n.label, group: n.group })),
      links: c.network.links.map((l) => ({ source: l.source, target: l.target, label: l.label }))
    };
  }, [c]);

  if (!c) {
    return (
      <div className="page">
        <div className="card">
          <div style={{ fontWeight: 800 }}>Case not found</div>
          <div className="muted" style={{ marginTop: 8 }}>
            Check the URL or go back to <Link to="/alerts">Alert Triage</Link>.
          </div>
        </div>
      </div>
    );
  }

  const sev = severityFromRisk(c.riskScore);

  return (
    <div className="page">
      <div className="pageHeader pageHeaderStack">
        <div className="pageHeaderRow">
          <div className="row pageHeaderTitle" style={{ gap: 12, alignItems: "center" }}>
            <Link to="/alerts" className="linkBtn">
              ← back to alert
            </Link>
            <div>
              <div className="hTitle">
                {c.name} @ <span className="muted">{c.fraudType}</span>
              </div>
              <div className="hSub">
                Case ID: <span className="mono">{c.id}</span> • Account: <span className="mono">{c.accountId}</span> (
                {c.accountName})
              </div>
            </div>
          </div>
          <div className="pageTabsRight" style={{ gap: 10 }}>
            <div className={"badge riskBadge badge-" + sev} title="Risk score">
              Risk Score: {c.riskScore}
            </div>
            <button
              className="btn"
              onClick={() => {
                downloadCasePdf(c);
                markCaseReviewed(c.id);
              }}
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>

      <section className="card">
        <div className="cardHeader">
          <div className="cardTitle">AI Summary</div>
          <div className="cardSub"></div>
        </div>
        <div className="prose">{c.aiSummary}</div>

        <div className="grid4" style={{ marginTop: 14 }}>
          <MiniCard title="Account holder" value={c.accountHolder.name} meta={c.accountHolder.country} />
          <MiniCard
            title="Financial exposure"
            value={fmtMoney(c.financialExposure.currency, c.financialExposure.amount)}
            meta={`${c.financialExposure.openPositions} open positions`}
          />
          <MiniCard title="Account age" value={`${c.accountAgeDays} days`} meta="Since creation" />
          <MiniCard title="KYC status" value={c.kycStatus.toUpperCase()} meta="Profile verification" />
        </div>
      </section>

      <div className="gridCase">
        <section className="card">
          <div className="tabs2">
            <button className={"tab2" + (tab === "timeline" ? " tab2Active" : "")} onClick={() => setTab("timeline")}>
              timeline
            </button>
            <button className={"tab2" + (tab === "evidence" ? " tab2Active" : "")} onClick={() => setTab("evidence")}>
              evidence
            </button>
            <button className={"tab2" + (tab === "network" ? " tab2Active" : "")} onClick={() => setTab("network")}>
              network
            </button>
          </div>

          {tab === "timeline" && <Timeline events={c.events} />}
          {tab === "evidence" && <Evidence events={c.events} />}
          {tab === "network" && (
            <div className="graphWrap">
              <div className="muted" style={{ marginBottom: 10 }}>
                Relationship graph
              </div>
              <div className="graph">
                <ForceGraph2D
                  graphData={graphData as any}
                  nodeLabel={(n: any) => n.name}
                  linkLabel={(l: any) => l.label}
                  nodeAutoColorBy="group"
                  width={560}
                  height={420}
                />
              </div>
            </div>
          )}
        </section>

        <aside className="card">
          <div className="cardHeader">
            <div className="cardTitle">AI Fraud Hypotheses</div>
            <div className="cardSub"></div>
          </div>

          <ol className="hypList">
            {c.aiHypotheses.map((h, idx) => (
              <li key={idx} className="hypItem">
                {h}
              </li>
            ))}
          </ol>


          <CaseChat />
        </aside>
      </div>
    </div>
  );
}

function MiniCard({ title, value, meta }: { title: string; value: string; meta: string }) {
  return (
    <div className="mini">
      <div className="miniTitle">{title}</div>
      <div className="miniValue">{value}</div>
      <div className="miniMeta">{meta}</div>
    </div>
  );
}

function Timeline({ events }: { events: any[] }) {
  const items = [...events].sort((a, b) => a.at.localeCompare(b.at));
  return (
    <div className="timeline">
      {items.map((e) => (
        <div key={e.id} className="tlRow">
          <div className={"sevDot sev-" + e.severity} />
          <div className="tlMain">
            <div className="tlTitle">
              {e.title} <span className="pillSm">{e.category}</span>
            </div>
            <div className="muted mono">{fmtShortTime(e.at)}</div>
            <div className="muted" style={{ marginTop: 6 }}>
              {e.detail}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Evidence({ events }: { events: any[] }) {
  const items = [...events].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div className="evidence">
      {items.map((e) => (
        <div key={e.id} className="eRow">
          <div className="eHead">
            <div className="eLeft">
              <div className="eTitle">{e.title}</div>
              <div className="muted mono">{fmtShortTime(e.at)}</div>
            </div>
            <div className={"badge badge-" + e.severity}>{e.severity.toUpperCase()}</div>
          </div>
          <div className="eBody">{e.detail}</div>
        </div>
      ))}
    </div>
  );
}

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

type ChatMsg = { role: "user" | "assistant"; text: string };

function CaseChat() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", text: "Ask me about this case or common fraud patterns." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }, { role: "assistant", text: "Thinking…" }]);
    setLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      const answer = data.answer || "No response received.";
      setMessages((m) => {
        const copy = m.slice(0, -1);
        return [...copy, { role: "assistant", text: answer }];
      });
    } catch (e: any) {
      const msg = e?.name === "AbortError" ? "Request timed out." : `Error: ${String(e)}`;
      setMessages((m) => {
        const copy = m.slice(0, -1);
        return [...copy, { role: "assistant", text: msg }];
      });
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    }
  };

  return (
    <div className="caseChat">
      <div className="cardHeader" style={{ marginTop: 16 }}>
        <div className="cardTitle">Investigation Chat</div>
        <div className="cardSub"></div>
      </div>

      <div className="chatFeed" ref={listRef}>
        {messages.map((m, i) => (
          <div key={i} className={`chatBubble ${m.role}`}>
            {m.text}
          </div>
        ))}
      </div>

      <div className="chatComposer">
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
          placeholder="Ask the assistant anything about this case or common fraud patterns."
        />
        <button className="btn" onClick={send} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}
