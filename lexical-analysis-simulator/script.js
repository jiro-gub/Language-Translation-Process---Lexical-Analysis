/**
 * INTERACTIVE LEXICAL ANALYSIS SIMULATOR
 * Core Tokenizer Logic
 */

const TOKEN_TYPES = {
    KEYWORD: 'KEYWORD',
    IDENTIFIER: 'IDENTIFIER',
    NUMBER: 'NUMBER',
    OPERATOR: 'OPERATOR',
    DELIMITER: 'DELIMITER',
    STRING: 'STRING',
    COMMENT: 'COMMENT',
    ERROR: 'ERROR'
};

const KEYWORDS = new Set([
    'if', 'else', 'for', 'while', 'print', 'def', 'return',
    'class', 'import', 'from', 'in', 'range'
]);

const OPERATORS = new Set([
    '==', '!=', '<=', '>=', '+', '-', '*', '/', '=', '<', '>', '%'
]);

const DELIMITERS = new Set([
    '(', ')', '[', ']', '{', '}', ':', ',', '.'
]);

/**
 * Detects if a value is a keyword.
 */
function detectKeyword(value) {
    return KEYWORDS.has(value);
}

/**
 * Detects if a character starts an identifier.
 */
function isAlpha(char) {
    return /[a-zA-Z_]/.test(char);
}

/**
 * Detects if a character is alphanumeric.
 */
function isAlphaNumeric(char) {
    return /[a-zA-Z0-9_]/.test(char);
}

/**
 * Detects if a character is a digit.
 */
function isDigit(char) {
    return /[0-9]/.test(char);
}

/**
 * Tokenizes the input source code using modular detection logic.
 */
function tokenize(input) {
    const tokens = [];
    let current = 0;
    let line = 1;
    let column = 1;

    while (current < input.length) {
        let char = input[current];

        // Handle Whitespace
        if (/\s/.test(char)) {
            if (char === '\n') {
                line++;
                column = 1;
            } else {
                column++;
            }
            current++;
            continue;
        }

        // Handle Comments (#)
        if (char === '#') {
            let value = '';
            const startCol = column;
            while (current < input.length && input[current] !== '\n') {
                value += input[current];
                current++;
                column++;
            }
            tokens.push({ type: TOKEN_TYPES.COMMENT, value, line, column: startCol });
            continue;
        }

        // Handle Numbers and Invalid Identifiers starting with digits
        if (isDigit(char)) {
            const token = detectNumber(input, current, line, column);
            tokens.push(token);
            const len = token.value.length;
            current += len;
            column += len;
            continue;
        }

        // Handle Identifiers and Keywords
        if (isAlpha(char)) {
            const token = detectIdentifier(input, current, line, column);
            tokens.push(token);
            const len = token.value.length;
            current += len;
            column += len;
            continue;
        }

        // Handle Strings ("" or '')
        if (char === '"' || char === "'") {
            const token = detectString(input, current, line, column);
            tokens.push(token);
            const len = token.value.length;
            current += len;
            column += len;
            continue;
        }

        // Handle Operators
        const operatorToken = detectOperator(input, current, line, column);
        if (operatorToken) {
            tokens.push(operatorToken);
            const len = operatorToken.value.length;
            current += len;
            column += len;
            continue;
        }

        // Handle Delimiters
        if (DELIMITERS.has(char)) {
            tokens.push({ type: TOKEN_TYPES.DELIMITER, value: char, line, column });
            current++;
            column++;
            continue;
        }

        // Handle Unknown Symbols
        tokens.push({ type: TOKEN_TYPES.ERROR, value: char, line, column, message: `Unknown symbol '${char}'` });
        current++;
        column++;
    }

    return tokens;
}

