import { useState } from "react";
import { loginUser, registerUser } from "../services/api";

export default function Auth({ onAuth, onDemo }) {
  const [login, setLogin] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    setBusy(true);
    try {
      onAuth(await (login ? loginUser(fields) : registerUser(fields)));
    } catch (err) {
      setError(err.response?.data?.message || "Could not sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="welcome">
    <img src="/favicon.svg" width="44" height="44" alt="" />
    <h1>Application Tracker</h1>
    <p>Keep every role, from wishlist to offer, in one place.</p>
    <form className="auth" onSubmit={submit}>
      {!login && <label>Name<input name="name" autoComplete="name" required /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" minLength={6}
        autoComplete={login ? "current-password" : "new-password"} required /></label>
      {error && <p className="error-text" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Please wait…" : login ? "Log in" : "Register"}</button>
      <button type="button" className="link" disabled={busy}
        onClick={() => { setLogin(!login); setError(""); }}>
        {login ? "Create account" : "Back to login"}
      </button>
      <button className="secondary" type="button" onClick={onDemo} disabled={busy}>Try the demo</button>
      <small>Explore sample applications without signing up.</small>
    </form>
  </main>;
}
