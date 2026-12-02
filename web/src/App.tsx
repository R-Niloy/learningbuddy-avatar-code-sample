import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Brain,
  Clock3,
  Layers3,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { api, type Case, type Info, type Session, type Usage } from "./api";
import { useAuth } from "./AuthContext";
import { money, date, errorText } from "./format";
import { Notice, UsageTable } from "./ui";
import { Login } from "./Login";
import { Workspace } from "./Workspace";
import { Accounts } from "./Accounts";
import { AdminPanel } from "./AdminPanel";

type Tab =
  "practice" | "history" | "usage" | "overview" | "accounts" | "traces";

function Dashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("practice");
  const [info, setInfo] = useState<Info | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selected, setSelected] = useState<Session | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [usage, setUsage] = useState<Usage[]>([]);
  async function load() {
    setBusy(true);
    setError("");
    try {
      const [config, catalog, history] = await Promise.all([
        api<Info>("/system"),
        api<Case[]>("/cases"),
        api<Session[]>("/sessions"),
      ]);
      setInfo(config);
      setCases(catalog);
      setSessions(history);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (tab === "usage") {
      setBusy(true);
      Promise.all(
        sessions.map((session) =>
          api<Usage[]>(`/sessions/${session.id}/usage`),
        ),
      )
        .then((results) =>
          setUsage(results.flat().sort((a, b) => b.created - a.created)),
        )
        .catch((error) => setError(errorText(error)))
        .finally(() => setBusy(false));
    }
  }, [tab, sessions]);
  async function start(caseId: string) {
    setBusy(true);
    setError("");
    try {
      const session = await api<Session>("/sessions", { case_id: caseId });
      setSessions((previous) => [session, ...previous]);
      setSelected(session);
      setTab("practice");
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  async function open(session: Session) {
    setBusy(true);
    setError("");
    try {
      setSelected(await api<Session>(`/sessions/${session.id}`));
      setTab("practice");
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  const nav = [
    { id: "practice", icon: <MessageCircle />, text: "Practice" },
    { id: "history", icon: <Clock3 />, text: "Session history" },
    { id: "usage", icon: <Wallet />, text: "My usage" },
  ];
  const adminNav = [
    { id: "overview", icon: <Activity />, text: "Overview & costs" },
    { id: "accounts", icon: <Users />, text: "People & access" },
    { id: "traces", icon: <ShieldCheck />, text: "Traces & debugging" },
  ];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <Brain />
          </span>
          Learning Buddy<span className="mini">mini</span>
        </div>
        <span className="nav-label">Your workspace</span>
        <nav aria-label="Main navigation">
          {nav.map((item) => (
            <button
              key={item.id}
              className={tab === item.id ? "selected" : ""}
              onClick={() => setTab(item.id as Tab)}
            >
              {item.icon}
              {item.text}
            </button>
          ))}
          {user?.role === "admin" && (
            <>
              <span className="nav-label">Administration</span>
              {adminNav.map((item) => (
                <button
                  key={item.id}
                  className={tab === item.id ? "selected" : ""}
                  onClick={() => setTab(item.id as Tab)}
                >
                  {item.icon}
                  {item.text}
                </button>
              ))}
            </>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-avatar">
            {user?.username.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <strong>{user?.username}</strong>
            <small>{user?.role}</small>
          </div>
          <button
            aria-label="Sign out"
            title="Sign out"
            onClick={() =>
              void logout().catch((error) => setError(errorText(error)))
            }
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <span>Learning through conversation</span>
          <span
            className={`badge ${info?.provider === "demo" ? "good" : "warm"}`}
          >
            <span className="status-dot" />
            {info?.provider === "demo"
              ? "Offline demonstration"
              : info
                ? "Live AI enabled"
                : "Connecting"}
          </span>
        </header>
        <div className="content">
          <div className="mode-note">
            <ShieldCheck size={16} />
            <span>
              {info?.disclosure ?? "Loading workspace configuration…"}
            </span>
          </div>
          {error && (
            <Notice>
              {error}
              <button className="text-button" onClick={() => void load()}>
                Refresh workspace
              </button>
            </Notice>
          )}
          {busy && (
            <p role="status" className="muted">
              Loading workspace…
            </p>
          )}
          {tab === "practice" &&
            (selected && info ? (
              <div key={selected.id}>
                <button className="back-link" onClick={() => setSelected(null)}>
                  ← Choose another case
                </button>
                <Workspace
                  session={selected}
                  info={info}
                  onChange={(session) => {
                    setSelected(session);
                    setSessions((previous) =>
                      previous.map((item) =>
                        item.id === session.id ? session : item,
                      ),
                    );
                  }}
                />
              </div>
            ) : (
              <>
                <div className="hero">
                  <div>
                    <span className="eyebrow">
                      Build confidence, one conversation at a time
                    </span>
                    <h1>
                      A little practice.
                      <br />A clearer perspective.
                    </h1>
                    <p>
                      Choose a fictional case, explore the person's experience,
                      and turn reflection into your next step.
                    </p>
                  </div>
                  <div className="hero-mark">
                    <BookOpen size={62} strokeWidth={1} />
                    <span>Learn · Practice · Reflect</span>
                  </div>
                </div>
                <div className="section-heading">
                  <div>
                    <h2>Choose your practice</h2>
                    <p className="muted">
                      Two focused cases. One complete learning loop.
                    </p>
                  </div>
                  <span className="badge">Fictional adult scenarios</span>
                </div>
                <div className="case-grid">
                  {cases.map((item, index) => (
                    <article className="case-card" key={item.id}>
                      <span className="case-number">CASE 0{index + 1}</span>
                      <h3>{item.title}</h3>
                      <p>{item.brief}</p>
                      <div className="case-footer">
                        <span>
                          <Clock3 size={14} />
                          Self-paced
                        </span>
                        <button
                          className="primary"
                          disabled={busy}
                          onClick={() => void start(item.id)}
                        >
                          Start practice
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="research-note">
                  <Sparkles size={22} />
                  <div>
                    <strong>A small view of a larger research platform</strong>
                    <p>
                      This standalone adaptation demonstrates workflow
                      orchestration, access control and observability. Its
                      assessment and illustrated partner are demonstrations.
                    </p>
                    <a
                      href="https://www.royniloy.com/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      About the work ↗
                    </a>
                  </div>
                </div>
              </>
            ))}
          {tab === "history" && (
            <>
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Keep the learning going</span>
                  <h2>Session history</h2>
                  <p className="muted">
                    Resume a conversation or revisit your feedback. Showing the
                    50 most recent sessions.
                  </p>
                </div>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => void load()}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>
              <section className="card">
                {sessions.length ? (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Case</th>
                          <th>Started</th>
                          <th>Stage</th>
                          <th>Estimated USD</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {sessions.map((session) => (
                          <tr key={session.id}>
                            <td>
                              <strong>{session.title}</strong>
                            </td>
                            <td>{date(session.created)}</td>
                            <td>
                              <span className="badge good">
                                {session.stage}
                              </span>
                            </td>
                            <td>{money(session.cost_nano_usd)}</td>
                            <td>
                              <button
                                className="text-button"
                                onClick={() => void open(session)}
                              >
                                Open
                                <ArrowRight size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty">
                    <BookOpen />
                    <h3>Your first practice starts here</h3>
                    <p>Choose a case to start building your history.</p>
                    <button
                      className="primary"
                      onClick={() => setTab("practice")}
                    >
                      Choose a case
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
          {tab === "usage" && (
            <>
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Understand your usage</span>
                  <h2>Calls, timing and costs</h2>
                  <p className="muted">
                    Recorded calls across your recent sessions. All amounts are
                    USD estimates.
                  </p>
                </div>
              </div>
              <section className="card">
                <UsageTable events={usage} />
              </section>
            </>
          )}
          {tab === "accounts" && <Accounts />}
          {(tab === "overview" || tab === "traces") && (
            <AdminPanel key={tab} tab={tab} />
          )}
          <footer>
            LearningBuddy Mini Platform · A standalone code sample by Niloy Roy
          </footer>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="initial-loading" role="status">
        <Layers3 />
        Opening your workspace…
      </div>
    );
  return user ? <Dashboard /> : <Login />;
}
