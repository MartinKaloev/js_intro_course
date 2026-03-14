// app.js
// ═══════════════════════════════════════════════════════════════
// EN: JavaScript controls how the page BEHAVES.
//     "Variables" store data. "Functions" group instructions.
//     This file is linked to index.html via <script src="app.js">
// BG: JavaScript контролира поведението на страницата.
//     "Променливи" съхраняват данни. "Функции" групират инструкции.
// ═══════════════════════════════════════════════════════════════


// ── STATE / СЪСТОЯНИЕ ───────────────────────────────────────────
// EN: These variables remember what the calculator is doing.
// BG: Тези променливи помнят текущото положение на калкулатора.

let currentInput   = "";    // digits being typed / въвежданите цифри
let firstNumber    = null;  // first operand / първото число
let operator       = null;  // chosen operator / избраният оператор
let justCalculated = false; // did we just press = ? / натиснахме ли = ?

// history is a JSON array — it stores every calculation as an object
// history е JSON масив — съхранява всяко изчисление като обект
let history = [];


// ── DOM ELEMENTS ─────────────────────────────────────────────────
// EN: We grab the HTML elements once so we can update them later.
// BG: Взимаме HTML елементите веднъж, за да ги обновяваме по-лесно.

const displayEl    = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const jsonOutputEl = document.getElementById("json-output");
const historyCount = document.getElementById("history-count");


// ── FUNCTION: appendNumber ───────────────────────────────────────
// EN: Called when a number button is clicked.
// BG: Извиква се при натискане на цифра.

function appendNumber(num) {
  if (justCalculated) { currentInput = ""; justCalculated = false; }
  if (currentInput.length >= 12) return;
  currentInput += num;
  displayEl.className = "";
  displayEl.textContent = currentInput;
}


// ── FUNCTION: appendDecimal ──────────────────────────────────────
function appendDecimal() {
  if (justCalculated) { currentInput = "0"; justCalculated = false; }
  if (currentInput === "") currentInput = "0";
  if (currentInput.includes(".")) return; // allow only one dot / само една точка
  currentInput += ".";
  displayEl.textContent = currentInput;
}


// ── FUNCTION: setOperator ────────────────────────────────────────
// EN: Called when +, −, ÷ (or × after Task 1) is clicked.
// BG: Извиква се при натискане на оператор.

function setOperator(op) {
  if (currentInput === "" && firstNumber === null) return;
  if (firstNumber !== null && currentInput !== "") calculate(true);
  firstNumber  = parseFloat(currentInput || firstNumber);
  operator     = op;
  currentInput = "";
  justCalculated = false;
  expressionEl.textContent = firstNumber + " " + op;
}


// ── FUNCTION: calculate ──────────────────────────────────────────
// EN: Performs the calculation when = is pressed.
//     "switch" checks operator and runs the matching case block.
// BG: Извършва изчислението при = .
//     "switch" проверява оператора и изпълнява съответния блок.

function calculate(silent = false) {
  if (firstNumber === null || operator === null || currentInput === "") return;

  const a = firstNumber;
  const b = parseFloat(currentInput);
  let result;

  switch (operator) {
    case "+":
      result = a + b;
      break;

    case "−":
      result = a - b;
      break;

    case "÷":
      // ────────────────────────────────────────────────────────
      // [TASK 3 / ЗАДАЧА 3]
      // EN: Add a check here → if (b === 0) { showError(...); return; }
      // BG: Добави проверка → if (b === 0) { showError(...); return; }
      // ────────────────────────────────────────────────────────
      result = a / b;
      break;

    // ────────────────────────────────────────────────────────
    // [TASK 1 / ЗАДАЧА 1] — Add multiplication case here
    // EN: case "×": result = a * b; break;
    // BG: case "×": result = a * b; break;
    // ────────────────────────────────────────────────────────

    // ────────────────────────────────────────────────────────
    // [TASK 2 / ЗАДАЧА 2] — Add modulo case here
    // EN: case "%": result = a % b; break;
    //     Modulo = remainder of division → 10 % 3 = 1
    // BG: Остатък от деление → 10 % 3 = 1
    // ────────────────────────────────────────────────────────

    default:
      return;
  }

  // Fix floating point issues (e.g. 0.1 + 0.2 = 0.30000000004)
  result = parseFloat(result.toFixed(10));

  expressionEl.textContent = `${a} ${operator} ${b} =`;
  displayEl.textContent    = result;
  displayEl.className      = "";

  if (!silent) saveToHistory(a, operator, b, result);

  firstNumber    = result;
  currentInput   = String(result);
  operator       = null;
  justCalculated = true;
}


