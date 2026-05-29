const expressionEl = document.querySelector("#expression");
const resultEl = document.querySelector("#result");
const keys = [...document.querySelectorAll(".key")];

const operators = new Set(["+", "-", "*", "/", "%"]);
let expression = "";
let justEvaluated = false;

function formatExpression(value) {
  return value
    .replaceAll("*", "x")
    .replaceAll("/", "/")
    .replaceAll("-", "-")
    .replaceAll("+", "+");
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 10,
  }).format(Number(value.toPrecision(12)));
}

function updateDisplay(preview = true) {
  expressionEl.textContent = expression ? formatExpression(expression) : "0";

  if (!expression) {
    resultEl.textContent = "0";
    return;
  }

  if (!preview || operators.has(expression.at(-1))) {
    return;
  }

  const value = calculate(expression);
  if (value !== null) {
    resultEl.textContent = formatNumber(value);
  }
}

function calculate(input) {
  if (!/^[\d+\-*/%.() ]+$/.test(input)) {
    return null;
  }

  try {
    const normalized = input.replaceAll("%", "/100");
    const value = Function(`"use strict"; return (${normalized})`)();
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

function appendValue(value) {
  const last = expression.at(-1);

  if (justEvaluated && !operators.has(value)) {
    expression = "";
  }

  justEvaluated = false;

  if (operators.has(value)) {
    if (!expression && value !== "-") {
      return;
    }

    if (operators.has(last)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else if (value === ".") {
    const currentNumber = expression.split(/[+\-*/%]/).at(-1);
    if (currentNumber.includes(".")) {
      return;
    }
    expression += currentNumber ? "." : "0.";
  } else {
    expression += value;
  }

  updateDisplay();
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justEvaluated = false;
  updateDisplay();
}

function evaluateExpression() {
  if (!expression || operators.has(expression.at(-1))) {
    return;
  }

  const value = calculate(expression);
  if (value === null) {
    expressionEl.textContent = "Invalid expression";
    resultEl.textContent = "Error";
    expression = "";
    justEvaluated = true;
    return;
  }

  expressionEl.textContent = formatExpression(expression);
  resultEl.textContent = formatNumber(value);
  expression = String(Number(value.toPrecision(12)));
  justEvaluated = true;
}

function pressButton(button) {
  button.classList.add("is-pressed");
  window.setTimeout(() => button.classList.remove("is-pressed"), 120);
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { value, action } = button.dataset;
  pressButton(button);

  if (action === "clear") {
    clearAll();
  } else if (action === "delete") {
    deleteLast();
  } else if (action === "equals") {
    evaluateExpression();
  } else if (value) {
    appendValue(value);
  }
});

document.addEventListener("keydown", (event) => {
  const keyMap = {
    Enter: "=",
    Escape: "AC",
    Backspace: "DEL",
    x: "*",
    X: "*",
  };
  const key = keyMap[event.key] || event.key;

  if (/^\d$/.test(key) || ["+", "-", "*", "/", "%", "."].includes(key)) {
    event.preventDefault();
    appendValue(key);
  } else if (key === "=") {
    event.preventDefault();
    evaluateExpression();
  } else if (key === "AC") {
    event.preventDefault();
    clearAll();
  } else if (key === "DEL") {
    event.preventDefault();
    deleteLast();
  }

  const button = keys.find(
    (item) => item.dataset.value === key || item.textContent.trim() === key,
  );
  if (button) {
    pressButton(button);
  }
});

updateDisplay();
