const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");

let expression = "";
let justEvaluated = false;

const symbols = { "*": "×", "/": "÷", "-": "−", "+": "+" };
const isOperator = (char) => "+-*/".includes(char);

// Work out the answer: × and ÷ first, then + and −
function calculate(text) {
  const clean = text.replace(/[+\-*/.]+$/, ""); // ignore a trailing operator
  if (!clean) return null;

  const tokens = clean.match(/^-?[\d.]+(e[+-]?\d+)?|[\d.]+(e[+-]?\d+)?|[+\-*/]/g);
  const terms = [Number(tokens[0])];

  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const number = Number(tokens[i + 1]);
    if (op === "+") terms.push(number);
    if (op === "-") terms.push(-number);
    if (op === "*") terms[terms.length - 1] *= number;
    if (op === "/") terms[terms.length - 1] /= number;
  }

  const total = terms.reduce((sum, n) => sum + n, 0);
  return Number(total.toPrecision(12)); // so 0.1 + 0.2 shows 0.3
}

function updateDisplay() {
  const pretty = (text) => text.replace(/(?<!e)[+\-*/]/g, (op) => ` ${symbols[op]} `);
  expressionEl.textContent = pretty(expression) || "0";

  // Real-time result
  const value = calculate(expression);
  const hasOperator = /[\d.][+\-*/]\d/.test(expression);
  resultEl.textContent = !hasOperator ? "" : Number.isFinite(value) ? `= ${value}` : "Cannot divide by zero";
}

function handleKey(key) {
  const last = expression.slice(-1);
  const currentNumber = expression.split(/[+\-*/]/).pop();

  if (key === "Escape") {
    expression = "";
  } else if (key === "Backspace") {
    expression = justEvaluated ? "" : expression.slice(0, -1);
  } else if (key === "Enter") {
    const value = calculate(expression);
    if (value === null || !Number.isFinite(value)) return;
    expression = String(value);
    updateDisplay();
    justEvaluated = true;
    return;
  } else if (isOperator(key)) {
    if (!expression || expression === "-") {
      if (key === "-") expression = "-"; // negative first number
    } else if (isOperator(last)) {
      expression = expression.slice(0, -1) + key;
    } else {
      expression += key;
    }
  } else { // digit or decimal point
    if (justEvaluated) expression = "";
    const number = justEvaluated ? "" : currentNumber;
    if (key === ".") {
      if (number.includes(".")) return;
      expression += number ? "." : "0.";
    } else if (number === "0") {
      expression = expression.slice(0, -1) + key;
    } else {
      expression += key;
    }
  }

  justEvaluated = false;
  updateDisplay();
}

// Mouse and touch
document.querySelector(".keys").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (button) handleKey(button.dataset.key);
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const aliases = { "=": "Enter", c: "Escape", C: "Escape", Delete: "Escape" };
  const key = aliases[e.key] || e.key;
  const button = document.querySelector(`button[data-key="${CSS.escape(key)}"]`);
  if (!button) return;
  e.preventDefault();
  handleKey(key);
  button.classList.add("pressed");
  setTimeout(() => button.classList.remove("pressed"), 100);
});