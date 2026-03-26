const LANGUAGES = [
  "auto",
  "python",
  "javascript",
  "typescript",
  "java",
  "c",
  "cpp",
  "go",
  "rust",
  "ruby",
  "php",
  "swift",
  "kotlin",
];

const EXAMPLES = [
  {
    label: "NameError · Python",
    language: "python",
    code: `def calculate_total(prices, tax_rate):\n    subtotal = sum(prices)\n    total = subtotl * (1 + tax_rate)\n    return total\n\nprint(calculate_total([10.99, 25.50], 0.08))`,
    error: `NameError: name 'subtotl' is not defined`,
  },
  {
    label: "TypeError · JS",
    language: "javascript",
    code: `function getName(user) {\n  return user.profile.displayName.toUpperCase();\n}\nconsole.log(getName({ id: 1, profile: null }));`,
    error: `TypeError: Cannot read properties of null (reading 'displayName')`,
  },
  {
    label: "IndexError · Python",
    language: "python",
    code: `items = [1, 2, 3]\nprint(items[5])`,
    error: `IndexError: list index out of range`,
  },
];

export default function CodeInput({
  code,
  setCode,
  errorMessage,
  setErrorMessage,
  language,
  setLanguage,
  onDebug,
  loading,
  onExample,
}) {
  return (
    <div className="input-panel">
      <div className="input-panel-header">
        <h2>📝 Input</h2>
        <select
          className="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang === "auto"
                ? "🔍 Auto-detect"
                : lang.charAt(0).toUpperCase() + lang.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="input-fields">
        <div className="input-field">
          <label>
            Code <span className="optional">optional</span>
          </label>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={`def greet(name):\n    print("Hello " + nam)  # bug here`}
            spellCheck={false}
          />
        </div>
        <div className="input-field">
          <label>
            Error Message <span className="optional">optional</span>
          </label>
          <textarea
            value={errorMessage}
            onChange={(e) => setErrorMessage(e.target.value)}
            placeholder={`NameError: name 'nam' is not defined`}
            spellCheck={false}
          />
        </div>
      </div>

      <div className="examples-strip">
        <span className="examples-strip-label">Try:</span>
        {EXAMPLES.map((ex, i) => (
          <button key={i} className="example-chip" onClick={() => onExample(ex)}>
            {ex.label}
          </button>
        ))}
      </div>

      <div className="input-panel-footer">
        <span className="char-count">{(code + errorMessage).length} chars</span>
        <button
          className="btn-debug"
          onClick={onDebug}
          disabled={loading || (!code.trim() && !errorMessage.trim())}
        >
          {loading ? (
            <>
              <span className="spinner" /> Analyzing...
            </>
          ) : (
            <>🔬 Debug This</>
          )}
        </button>
      </div>
    </div>
  );
}
