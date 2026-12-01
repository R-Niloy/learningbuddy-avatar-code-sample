import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronRight,
  CircleHelp,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { errorText } from "./format";
import { Notice } from "./ui";

export function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      await login(String(data.get("username")), String(data.get("password")));
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-layout">
      <section className="login-story">
        <div className="brand">
          <span className="brand-icon">
            <Layers3 />
          </span>
          LearningBuddy<span className="mini">mini</span>
        </div>
        <span className="eyebrow light">A space to learn by doing</span>
        <h1>
          Better conversations
          <br />
          begin with practice.
        </h1>
        <p>
          Interview a fictional patient. Present your thinking. Reflect on
          clear, structured feedback.
        </p>
        <div className="story-flow">
          <span>01 · Interview</span>
          <ChevronRight size={16} />
          <span>02 · Present</span>
          <ChevronRight size={16} />
          <span>03 · Reflect</span>
        </div>
        <div className="login-foot">
          <ShieldCheck size={18} />
          Standalone research demonstration. Fictional cases only.
        </div>
      </section>
      <section className="login-form">
        <div className="form-inner">
          <span className="eyebrow">Your practice workspace</span>
          <h2>Welcome back.</h2>
          <p className="muted">
            Sign in with a local learner or administrator account.
          </p>
          <form onSubmit={submit}>
            <label>
              Username
              <input
                name="username"
                autoComplete="username"
                required
                maxLength={60}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error && <Notice>{error}</Notice>}
            <button className="primary wide" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="setup-note">
            <CircleHelp size={18} />
            <p>
              First visit? Run the <code>bootstrap</code> setup command in the
              README to create your local accounts.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
