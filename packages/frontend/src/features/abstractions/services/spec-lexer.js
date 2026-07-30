"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecLexer = exports.TokenType = void 0;
var TokenType;
(function (TokenType) {
    TokenType[TokenType["Keyword"] = 0] = "Keyword";
    TokenType[TokenType["Identifier"] = 1] = "Identifier";
    TokenType[TokenType["Number"] = 2] = "Number";
    TokenType[TokenType["Symbol"] = 3] = "Symbol";
    TokenType[TokenType["EOF"] = 4] = "EOF";
})(TokenType || (exports.TokenType = TokenType = {}));
const KEYWORDS = new Set([
    'Entity', 'State', 'Event', 'Rule',
    'Requires', 'Effect', 'Target', 'When',
    'Enum', 'Int', 'List'
]);
const SYMBOLS = [
    '+=', '-=', '*=', '/=', '>=', '<=', '==', '!=', '->',
    '{', '}', '(', ')', '[', ']', ':', '.', '=', '>', '<', '∧', '∨', ',', '+', '-', '*', '/'
];
class SpecLexer {
    constructor(input) {
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.input = input;
    }
    tokenize() {
        const tokens = [];
        let token = this.nextToken();
        while (token.type !== TokenType.EOF) {
            tokens.push(token);
            token = this.nextToken();
        }
        tokens.push(token); // Push EOF
        return tokens;
    }
    nextToken() {
        this.skipWhitespace();
        if (this.position >= this.input.length) {
            return this.createToken(TokenType.EOF, '');
        }
        const char = this.input[this.position];
        // Numbers
        if (/[0-9]/.test(char)) {
            return this.readNumber();
        }
        // Identifiers and Keywords
        if (/[A-Za-z_]/.test(char)) {
            return this.readIdentifier();
        }
        // Symbols (multi-char first)
        for (const sym of SYMBOLS) {
            if (this.input.startsWith(sym, this.position)) {
                const token = this.createToken(TokenType.Symbol, sym);
                this.advance(sym.length);
                return token;
            }
        }
        throw new Error(`Unexpected character '${char}' at line ${this.line}, column ${this.column}`);
    }
    readNumber() {
        const startCol = this.column;
        let value = '';
        while (this.position < this.input.length && /[0-9\.]/.test(this.input[this.position])) {
            value += this.input[this.position];
            this.advance(1);
        }
        return { type: TokenType.Number, value, line: this.line, column: startCol };
    }
    readIdentifier() {
        const startCol = this.column;
        let value = '';
        while (this.position < this.input.length && /[A-Za-z0-9_]/.test(this.input[this.position])) {
            value += this.input[this.position];
            this.advance(1);
        }
        const type = KEYWORDS.has(value) ? TokenType.Keyword : TokenType.Identifier;
        return { type, value, line: this.line, column: startCol };
    }
    skipWhitespace() {
        while (this.position < this.input.length) {
            const char = this.input[this.position];
            if (char === ' ' || char === '\t' || char === '\r') {
                this.advance(1);
            }
            else if (char === '\n') {
                this.position++;
                this.line++;
                this.column = 1;
            }
            else if (char === '/' && this.input[this.position + 1] === '/') {
                // Skip comment line
                while (this.position < this.input.length && this.input[this.position] !== '\n') {
                    this.advance(1);
                }
            }
            else {
                break;
            }
        }
    }
    advance(count) {
        this.position += count;
        this.column += count;
    }
    createToken(type, value) {
        return { type, value, line: this.line, column: this.column };
    }
}
exports.SpecLexer = SpecLexer;
