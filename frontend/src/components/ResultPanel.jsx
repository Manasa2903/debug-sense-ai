import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function LoadingSkeleton() {
  return (
    <div className="loading-skeleton">
      {[1, 2, 3].map((section) => (
        <div key={section} className="skeleton-section">
          <div className="skeleton-line h-20 w-40" />
          <div className="skeleton-line w-100" />
          <div className="skeleton-line w-80" />
          <div className="skeleton-line w-60" />
          {section === 3 && <div className="skeleton-block" />}
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">🐛</div>
      <h3>Ready to Debug</h3>
      <p>
        Paste your code and error message above, then click "Debug This" to get an
        AI-powered analysis.
      </p>
    </div>
  );
}

export default function ResultPanel({ result, loading, error }) {
  let statusClass = "";
  let statusLabel = "";

  if (loading) {
    statusClass = "loading";
    statusLabel = "Analyzing";
  } else if (error) {
    statusClass = "error";
    statusLabel = "Error";
  } else if (result) {
    statusClass = "success";
    statusLabel = "Complete";
  }

  return (
    <div className="output-panel">
      <div className="output-header">
        <h2>
          <span>🧠</span> Analysis
        </h2>
        {statusLabel && (
          <span className={`output-status ${statusClass}`}>
            <span className="status-dot" />
            {statusLabel}
          </span>
        )}
      </div>

      {error && (
        <div className="error-display">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {loading && <LoadingSkeleton />}

      {!loading && !error && !result && <EmptyState />}

      {!loading && result && (
        <div className="output-body">
          <div className="markdown-output">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || "");
                  if (!inline && match) {
                    return (
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{
                          background: "#0a0b0f",
                          border: "1px solid #1f2233",
                          borderRadius: "10px",
                          padding: "1rem 1.25rem",
                          fontSize: "0.82rem",
                        }}
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    );
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {result}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
