# Interactive Lexical Analysis Simulator

## Project Overview
The **Interactive Lexical Analysis Simulator** is an educational web application designed for Programming Languages and Compiler Design students. It demonstrates the first phase of a compiler: **Lexical Analysis (Tokenization)**.

The simulator takes source code as input and breaks it down into a stream of meaningful symbols called **Tokens**. It provides visual feedback, detailed token information, and error detection to help users understand how scanners process input.

## Features
- **Live Tokenization**: Convert code into tokens instantly.
- **Step-by-Step Mode**: Observe the scanning process one token at a time.
- **Visual Token Cards**: Color-coded representation of different token types.
- **Detailed Token Table**: View lexemes, types, and exact positions (line/column).
- **Error Detection**: Identifies unknown symbols, unclosed strings, and invalid identifiers.
- **Statistics**: Real-time counters for different token categories.
- **Search & Filter**: Easily find specific tokens in the output.
- **CSV Export**: Download the generated token table for further analysis.
- **Sample Programs**: Pre-loaded examples to get started quickly.
- **Responsive Design**: Works on Desktop, Tablet, and Mobile.

## Supported Token Types
- **KEYWORDS**: `if`, `else`, `for`, `while`, `print`, `def`, `return`, `class`, `import`, `from`, `in`, `range`.
- **IDENTIFIERS**: Variable names and function names (must start with a letter or underscore).
- **NUMBERS**: Integer and floating-point numbers.
- **OPERATORS**: Arithmetic (`+`, `-`, `*`, `/`, `%`) and Logical/Comparison (`=`, `==`, `!=`, `<`, `>`, `<=`, `>=`).
- **DELIMITERS**: `(`, `)`, `[`, `]`, `{`, `}`, `:`, `,`, `.`.
- **STRINGS**: Text enclosed in double (`"`) or single (`'`) quotes.
- **COMMENTS**: Single-line comments starting with `#`.

## How To Use
1. **Enter Code**: Type your code in the source code input area or click "Load Sample" to use a pre-defined program.
2. **Analyze**: Click "Analyze Code" to process the entire input at once.
3. **Step Through**: Use the "Next Token" button to see how the lexer identifies tokens sequentially.
4. **Explore**:
   - Check the **Token Visualization** for a quick overview.
   - Use the **Token Table** to see precise locations.
   - Look at **Statistics** to see the composition of your code.
5. **Errors**: If your code contains invalid symbols, they will appear in the **Lexical Errors** panel.
6. **Export**: Use the "Export CSV" button to save your token data.

## Educational Purpose
This tool is built to simplify the complex concepts of compiler construction. By visualizing the transition from raw characters to tokens, students can better grasp how compilers "see" code before it is parsed into an Abstract Syntax Tree (AST).

---
*Created as an educational project for Programming Languages studies.*