function detectNumber(input, current, line, column) {
    let value = '';
    let i = current;
    let hasDot = false;
    const startCol = column;

    while (i < input.length && (isDigit(input[i]) || (input[i] === '.' && !hasDot && isDigit(input[i+1])))) {
        if (input[i] === '.') hasDot = true;
        value += input[i];
        i++;
    }

    // Check for invalid identifier starting with digit
    if (i < input.length && isAlpha(input[i])) {
        while (i < input.length && isAlphaNumeric(input[i])) {
            value += input[i];
            i++;
        }
        return { type: TOKEN_TYPES.ERROR, value, line, column: startCol, message: `Invalid identifier '${value}' (cannot start with a digit)` };
    }

    return { type: TOKEN_TYPES.NUMBER, value, line, column: startCol };
}

function detectIdentifier(input, current, line, column) {
    let value = '';
    let i = current;
    const startCol = column;

    while (i < input.length && isAlphaNumeric(input[i])) {
        value += input[i];
        i++;
    }

    const type = detectKeyword(value) ? TOKEN_TYPES.KEYWORD : TOKEN_TYPES.IDENTIFIER;
    return { type, value, line, column: startCol };
}

function detectString(input, current, line, column) {
    const quote = input[current];
    let value = quote;
    let i = current + 1;
    const startCol = column;
    let closed = false;

    while (i < input.length) {
        if (input[i] === quote) {
            value += input[i];
            closed = true;
            break;
        }
        if (input[i] === '\n') break;
        value += input[i];
        i++;
    }

    if (closed) {
        return { type: TOKEN_TYPES.STRING, value, line, column: startCol };
    } else {
        return { type: TOKEN_TYPES.ERROR, value, line, column: startCol, message: `Unclosed string starting with ${quote}` };
    }
}

function detectOperator(input, current, line, column) {
    const twoChars = input.substring(current, current + 2);
    if (OPERATORS.has(twoChars)) {
        return { type: TOKEN_TYPES.OPERATOR, value: twoChars, line, column };
    }
    const char = input[current];
    if (OPERATORS.has(char)) {
        return { type: TOKEN_TYPES.OPERATOR, value: char, line, column };
    }
    return null;
}

/**
 * UI Rendering and Interactivity
 */

let allTokens = [];
let displayedTokens = [];
let currentStepIndex = -1;

// Global variables for UI elements
let codeInput, lineNumbers, tokenTableBody, tokenVisualization, errorPanel, errorList, tokenSearch;
let statKeywords, statIdentifiers, statNumbers, statOperators, statStrings, statErrors, statTotal;
let stepInfo, infoLexeme, infoType, infoLine, infoCol;

// Wrap DOM-dependent code in a check
if (typeof document !== 'undefined') {
    initUI();
}

