const EXAMPLES = [
  {
    title: "NameError in Python",
    description: "Misspelled variable name in a function",
    language: "python",
    tag: "Python",
    code: `def calculate_total(prices, tax_rate):
    subtotal = sum(prices)
    total = subtotl * (1 + tax_rate)  # bug here
    return total

prices = [10.99, 25.50, 3.75]
print(calculate_total(prices, 0.08))`,
    error: `Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(calculate_total(prices, 0.08))
  File "main.py", line 3, in calculate_total
    total = subtotl * (1 + tax_rate)
NameError: name 'subtotl' is not defined`,
  },
  {
    title: "TypeError in JavaScript",
    description: "Cannot read property of undefined",
    language: "javascript",
    tag: "JavaScript",
    code: `function getUserDisplayName(user) {
  return user.profile.displayName.toUpperCase();
}

const users = [
  { id: 1, profile: { displayName: "Alice" } },
  { id: 2, profile: null },
];

users.forEach(u => {
  console.log(getUserDisplayName(u));
});`,
    error: `TypeError: Cannot read properties of null (reading 'displayName')
    at getUserDisplayName (app.js:2:29)
    at app.js:10:15`,
  },
  {
    title: "IndexError in Python",
    description: "Off-by-one error in loop iteration",
    language: "python",
    tag: "Python",
    code: `def find_pairs(numbers, target):
    pairs = []
    for i in range(len(numbers)):
        for j in range(i, len(numbers)):
            if numbers[i] + numbers[j] == target:
                pairs.append((numbers[i], numbers[j]))
    return pairs

result = find_pairs([1, 2, 3, 4, 5], 6)
print(result)`,
    error: `The code runs but returns wrong results — it includes pairs where an element is paired with itself. For example, (3, 3) is returned even though 3 appears only once.`,
  },
];

export default function ExampleCards({ onSelect }) {
  return (
    <div className="examples-section">
      <div className="examples-label">Try an example</div>
      <div className="examples-grid">
        {EXAMPLES.map((example, idx) => (
          <div key={idx} className="example-card" onClick={() => onSelect(example)}>
            <span className="tag">{example.tag}</span>
            <h4>{example.title}</h4>
            <p>{example.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
