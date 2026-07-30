export enum TokenType {
  Keyword,
  Identifier,
  Number,
  Symbol,
  EOF
}

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
}

const KEYWORDS = new Set([
  'Entity', 'State', 'Event', 'Rule',
  'Requires', 'Effect', 'Target', 'When',
  'Enum', 'Int', 'List'
]);

const SYMBOLS = [
  '+=', '-=', '*=', '/=', '>=', '<=', '==', '!=', '->',
  '{', '}', '(', ')', '[', ']', ':', '.', '=', '>', '<', '∧', '∨', ',', '+', '-', '*', '/'
];

export class SpecLexer {
  private input: string;
  private position: number = 0;
  private line: number = 1;
  private column: number = 1;

  constructor(input: string) {
    this.input = input;
  }

  public tokenize(): Token[] {
    const tokens: Token[] = [];
    let token = this.nextToken();
    while (token.type !== TokenType.EOF) {
      tokens.push(token);
      token = this.nextToken();
    }
    tokens.push(token); // Push EOF
    return tokens;
  }

  private nextToken(): Token {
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

  private readNumber(): Token {
    const startCol = this.column;
    let value = '';
    while (this.position < this.input.length && /[0-9\.]/.test(this.input[this.position])) {
      value += this.input[this.position];
      this.advance(1);
    }
    return { type: TokenType.Number, value, line: this.line, column: startCol };
  }

  private readIdentifier(): Token {
    const startCol = this.column;
    let value = '';
    while (this.position < this.input.length && /[A-Za-z0-9_]/.test(this.input[this.position])) {
      value += this.input[this.position];
      this.advance(1);
    }

    const type = KEYWORDS.has(value) ? TokenType.Keyword : TokenType.Identifier;
    return { type, value, line: this.line, column: startCol };
  }

  private skipWhitespace(): void {
    while (this.position < this.input.length) {
      const char = this.input[this.position];
      if (char === ' ' || char === '\t' || char === '\r') {
        this.advance(1);
      } else if (char === '\n') {
        this.position++;
        this.line++;
        this.column = 1;
      } else if (char === '/' && this.input[this.position + 1] === '/') {
        // Skip comment line
        while (this.position < this.input.length && this.input[this.position] !== '\n') {
          this.advance(1);
        }
      } else {
        break;
      }
    }
  }

  private advance(count: number): void {
    this.position += count;
    this.column += count;
  }

  private createToken(type: TokenType, value: string): Token {
    return { type, value, line: this.line, column: this.column };
  }
}
