
const display = document.getElementById("display");
const buttons = document.querySelector(".buttons");

let expression = "";
let justCalculated = false;
let calculatorReady = false;

// Wait until the C++ WebAssembly module is ready
Module.onRuntimeInitialized = function () {
    calculatorReady = true;
    console.log("C++ Calculator is ready!");
};

buttons.addEventListener("click", function (event) {
    const button = event.target;

    if (button.tagName !== "BUTTON") return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (action === "clear") {
        expression = "";
        display.value = "";
        justCalculated = false;
        return;
    }

    if (action === "delete") {
        expression = expression.slice(0, -1);
        display.value = expression;
        justCalculated = false;
        return;
    }

    if (action === "calculate") {
        calculateResult();
        return;
    }

    if (value !== undefined) {
        if (justCalculated && /[0-9.]/.test(value)) {
            expression = "";
        }

        justCalculated = false;

        if (value === ".") {
            const currentNumber = expression.split(/[+\-*/]/).pop();

            if (currentNumber.includes(".")) return;

            if (currentNumber === "") {
                expression += "0";
                display.value = expression;
                return;
            }
        }

        expression += value;
        display.value = expression;
    }
});

function calculateResult() {
    if (!expression) return;

    if (!calculatorReady) {
        display.value = "Loading...";
        return;
    }

    // Only allow numbers, operators, decimal points and spaces
    if (!/^[0-9+\-*/. ]+$/.test(expression)) {
        display.value = "Invalid input";
        expression = "";
        justCalculated = true;
        return;
    }

    try {
        // Call the C++ calculate() function through WebAssembly
        const result = Module.ccall(
            "calculate",
            "number",
            ["string"],
            [expression]
        );

        if (!Number.isFinite(result)) {
            display.value = "Math Error";
            expression = "";
            justCalculated = true;
            return;
        }

        expression = String(Number(result.toPrecision(12)));
        display.value = expression;
        justCalculated = true;

    } catch (error) {
        console.error(error);
        display.value = "Calculation Error";
        expression = "";
        justCalculated = true;
    }
}
