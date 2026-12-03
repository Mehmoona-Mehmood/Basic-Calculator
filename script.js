// =====================================================
//  Basic Calculator - script.js
//  Only Week 4 stuff: let/const, if/else, switch,
//  for loop, normal functions, basic DOM.
// =====================================================

// ---------- 1. VARIABLES ----------

// "let" = value can change later. These store the calculator's state.
let currentInput = "";      // the number the user is typing right now (kept as a string)
let previousValue = "";     // the first number, saved when an operator is pressed
let operator = "";          // "+", "-", "*", "/", "%" (empty string = no operator yet)
let justCalculated = false; // Boolean: true right after "=" is pressed
let lastExpression = "";    // text like "12 × 3 =" shown after calculating
let errorMessage = "";      // empty = no error, otherwise holds the error text

// "const" = value never changes after we set it.
const MAX_DIGITS = 12;      // stop the user from typing endless digits

// Grab the HTML elements we want to change (by id)
const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");

// Grab ALL buttons that have the class "key" (we get a list of buttons)
const allButtons = document.querySelectorAll(".key");


// ---------- 2. HELPER FUNCTIONS ----------

// Turns the operator we use in code ("*") into the nice symbol we show ("×").
// A switch compares one value against many cases.
function getSymbol(op) {
  switch (op) {
    case "*":
      return "×";
    case "/":
      return "÷";
    case "-":
      return "−";
    default:
      return op; // "+" and "%" look the same, so just return them
  }
}

// Redraws the screen based on the current variables.
// Call this every time something changes.
function updateDisplay() {
  // If there is an error, show "Error" big and the message small.
  if (errorMessage !== "") {
    resultDisplay.textContent = "Error";
    expressionDisplay.textContent = errorMessage;
    return;
  }

  // Big line: what the user is typing. If nothing typed yet, show the saved
  // number (after pressing an operator) or "0" at the very start.
  if (currentInput !== "") {
    resultDisplay.textContent = currentInput;
  } else if (previousValue !== "") {
    resultDisplay.textContent = previousValue;
  } else {
    resultDisplay.textContent = "0";
  }

  // Small line: shows the whole sum while the user types, like "12 × 3".
  // Right after pressing equals it shows "12 × 3 =".
  if (justCalculated) {
    expressionDisplay.textContent = lastExpression;
  } else if (operator !== "") {
    let text = previousValue + " " + getSymbol(operator);
    // If the user already started typing the second number, add it too
    if (currentInput !== "") {
      text = text + " " + currentInput;
    }
    expressionDisplay.textContent = text;
  } else {
    expressionDisplay.textContent = "";
  }
}

// Puts an error on the screen (used for divide by zero)
function showError(message) {
  errorMessage = message;
}


// ---------- 3. BUTTON ACTIONS ----------

// Resets everything back to the starting state ("C" button)
function clearAll() {
  currentInput = "";
  previousValue = "";
  operator = "";
  justCalculated = false;
  lastExpression = "";
  errorMessage = "";
}

// Runs when a number button (0-9) is pressed
function appendNumber(digit) {
  // If we just showed a result, start a brand new calculation
  if (justCalculated) {
    clearAll();
  }

  // Don't allow more than MAX_DIGITS characters
  if (currentInput.length >= MAX_DIGITS) {
    return;
  }

  // Avoid numbers like "007": if we only have "0", replace it
  if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput === "-0") {
    currentInput = "-" + digit;
  } else {
    currentInput = currentInput + digit; // join the new digit at the end
  }
}

// Runs when the "." button is pressed
function appendDecimal() {
  if (justCalculated) {
    clearAll();
  }

  // Only one decimal point is allowed in a number
  if (currentInput.indexOf(".") !== -1) {
    return;
  }

  if (currentInput === "") {
    currentInput = "0.";        // "." first becomes "0."
  } else if (currentInput === "-") {
    currentInput = "-0.";
  } else {
    currentInput = currentInput + ".";
  }
}