// ── FUNCTION: clearAll ───────────────────────────────────────────
function clearAll() {
  currentInput = ""; firstNumber = null; operator = null; justCalculated = false;
  displayEl.textContent    = "0";
  displayEl.className      = "";
  expressionEl.textContent = "—";
}


// ── FUNCTION: backspace ──────────────────────────────────────────
function backspace() {
  if (justCalculated) { clearAll(); return; }
  currentInput = currentInput.slice(0, -1); // remove last char / изтрий последния символ
  displayEl.textContent = currentInput || "0";
}


// ── FUNCTION: showError ──────────────────────────────────────────
// EN: Shows an error message in the display (used by Task 3).
// BG: Показва грешка на дисплея (използва се в Задача 3).

function showError(msg) {
  displayEl.textContent = msg;
  displayEl.className   = "error";
  currentInput = ""; firstNumber = null; operator = null; justCalculated = true;
}


// ═══════════════════════════════════════════════════════════════
// JSON SECTION / JSON СЕКЦИЯ
//
// EN: JSON (JavaScript Object Notation) is a text format for data.
//     An object looks like:   { "key": "value", "num": 42 }
//     An array looks like:    [ item1, item2, item3 ]
//
// BG: JSON е текстов формат за данни.
//     Обект изглежда така:    { "key": "value", "num": 42 }
//     Масив изглежда така:    [ item1, item2, item3 ]
// ═══════════════════════════════════════════════════════════════


// ── FUNCTION: saveToHistory ──────────────────────────────────────
// EN: Creates a JSON object for each calculation and adds it to history[].
// BG: Създава JSON обект за всяко изчисление и го добавя в history[].

function saveToHistory(a, op, b, result) {
  // This is a JavaScript object — the same structure as JSON
  // Това е JavaScript обект — същата структура като JSON
  const entry = {
    id:         history.length + 1,
    firstNumber:  a,
    operator:   op,
    secondNumber: b,
    result:     result,
    timestamp:  new Date().toLocaleTimeString()
  };

  history.push(entry); // add to array / добави към масива
  updateJsonDisplay();
}


// ── FUNCTION: updateJsonDisplay ──────────────────────────────────
// EN: Converts the history array to formatted JSON text and shows it.
//     JSON.stringify(data, null, 2) → turns JS data into JSON text
// BG: Превръща масива в JSON текст и го показва.
//     JSON.stringify(data, null, 2) → JS данните стават JSON текст

function updateJsonDisplay() {
  // JSON.stringify converts JavaScript to JSON string
  // JSON.stringify преобразува JavaScript в JSON низ
  jsonOutputEl.textContent = JSON.stringify(history, null, 2);

  const count = history.length;
  historyCount.textContent = count + (count === 1 ? " entry" : " entries");
}


// ════════════════════════════════════════════════════════════════
// [TASK 4 / ЗАДАЧА 4] — Copy JSON to clipboard / Копирай JSON
// EN: Add a button in index.html and write a copyJSON() function here.
//     Hint: navigator.clipboard.writeText(text)
// BG: Добави бутон в index.html и функция copyJSON() тук.
// ════════════════════════════════════════════════════════════════


// ════════════════════════════════════════════════════════════════
// [TASK 5 / ЗАДАЧА 5] — Keyboard support / Поддръжка на клавиатура
// EN: Add an event listener so typing works:
//     document.addEventListener("keydown", function(event) {
//       if (event.key >= "0" && event.key <= "9") appendNumber(event.key);
//       if (event.key === "Enter") calculate();
//       // add more keys here...
//     });
// BG: Добави слушател на събития за клавиатурно въвеждане.
// ════════════════════════════════════════════════════════════════
