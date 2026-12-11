import React, { useEffect, useState } from "react";
import { API_BASE, apiRequest } from "./api.js";
import { useAuth } from "./AuthContext.jsx";
import { Navigate, useNavigate } from "react-router";

function App() {
  const [status, setStatus] = useState("Checking backend...");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then((response) => response.json())
      .then((data) =>
        setStatus(
          data.status === "ok" ? "Backend connected" : "Unexpected response",
        ),
      )
      .catch(() => setStatus("Backend unreachable"));
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const data = await apiRequest("/auth/login", { method: "POST", body: { email: email.trim().toLowerCase(), password } });

      login(data);
      navigate(`/${data.user.role}/overview`, { replace: true });
      setPassword("");
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (session) return <Navigate to={`/${session.user.role}/overview`} replace />;

  return (
    <div className="login-page">
      <section className="visual-panel" aria-labelledby="product-heading">
        <div className="visual-top">
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M7 23 13 17l5 3 7-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="7" cy="23" r="2.5" fill="currentColor" />
                <circle cx="25" cy="10" r="2.5" fill="currentColor" />
              </svg>
            </span>
            <span>GeoAssist</span>
          </div>
          <span className="visual-top-note">Field operations, connected</span>
        </div>

        <div className="visual-copy">
          <h1 id="product-heading" aria-label="Fieldwork in focus.">Fieldwork<br /><span>in focus.</span></h1>
          <p>Follow every site issue from its first report to resolution, with people and places in one clear workspace.</p>
        </div>

        <div className="map-preview" aria-label="Illustrative map preview of the GeoAssist workflow">
          <svg className="map-art" viewBox="0 0 700 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="700" height="400" fill="#e8f0e9" />
            <path d="M-20 60c120 70 145-35 270-20 90 12 120 77 220 38 110-43 169-22 260 21v-110H-20Z" fill="#d7e9e0" />
            <path d="M-20 380c100-60 160-65 250-15 68 38 132-15 203-55 89-51 155-18 297 13v95H-20Z" fill="#d3e7de" />
            <g fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-20 180 120 125 220 170 350 92 500 132 730 75" />
              <path d="M-20 290 145 245 258 270 380 215 530 245 730 218" />
              <path d="M65-20 110 95 155 220 220 420" />
              <path d="M330-20 310 90 340 190 380 420" />
              <path d="M565-20 520 100 535 238 485 420" />
            </g>
            <g fill="none" stroke="#cbdcd1" strokeWidth="1.5" strokeLinecap="round">
              <path d="M-20 180 120 125 220 170 350 92 500 132 730 75" />
              <path d="M-20 290 145 245 258 270 380 215 530 245 730 218" />
              <path d="M65-20 110 95 155 220 220 420" />
              <path d="M330-20 310 90 340 190 380 420" />
              <path d="M565-20 520 100 535 238 485 420" />
            </g>
            <path d="M205 260c55-39 91-20 126-45 40-29 48-62 95-63 28-1 45 13 68 2" fill="none" stroke="#17694b" strokeWidth="6" strokeLinecap="round" />
            <circle cx="205" cy="260" r="12" fill="#fff" stroke="#17694b" strokeWidth="5" />
            <circle cx="494" cy="154" r="12" fill="#17694b" stroke="#fff" strokeWidth="5" />
          </svg>
          <div className="map-heading"><strong>Map-first workspace</strong><span>Illustrative preview</span></div>
          <span className="map-label map-label-site">Reported site</span>
          <span className="map-label map-label-tech">Technician</span>
          <div className="map-steps"><span>Report</span><i /><span>Assign</span><i /><span>Resolve</span></div>
        </div>
        <p className="visual-footer">Sites · Breakdowns · Missions</p>
      </section>

      <main className="form-panel">
        <div className="panel-top"><span>GeoAssist workspace</span><span>Client &amp; technician access</span></div>
        <div className="form-content">
            <form className="login-form" onSubmit={handleLogin}>
              <h2>Welcome back.</h2>
              <p className="form-intro">Sign in to keep your sites, breakdowns and missions moving.</p>
              <div className="form-fields">
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" autoComplete="username" placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
                <label htmlFor="password">Password</label>
                <input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Sign in to GeoAssist"}
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </form>
        </div>
        <p className={status === "Backend connected" ? "api-status online" : "api-status"} role="status"><span aria-hidden="true" />{status}</p>
      </main>
    </div>
  );
}

export default App;
