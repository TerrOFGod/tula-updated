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
var KEYWORDS = new Set([
    'Entity', 'State', 'Event', 'Rule',
    'Requires', 'Effect', 'Target', 'When',
    'Enum', 'Int', 'List'
]);
var SYMBOLS = [
    '+=', '-=', '*=', '/=', '>=', '<=', '==', '!=', '->',
    '{', '}', '(', ')', '[', ']', ':', '.', '=', '>', '<', '∧', '∨', ',', '+', '-', '*', '/'
];
var SpecLexer = /** @class */ (function () {
    function SpecLexer(input) {
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.input = input;
    }
    SpecLexer.prototype.tokenize = function () {
        var tokens = [];
        var token = this.nextToken();
        while (token.type !== TokenType.EOF) {
            tokens.push(token);
            token = this.nextToken();
        }
        tokens.push(token); // Push EOF
        return tokens;
    };
    SpecLexer.prototype.nextToken = function () {
        this.skipWhitespace();
        if (this.position >= this.input.length) {
            return this.createToken(TokenType.EOF, '');
        }
        var char = this.input[this.position];
        // Numbers
        if (/[0-9]/.test(char)) {
            return this.readNumber();
        }
        // Identifiers and Keywords
        if (/[A-Za-z_]/.test(char)) {
            return this.readIdentifier();
        }
        // Symbols (multi-char first)
        for (var _i = 0, SYMBOLS_1 = SYMBOLS; _i < SYMBOLS_1.length; _i++) {
            var sym = SYMBOLS_1[_i];
            if (this.input.startsWith(sym, this.position)) {
                var token = this.createToken(TokenType.Symbol, sym);
                this.advance(sym.length);
                return token;
            }
        }
        throw new Error("Unexpected character '".concat(char, "' at line ").concat(this.line, ", column ").concat(this.column));
    };
    SpecLexer.prototype.readNumber = function () {
        var startCol = this.column;
        var value = '';
        while (this.position < this.input.length && /[0-9\.]/.test(this.input[this.position])) {
            value += this.input[this.position];
            this.advance(1);
        }
        return { type: TokenType.Number, value: value, line: this.line, column: startCol };
    };
    SpecLexer.prototype.readIdentifier = function () {
        var startCol = this.column;
        var value = '';
        while (this.position < this.input.length && /[A-Za-z0-9_]/.test(this.input[this.position])) {
            value += this.input[this.position];
            this.advance(1);
        }
        var type = KEYWORDS.has(value) ? TokenType.Keyword : TokenType.Identifier;
        return { type: type, value: value, line: this.line, column: startCol };
    };
    SpecLexer.prototype.skipWhitespace = function () {
        while (this.position < this.input.length) {
            var char = this.input[this.position];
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
    };
    SpecLexer.prototype.advance = function (count) {
        this.position += count;
        this.column += count;
    };
    SpecLexer.prototype.createToken = function (type, value) {
        return { type: type, value: value, line: this.line, column: this.column };
    };
    return SpecLexer;
}());
exports.SpecLexer = SpecLexer;
