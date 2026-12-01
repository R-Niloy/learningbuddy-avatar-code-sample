import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Download,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import {
  api,
  sendTurn,
  type Info,
  type Session,
  type Turn,
  type Usage,
} from "./api";
import { useAuth } from "./AuthContext";
import { money, errorText } from "./format";
import { Notice, UsageTable } from "./ui";
import { Avatar } from "./Avatar";

export function Workspace({
  session,
  info,
  onChange,
}: {
  session: Session;
  info: Info;
  onChange: (session: Session) => void;
}) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [pending, setPending] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fault, setFault] = useState<NonNullable<Turn["fault"]>>("none");
  const [events, setEvents] = useState<Usage[]>([]);
  const [usageError, setUsageError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const own = session.owner_id === user?.id;
  const active =
    session.stage === "interview" || session.stage === "presentation";
  useEffect(() => {
    api<Usage[]>(`/sessions/${session.id}/usage`)
      .then(setEvents)
      .catch((error) => setUsageError(errorText(error)));
  }, [session.id, session.updated]);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [session.messages.length, pending]);
  async function action(kind: NonNullable<Turn["action"]>) {
    setBusy(true);
    setError("");
    setDraft("");
    setPending("Checking the session…");
    const abort = new AbortController();
    controller.current = abort;
    const timeout = window.setTimeout(() => abort.abort(), 60000);
    let streamError = false;
    try {
      await sendTurn(
        session.id,
        {
          request_id: crypto.randomUUID(),
          text: kind === "message" ? text : "",
          action: kind,
          fault,
        },
        (frame) => {
          if (frame.type === "stage") setPending(frame.text ?? "Working…");
          if (frame.type === "text")
            setDraft((previous) => previous + (frame.text ?? ""));
          if (frame.type === "error") {
            streamError = true;
            setError(frame.message ?? "The reply could not be completed.");
          }
          if (frame.type === "done" && frame.session) {
            onChange(frame.session);
            setText("");
          }
        },
        abort.signal,
      );
      if (streamError) onChange(await api<Session>(`/sessions/${session.id}`));
    } catch (error) {
      setError(errorText(error));
      try {
        onChange(await api<Session>(`/sessions/${session.id}`));
      } catch {
        /* The visible error preserves the unresolved state. */
      }
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
      setPending("");
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(session, null, 2)], {
        type: "application/json",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "learningbuddy-session.json";
    link.click();
    URL.revokeObjectURL(url);
  }
  const stages = ["interview", "presentation", "feedback"];
  const current =
    session.stage === "completed" ? 3 : stages.indexOf(session.stage);
  const last = [...session.messages]
    .reverse()
    .find((message) => message.role === "assistant");
  return (
    <>
      <div className="session-heading">
        <div>
          <span className="eyebrow">Fictional practice case</span>
          <h2>{session.title}</h2>
        </div>
        <button className="secondary" onClick={download}>
          <Download size={16} />
          Export session
        </button>
      </div>
      <div className="steps">
        {stages.map((stage, index) => (
          <div
            key={stage}
            className={
              index === current ? "current" : index < current ? "finished" : ""
            }
          >
            <span>
              {index < current ? <Check size={14} /> : `0${index + 1}`}
            </span>
            {stage}
            <ChevronRight size={15} />
          </div>
        ))}
      </div>
      <div className="practice-grid">
        <section className="conversation card">
          <div className="card-header">
            <h3>
              <MessageCircle size={18} />
              {session.stage === "presentation"
                ? "Case presentation"
                : "Conversation"}
            </h3>
            <span className="badge good">{session.stage}</span>
          </div>
          <div className="messages" aria-label="Conversation transcript">
            {session.messages.map((message, index) => (
              <div className={`message ${message.role}`} key={index}>
                <span className="message-role">
                  {message.role === "user"
                    ? "You"
                    : message.stage === "interview"
                      ? "Practice partner"
                      : "Examiner"}
                </span>
                <p>{message.text}</p>
              </div>
            ))}
            {busy && (
              <div className="working" role="status">
                <span className="pulse" />
                {draft || pending}
              </div>
            )}
            <div ref={end} />
          </div>
          {error && <Notice>{error}</Notice>}
          {own && active && (
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                void action("message");
              }}
            >
              <label htmlFor="message">
                {session.stage === "interview"
                  ? "Your next question"
                  : "Your case presentation"}
              </label>
              <textarea
                id="message"
                placeholder={
                  session.stage === "interview"
                    ? "What has a typical day been like for you?"
                    : "Summarize the main concerns and your next steps…"
                }
                value={text}
                maxLength={4000}
                onChange={(event) => setText(event.target.value)}
                disabled={busy}
                required
              />
              <div className="composer-actions">
                <span>{text.length}/4000</span>
                <button className="primary" disabled={busy || !text.trim()}>
                  <Send size={15} />
                  Send message
                </button>
              </div>
            </form>
          )}
          {own && (
            <div className="stage-action">
              {session.stage === "interview" && (
                <button
                  className="secondary"
                  disabled={busy || session.busy}
                  onClick={() => void action("advance")}
                >
                  Continue to presentation
                  <ArrowRight size={16} />
                </button>
              )}
              {session.stage === "presentation" && (
                <button
                  className="primary"
                  disabled={busy || session.busy}
                  onClick={() => void action("evaluate")}
                >
                  <Sparkles size={16} />
                  Generate feedback
                </button>
              )}
              {session.stage === "feedback" && (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => void action("complete")}
                >
                  <Check size={16} />
                  Complete session
                </button>
              )}
              {session.stage === "completed" && (
                <p className="success">
                  <Check size={16} />
                  Saved to your session history
                </p>
              )}
            </div>
          )}
        </section>
        <aside className="session-aside">
          <Avatar text={last?.text ?? ""} />
          <section className="card session-cost">
            <span className="eyebrow">
              {info.provider === "demo" ? "Simulated usage" : "Estimated usage"}
            </span>
            <div className="cost-number">{money(session.cost_nano_usd)}</div>
            <div className="budget-track">
              <span
                style={{
                  width: `${Math.min(100, ((session.cost_nano_usd + session.reserved_nano_usd) / session.budget_nano_usd) * 100)}%`,
                }}
              />
            </div>
            <p className="muted">
              Session allowance {money(session.budget_nano_usd)} USD
            </p>
            {session.reserved_nano_usd > 0 && (
              <p>
                {money(session.reserved_nano_usd)} is reserved for pending or
                unconfirmed usage.
              </p>
            )}
            <small>
              {info.provider === "demo"
                ? "No paid services are called."
                : "Configured rates; provider billing may differ."}
            </small>
          </section>
          {user?.role === "admin" && info.provider === "demo" && own && (
            <section className="card fault-card">
              <label>
                Failure demonstration
                <select
                  value={fault}
                  onChange={(event) =>
                    setFault(event.target.value as NonNullable<Turn["fault"]>)
                  }
                >
                  <option value="none">Normal response</option>
                  <option value="timeout">Provider timeout</option>
                  <option value="invalid_output">Invalid model output</option>
                </select>
              </label>
              <p className="muted">
                Applies to your next model call. Inspect its result in Traces.
              </p>
            </section>
          )}
        </aside>
      </div>
      {session.feedback && (
        <section className="feedback card">
          <div className="card-header">
            <div>
              <span className="eyebrow">Reflect and improve</span>
              <h2>Your practice feedback</h2>
            </div>
            <span className="badge warm">Illustrative assessment</span>
          </div>
          <p>{session.feedback.summary}</p>
          <div className="feedback-grid">
            <div>
              <h3>What worked</h3>
              <ul>
                {session.feedback.strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Try next time</h3>
              <ul>
                {session.feedback.improvements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              {Object.entries(session.feedback.domains).map(
                ([domain, score]) => (
                  <div className="domain" key={domain}>
                    <div>
                      {domain}
                      <strong>{score}/5</strong>
                    </div>
                    <progress max={5} value={score} />
                  </div>
                ),
              )}
            </div>
          </div>
        </section>
      )}
      <details className="card usage-details">
        <summary>
          Model calls for this session{" "}
          <span className="badge">{events.length}</span>
        </summary>
        {usageError ? (
          <Notice>{usageError}</Notice>
        ) : (
          <UsageTable events={events} />
        )}
      </details>
    </>
  );
}