function initUI() {
    // DOM Elements
    codeInput = document.getElementById('code-input');
    lineNumbers = document.getElementById('line-numbers');
    tokenTableBody = document.getElementById('token-table-body');
    tokenVisualization = document.getElementById('token-visualization');
    errorPanel = document.getElementById('error-panel');
    errorList = document.getElementById('error-list');
    tokenSearch = document.getElementById('token-search');

    // Stat Elements
    statKeywords = document.getElementById('stat-keywords');
    statIdentifiers = document.getElementById('stat-identifiers');
    statNumbers = document.getElementById('stat-numbers');
    statOperators = document.getElementById('stat-operators');
    statStrings = document.getElementById('stat-strings');
    statErrors = document.getElementById('stat-errors');
    statTotal = document.getElementById('stat-total');

    // Step Info Elements
    stepInfo = document.getElementById('step-info');
    infoLexeme = document.getElementById('info-lexeme');
    infoType = document.getElementById('info-type');
    infoLine = document.getElementById('info-line');
    infoCol = document.getElementById('info-col');

    const samples = [
        `x = 5\ny = 3\nresult = x + y`,
        `for i in range(5):\n    print(i)`,
        `name = "Hello World"`
    ];

    document.getElementById('btn-analyze').addEventListener('click', () => {
        const code = codeInput.value;
        allTokens = tokenize(code);
        displayedTokens = [...allTokens];
        currentStepIndex = -1;
        stepInfo.classList.add('hidden');

        renderAll(allTokens);
    });

    document.getElementById('btn-clear').addEventListener('click', () => {
        codeInput.value = '';
        updateLineNumbers();
        allTokens = [];
        displayedTokens = [];
        currentStepIndex = -1;
        stepInfo.classList.add('hidden');

        renderAll([]);
    });

    document.getElementById('btn-load-sample').addEventListener('click', () => {
        const randomSample = samples[Math.floor(Math.random() * samples.length)];
        codeInput.value = randomSample;
        updateLineNumbers();
        // Also clear tokens when loading new sample
        allTokens = [];
        displayedTokens = [];
        currentStepIndex = -1;
        stepInfo.classList.add('hidden');
        renderAll([]);
    });

    document.getElementById('btn-next-token').addEventListener('click', () => {
        const code = codeInput.value;

        // If we just started or code changed, re-tokenize
        if (allTokens.length === 0 || currentStepIndex === -1) {
            allTokens = tokenize(code);
            currentStepIndex = -1;
            displayedTokens = [];
        }

        if (currentStepIndex < allTokens.length - 1) {
            currentStepIndex++;
            const token = allTokens[currentStepIndex];
            displayedTokens.push(token);

            // Show info panel
            stepInfo.classList.remove('hidden');
            infoLexeme.textContent = token.value;
            infoType.textContent = token.type;
            infoLine.textContent = token.line;
            infoCol.textContent = token.column;

            renderAll(displayedTokens);
        } else {
            alert("End of code reached.");
        }
    });

    codeInput.addEventListener('input', updateLineNumbers);
    codeInput.addEventListener('scroll', () => {
        lineNumbers.scrollTop = codeInput.scrollTop;
    });

    tokenSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = allTokens.filter(token =>
            token.value.toLowerCase().includes(query) ||
            token.type.toLowerCase().includes(query)
        );
        renderTable(filtered);
    });

    document.getElementById('btn-export-csv').addEventListener('click', () => {
        if (allTokens.length === 0) {
            alert("No tokens to export. Please analyze code first.");
            return;
        }
        exportCSV(allTokens);
    });
} // End initUI

/**
 * Renders the token table based on provided tokens.
 */
