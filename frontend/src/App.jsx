import { useState } from "react";
import CodeInput from "./components/CodeInput";
import ResultPanel from "./components/ResultPanel";

const API_URL = import.meta.env.VITE_API_URL ?? "/api/debug";

export default function App() {
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [language, setLanguage] = useState("auto");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  async function handleDebug() {
    if (!code.trim() && !errorMessage.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          error_message: errorMessage.trim(),
          language,
          session_id: sessionId,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || `Server error (${res.status})`);
      }

      const data = await res.json();
      setResult(data.response);
      setSessionId(data.session_id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleExample(example) {
    setCode(example.code);
    setErrorMessage(example.error);
    setLanguage(example.language);
    setResult(null);
    setError(null);
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon">DS</div>
            <div className="logo-text">
              Debug<span>Sense</span> <em>AI</em>
            </div>
          </div>
          <p className="header-tagline">
            Paste code or an error &mdash; get root cause + fix instantly
          </p>
          <div className="header-tags">
            <span className="tag">Gemini 2.5</span>
            <span className="tag">ADK</span>
            <span className="tag">Stack Overflow</span>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="workspace">
          <div className="workspace-left">
            <CodeInput
              code={code}
              setCode={setCode}
              errorMessage={errorMessage}
              setErrorMessage={setErrorMessage}
              language={language}
              setLanguage={setLanguage}
              onDebug={handleDebug}
              loading={loading}
              onExample={handleExample}
            />
          </div>
          <div className="workspace-right">
            <ResultPanel result={result} loading={loading} error={error} />
          </div>
        </div>
      </main>

      <footer className="footer">
        DebugSense AI &mdash; Google ADK &middot; Gemini &middot; Cloud Run
      </footer>
    </div>
  );
}