// Runs when + - * / % is pressed
function chooseOperator(op) {
  // Right after "=", the result becomes the first number of the next calculation
  justCalculated = false;

  if (currentInput === "" && previousValue === "") {
    // Nothing typed yet. Allow "-" so the user can start a negative number.
    if (op === "-") {
      currentInput = "-";
    }
    return;
  }

  // Only a minus sign typed so far, that is not a real number yet
  if (currentInput === "-") {
    return;
  }

  if (currentInput === "" && previousValue !== "") {
    // User pressed two operators in a row: just swap the operator
    operator = op;
  } else if (previousValue !== "" && operator !== "") {
    // Chained calculation like 2 + 3 + ...  -> calculate 2 + 3 first
    const answer = calculate();
    if (errorMessage !== "") {
      return; // calculate() found an error, stop here
    }
    previousValue = String(answer);
    currentInput = "";
    operator = op;
  } else {
    // Normal case: save the typed number and remember the operator
    previousValue = currentInput;
    currentInput = "";
    operator = op;
  }
}

// Does the actual maths. Returns the answer as a number.
// Uses a switch on the operator, and if/else for error handling.
function calculate() {
  // Our variables are strings, so convert them to real numbers first
  const firstNumber = Number(previousValue);
  const secondNumber = Number(currentInput);
  let answer = 0;

  switch (operator) {
    case "+":
      answer = firstNumber + secondNumber;
      break;

    case "-":
      answer = firstNumber - secondNumber;
      break;

    case "*":
      answer = firstNumber * secondNumber;
      break;

    case "/":
      // Error handling: you can't divide by zero
      if (secondNumber === 0) {
        showError("Cannot divide by zero");
        return 0;
      } else {
        answer = firstNumber / secondNumber;
      }
      break;

    case "%":
      // Modulus is also a division, so zero is not allowed here either
      if (secondNumber === 0) {
        showError("Cannot divide by zero");
        return 0;
      } else {
        answer = firstNumber % secondNumber;
      }
      break;

    default:
      answer = secondNumber;
  }

  // Fix tiny decimal mistakes, e.g. 0.1 + 0.2 = 0.30000000000000004
  answer = Math.round(answer * 10000000000) / 10000000000;

  return answer;
}

// Runs when "=" is pressed
function pressEquals() {
  // Need a first number, an operator AND a second number. Otherwise do nothing.
  if (operator === "" || currentInput === "" || currentInput === "-") {
    return;
  }

  const answer = calculate();

  // If calculate() set an error, stop here (the screen will show it)
  if (errorMessage !== "") {
    return;
  }

  // Save the full expression text before we clear the variables
  lastExpression = previousValue + " " + getSymbol(operator) + " " + currentInput + " =";

  // The answer becomes the current number so the user can keep going
  currentInput = String(answer);
  previousValue = "";
  operator = "";
  justCalculated = true;
}

// Runs when "⌫" is pressed: removes the last digit
function backspace() {
  if (justCalculated) {
    // Nothing to edit in a finished result, so just reset
    clearAll();
  } else if (currentInput !== "") {
    // slice(0, length - 1) keeps everything except the last character
    currentInput = currentInput.slice(0, currentInput.length - 1);
  } else if (operator !== "") {
    // User pressed operator by mistake: go back and edit the first number
    currentInput = previousValue;
    previousValue = "";
    operator = "";
  }
}


// ---------- 4. HANDLING BUTTON CLICKS ----------

// This one function runs for EVERY button click.
// "event.currentTarget.value" tells us which button was clicked.
function handleButtonClick(event) {
  const value = event.currentTarget.value;

  // If the screen is showing an error, wipe it before doing anything new
  if (errorMessage !== "") {
    clearAll();
  }

  // Digit buttons: a single character between "0" and "9"
  if (value >= "0" && value <= "9") {
    appendNumber(value);
  } else {
    // Every other button
    switch (value) {
      case ".":
        appendDecimal();
        break;
      case "C":
        clearAll();
        break;
      case "backspace":
        backspace();
        break;
      case "=":
        pressEquals();
        break;
      case "+":
      case "-":
      case "*":
      case "/":
      case "%":
        chooseOperator(value); // all 5 operators share the same function
        break;
    }
  }

  // After any change, redraw the screen
  updateDisplay();
}


// ---------- 5. START THE APP ----------

// A for loop goes through every button and gives it a click listener.
for (let i = 0; i < allButtons.length; i++) {
  allButtons[i].addEventListener("click", handleButtonClick);
}

// Draw the screen once so it starts with "0"
updateDisplay();