function renderTable(tokens) {
    if (!tokenTableBody) return;
    tokenTableBody.innerHTML = '';
    tokens.forEach(token => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><code>${escapeHtml(token.value)}</code></td>
            <td><span class="badge ${getTokenClass(token.type)}">${token.type}</span></td>
            <td>${token.line}</td>
            <td>${token.column}</td>
        `;
        tokenTableBody.appendChild(row);
    });
}

/**
 * Renders token cards in the visualization section.
 */
function renderVisualization(tokens) {
    if (!tokenVisualization) return;
    tokenVisualization.innerHTML = '';
    tokens.forEach(token => {
        const card = document.createElement('div');
        card.className = `token-card ${getTokenClass(token.type)}`;
        card.innerHTML = `
            <span class="lexeme">${escapeHtml(token.value)}</span>
            <span class="type">${token.type}</span>
        `;
        tokenVisualization.appendChild(card);
    });
}

/**
 * Renders errors in the error panel.
 */
function renderErrors(tokens) {
    if (!errorPanel || !errorList) return;
    const errors = tokens.filter(t => t.type === TOKEN_TYPES.ERROR);
    if (errors.length > 0) {
        errorPanel.classList.remove('hidden');
        errorList.innerHTML = '';
        errors.forEach(err => {
            const errDiv = document.createElement('div');
            errDiv.className = 'error-item';
            errDiv.innerHTML = `
                <strong>Lexical Error:</strong> ${err.message}<br>
                <small>Line ${err.line}, Column ${err.column}</small>
            `;
            errorList.appendChild(errDiv);
        });
    } else {
        errorPanel.classList.add('hidden');
    }
}

/**
 * Updates statistics counters.
 */
function updateStatistics(tokens) {
    if (!statTotal) return;
    const stats = {
        [TOKEN_TYPES.KEYWORD]: 0,
        [TOKEN_TYPES.IDENTIFIER]: 0,
        [TOKEN_TYPES.NUMBER]: 0,
        [TOKEN_TYPES.OPERATOR]: 0,
        [TOKEN_TYPES.STRING]: 0,
        [TOKEN_TYPES.ERROR]: 0,
        TOTAL: tokens.length
    };

    tokens.forEach(t => {
        if (stats[t.type] !== undefined) {
            stats[t.type]++;
        }
    });

    statKeywords.textContent = stats[TOKEN_TYPES.KEYWORD];
    statIdentifiers.textContent = stats[TOKEN_TYPES.IDENTIFIER];
    statNumbers.textContent = stats[TOKEN_TYPES.NUMBER];
    statOperators.textContent = stats[TOKEN_TYPES.OPERATOR];
    statStrings.textContent = stats[TOKEN_TYPES.STRING];
    statErrors.textContent = stats[TOKEN_TYPES.ERROR];
    statTotal.textContent = stats.TOTAL;
}

/**
 * Utility: Get CSS class for token type.
 */
function getTokenClass(type) {
    switch (type) {
        case TOKEN_TYPES.KEYWORD: return 'token-keyword';
        case TOKEN_TYPES.IDENTIFIER: return 'token-identifier';
        case TOKEN_TYPES.NUMBER: return 'token-number';
        case TOKEN_TYPES.OPERATOR: return 'token-operator';
        case TOKEN_TYPES.DELIMITER: return 'token-delimiter';
        case TOKEN_TYPES.STRING: return 'token-string';
        case TOKEN_TYPES.COMMENT: return 'token-comment';
        case TOKEN_TYPES.ERROR: return 'token-error';
        default: return '';
    }
}

/**
 * Utility: Escape HTML.
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Updates the line number sidebar.
 */
function updateLineNumbers() {
    if (!lineNumbers || !codeInput) return;
    const lines = codeInput.value.split('\n').length;
    let lineNumHtml = '';
    for (let i = 1; i <= lines; i++) {
        lineNumHtml += `<div>${i}</div>`;
    }
    lineNumbers.innerHTML = lineNumHtml;
}

/**
 * Helper to run all renderers.
 */
function renderAll(tokens) {
    renderTable(tokens);
    renderVisualization(tokens);
    renderErrors(tokens);
    updateStatistics(tokens);
}

/**
 * Exports tokens to CSV.
 */
function exportCSV(tokens) {
    let csvContent = "Lexeme,Token Type,Line Number,Column Number\n";

    tokens.forEach(token => {
        // Escape quotes in lexeme
        const escapedValue = `"${token.value.replace(/"/g, '""')}"`;
        csvContent += `${escapedValue},${token.type},${token.line},${token.column}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "tokens.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Sorts the token table.
 */
function sortTable(n) {
    const table = document.getElementById("token-table");
    let rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
    switching = true;
    dir = "asc";
    while (switching) {
        switching = false;
        rows = table.rows;
        for (i = 1; i < (rows.length - 1); i++) {
            shouldSwitch = false;
            x = rows[i].getElementsByTagName("TD")[n];
            y = rows[i + 1].getElementsByTagName("TD")[n];

            let xVal = x.textContent || x.innerText;
            let yVal = y.textContent || y.innerText;

            // Handle numeric sort for line and column
            if (n === 2 || n === 3) {
                xVal = parseInt(xVal);
                yVal = parseInt(yVal);
            } else {
                xVal = xVal.toLowerCase();
                yVal = yVal.toLowerCase();
            }

            if (dir == "asc") {
                if (xVal > yVal) {
                    shouldSwitch = true;
                    break;
                }
            } else if (dir == "desc") {
                if (xVal < yVal) {
                    shouldSwitch = true;
                    break;
                }
            }
        }
        if (shouldSwitch) {
            rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
            switching = true;
            switchcount ++;
        } else {
            if (switchcount == 0 && dir == "asc") {
                dir = "desc";
                switching = true;
            }
        }
    }
}

// Export for testing in Node.js environment if needed
if (typeof module !== 'undefined') {
    module.exports = { tokenize, TOKEN_TYPES };
}
